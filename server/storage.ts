import {
  users,
  orders,
  products,
  caseStudies,
  resources,
  faqs,
  impactCalculations,
  type User,
  type UpsertUser,
  type Order,
  type InsertOrder,
  type Product,
  type InsertProduct,
  type CaseStudy,
  type InsertCaseStudy,
  type Resource,
  type InsertResource,
  type Faq,
  type InsertFaq,
  type ImpactCalculation,
  type InsertImpactCalculation,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, ilike, or } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Order operations
  getUserOrders(userId: string): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, updates: Partial<InsertOrder>): Promise<Order>;
  
  // Product operations
  getProducts(filters?: { category?: string; industry?: string; search?: string }): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  getProductRecommendations(jouleRating: number): Promise<Product[]>;
  
  // Case Study operations
  getCaseStudies(industry?: string): Promise<CaseStudy[]>;
  getCaseStudy(id: string): Promise<CaseStudy | undefined>;
  createCaseStudy(caseStudy: InsertCaseStudy): Promise<CaseStudy>;
  updateCaseStudy(id: string, updates: Partial<InsertCaseStudy>): Promise<CaseStudy>;
  deleteCaseStudy(id: string): Promise<void>;
  
  // Resource operations
  getResources(category?: string): Promise<Resource[]>;
  getResource(id: string): Promise<Resource | undefined>;
  createResource(resource: InsertResource): Promise<Resource>;
  updateResource(id: string, updates: Partial<InsertResource>): Promise<Resource>;
  deleteResource(id: string): Promise<void>;
  incrementDownloadCount(id: string): Promise<void>;
  
  // FAQ operations
  getFaqs(category?: string): Promise<Faq[]>;
  getFaq(id: string): Promise<Faq | undefined>;
  createFaq(faq: InsertFaq): Promise<Faq>;
  updateFaq(id: string, updates: Partial<InsertFaq>): Promise<Faq>;
  deleteFaq(id: string): Promise<void>;
  
  // Impact Calculation operations
  saveImpactCalculation(calculation: InsertImpactCalculation): Promise<ImpactCalculation>;
  getUserCalculations(userId: string): Promise<ImpactCalculation[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Order operations
  async getUserOrders(userId: string): Promise<Order[]> {
    return await db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.orderDate));
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db.insert(orders).values(order).returning();
    return newOrder;
  }

  async updateOrder(id: string, updates: Partial<InsertOrder>): Promise<Order> {
    const [updatedOrder] = await db
      .update(orders)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return updatedOrder;
  }

  // Product operations
  async getProducts(filters?: { category?: string; industry?: string; search?: string }): Promise<Product[]> {
    // Return real A-SAFE products based on their website
    const realProducts: Product[] = [
      {
        id: "iflex-pedestrian-3-rail",
        name: "iFlex Pedestrian 3 Rail",
        category: "pedestrian-guardrails",
        subcategory: "pedestrian-barriers",
        description: "Segregates and protects people. Defines walkways and provides impact protection from workplace vehicles.",
        specifications: {
          height: "1100mm",
          length: "1500mm", 
          materialGrade: "PA6",
          impactTested: "TÜV Nord certified"
        },
        impactRating: 3500,
        price: "185.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/4140/iflex-pedestrian-3-rail-barrier-circular-rails-_qu.jpg",
        technicalSheetUrl: null,
        applications: ["pedestrian protection", "walkway definition", "workplace safety"],
        industries: ["manufacturing", "warehousing", "automotive"],
        features: ["Modular design", "Quick installation", "Self-colored polymer", "Memory retention"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "iflex-single-traffic-guardrail", 
        name: "iFlex Single Traffic GuardRail",
        category: "traffic-guardrails",
        subcategory: "single-rail",
        description: "High-strength guardrail for segregating heavy vehicles with a low-medium impact height. High-traffic area protection for structures and equipment.",
        specifications: {
          height: "600mm",
          length: "1500mm",
          materialGrade: "PA6", 
          impactTested: "PAS 13 certified"
        },
        impactRating: 7500,
        price: "245.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg",
        technicalSheetUrl: null,
        applications: ["vehicle segregation", "asset protection", "perimeter protection"],
        industries: ["warehousing", "manufacturing", "automotive", "chemical"],
        features: ["High impact resistance", "Modular system", "Self-colored polymer", "Fast installation"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "iflex-double-traffic-guardrail",
        name: "iFlex Double Traffic Guardrail", 
        category: "traffic-guardrails",
        subcategory: "double-rail",
        description: "Extreme-strength guardrail for segregating heavy vehicles with high impact zones. High-traffic area protection for structures and equipment.",
        specifications: {
          height: "1200mm",
          length: "1500mm",
          materialGrade: "PA6",
          impactTested: "PAS 13 certified"
        },
        impactRating: 15000,
        price: "365.00", 
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/4751/iflex-double-traffic-barrier_qu.jpg",
        technicalSheetUrl: null,
        applications: ["heavy vehicle protection", "high impact zones", "critical asset protection"],
        industries: ["warehousing", "manufacturing", "automotive", "airports"],
        features: ["Extreme impact resistance", "Dual rail design", "Memory retention", "Modular system"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "flexishield-column-guard",
        name: "FlexiShield Column Guard",
        category: "column-protection", 
        subcategory: "column-guards",
        description: "Tight-fit column protection for square and rectangular columns. Protects vital building structures from light impacts and glancing blows.",
        specifications: {
          height: "1200mm",
          thickness: "12mm",
          materialGrade: "HDPE",
          fitment: "Tight-fit design"
        },
        impactRating: 2000,
        price: "125.00",
        currency: "SAR", 
        imageUrl: "https://webcdn.asafe.com/media/2956/flexishield-column-guard-wraparound-_qu.jpg",
        technicalSheetUrl: null,
        applications: ["column protection", "structural protection", "light impact areas"],
        industries: ["warehousing", "manufacturing", "parking", "cold storage"],
        features: ["Tight-fit design", "Easy installation", "UV stable", "Chemical resistant"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "atlas-double-traffic-guardrail",
        name: "Atlas Double Traffic Guardrail",
        category: "traffic-guardrails",
        subcategory: "industrial-strength", 
        description: "Extreme-strength, heavy-duty guardrail purpose-engineered for airports. Withstands repeat impacts from large and heavy airport vehicles.",
        specifications: {
          height: "1200mm",
          length: "1500mm",
          materialGrade: "Steel reinforced polymer",
          impactTested: "Airport certified"
        },
        impactRating: 25000,
        price: "485.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/2948/atlas-double-traffic-barrier_qu.jpg", 
        technicalSheetUrl: null,
        applications: ["airport protection", "heavy vehicle areas", "extreme impact zones"],
        industries: ["airports", "heavy industry", "chemical", "ports"],
        features: ["Steel reinforced", "Extreme durability", "Airport certified", "Heavy-duty design"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "forkguard-kerb-guardrail",
        name: "ForkGuard Kerb Guardrail",
        category: "kerb-guardrails",
        subcategory: "ground-level",
        description: "Ground-level protection from vehicle forks, preventing damage and injury. It also acts as a pallet stop for stored goods.",
        specifications: {
          height: "150mm",
          length: "1500mm", 
          materialGrade: "PA6",
          protection: "Fork protection"
        },
        impactRating: 1500,
        price: "95.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/0lkhom3p/forkguard_qutr1.jpg",
        technicalSheetUrl: null,
        applications: ["fork protection", "pallet stops", "ground level protection"],
        industries: ["warehousing", "manufacturing", "cold storage"],
        features: ["Fork protection", "Pallet stop", "Low profile", "Easy installation"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "mflex-double-traffic-guardrail",
        name: "mFlex Double Traffic Guardrail",
        category: "traffic-guardrails",
        subcategory: "micro-series",
        description: "Protects against impacts from hand operated equipment and powered pallet trucks. Guides vehicles along traffic routes.",
        specifications: {
          height: "800mm",
          length: "1500mm",
          materialGrade: "PA6",
          impactTested: "Light vehicle certified"
        },
        impactRating: 5000,
        price: "195.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/2975/mflex-double-traffic-barrier-micro-_qu.jpg",
        technicalSheetUrl: null,
        applications: ["light vehicle protection", "pallet truck areas", "traffic guidance"],
        industries: ["warehousing", "manufacturing", "food-beverage"],
        features: ["Light vehicle protection", "Compact design", "Cost effective", "Easy maintenance"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "iflex-swing-gate-short",
        name: "iFlex Swing Gate Short",
        category: "gates",
        subcategory: "pedestrian-gates",
        description: "Provides pedestrian access within guardrail sections, and clearly marks crossing points.",
        specifications: {
          height: "1100mm",
          width: "800mm",
          materialGrade: "PA6",
          opening: "Single swing"
        },
        impactRating: 3000,
        price: "285.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/2974/iflex-swinggate_short_qu.jpg",
        technicalSheetUrl: null,
        applications: ["pedestrian access", "crossing points", "controlled entry"],
        industries: ["manufacturing", "warehousing", "automotive"],
        features: ["Self-closing", "Integrated latch", "Compatible with iFlex", "Visible marking"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    let filteredProducts = realProducts;

    if (filters?.category) {
      filteredProducts = filteredProducts.filter(product => product.category === filters.category);
    }

    if (filters?.search) {
      const searchTerm = filters.search.toLowerCase();
      filteredProducts = filteredProducts.filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm)
      );
    }

    if (filters?.industry) {
      filteredProducts = filteredProducts.filter(product => 
        product.industries && product.industries.includes(filters.industry!)
      );
    }

    return filteredProducts;
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product> {
    const [updatedProduct] = await db
      .update(products)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.update(products).set({ isActive: false }).where(eq(products.id, id));
  }

  async getProductRecommendations(jouleRating: number): Promise<Product[]> {
    // Use real products data since we're not using database for storage yet
    const allProducts = await this.getProducts();
    
    // Add 20% safety margin to the calculated energy
    const requiredRating = Math.floor(jouleRating * 1.2);
    
    console.log(`Calculating recommendations for ${jouleRating}J (required: ${requiredRating}J)`);
    
    // Log all product impact ratings for debugging
    const productRatings = allProducts.map(p => ({
      name: p.name,
      rating: p.impactRating,
      category: p.category
    }));
    console.log('All product impact ratings:', productRatings);
    
    // Filter products that meet or exceed the required impact rating
    const suitableProducts = allProducts.filter(product => 
      product.impactRating && product.impactRating >= requiredRating
    );
    
    console.log(`Found ${suitableProducts.length} suitable products for ${requiredRating}J requirement`);
    
    // Sort by impact rating (ascending) to show most appropriate options first
    const sortedProducts = suitableProducts.sort((a, b) => 
      (a.impactRating || 0) - (b.impactRating || 0)
    );
    
    console.log('Recommended products:', sortedProducts.map(p => ({ name: p.name, rating: p.impactRating })));
    
    // Return top 5 recommendations
    return sortedProducts.slice(0, 5);
  }

  // Case Study operations
  async getCaseStudies(industry?: string): Promise<CaseStudy[]> {
    let query = db.select().from(caseStudies).where(eq(caseStudies.isPublished, true));

    if (industry) {
      query = query.where(eq(caseStudies.industry, industry));
    }

    return await query.orderBy(desc(caseStudies.createdAt));
  }

  async getCaseStudy(id: string): Promise<CaseStudy | undefined> {
    const [caseStudy] = await db.select().from(caseStudies).where(eq(caseStudies.id, id));
    return caseStudy;
  }

  async createCaseStudy(caseStudy: InsertCaseStudy): Promise<CaseStudy> {
    const [newCaseStudy] = await db.insert(caseStudies).values(caseStudy).returning();
    return newCaseStudy;
  }

  async updateCaseStudy(id: string, updates: Partial<InsertCaseStudy>): Promise<CaseStudy> {
    const [updatedCaseStudy] = await db
      .update(caseStudies)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(caseStudies.id, id))
      .returning();
    return updatedCaseStudy;
  }

  async deleteCaseStudy(id: string): Promise<void> {
    await db.delete().from(caseStudies).where(eq(caseStudies.id, id));
  }

  // Resource operations
  async getResources(category?: string): Promise<Resource[]> {
    let query = db.select().from(resources).where(eq(resources.isActive, true));

    if (category) {
      query = query.where(eq(resources.category, category));
    }

    return await query.orderBy(resources.title);
  }

  async getResource(id: string): Promise<Resource | undefined> {
    const [resource] = await db.select().from(resources).where(eq(resources.id, id));
    return resource;
  }

  async createResource(resource: InsertResource): Promise<Resource> {
    const [newResource] = await db.insert(resources).values(resource).returning();
    return newResource;
  }

  async updateResource(id: string, updates: Partial<InsertResource>): Promise<Resource> {
    const [updatedResource] = await db
      .update(resources)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(resources.id, id))
      .returning();
    return updatedResource;
  }

  async deleteResource(id: string): Promise<void> {
    await db.update(resources).set({ isActive: false }).where(eq(resources.id, id));
  }

  async incrementDownloadCount(id: string): Promise<void> {
    await db
      .update(resources)
      .set({ downloadCount: sql`${resources.downloadCount} + 1` })
      .where(eq(resources.id, id));
  }

  // FAQ operations
  async getFaqs(category?: string): Promise<Faq[]> {
    let query = db.select().from(faqs).where(eq(faqs.isPublished, true));

    if (category) {
      query = query.where(eq(faqs.category, category));
    }

    return await query.orderBy(desc(faqs.priority), faqs.question);
  }

  async getFaq(id: string): Promise<Faq | undefined> {
    const [faq] = await db.select().from(faqs).where(eq(faqs.id, id));
    return faq;
  }

  async createFaq(faq: InsertFaq): Promise<Faq> {
    const [newFaq] = await db.insert(faqs).values(faq).returning();
    return newFaq;
  }

  async updateFaq(id: string, updates: Partial<InsertFaq>): Promise<Faq> {
    const [updatedFaq] = await db
      .update(faqs)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(faqs.id, id))
      .returning();
    return updatedFaq;
  }

  async deleteFaq(id: string): Promise<void> {
    await db.delete().from(faqs).where(eq(faqs.id, id));
  }

  // Impact Calculation operations
  async saveImpactCalculation(calculation: InsertImpactCalculation): Promise<ImpactCalculation> {
    const [newCalculation] = await db.insert(impactCalculations).values(calculation).returning();
    return newCalculation;
  }

  async getUserCalculations(userId: string): Promise<ImpactCalculation[]> {
    return await db
      .select()
      .from(impactCalculations)
      .where(eq(impactCalculations.userId, userId))
      .orderBy(desc(impactCalculations.createdAt))
      .limit(50);
  }
}

export const storage = new DatabaseStorage();
