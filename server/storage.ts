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
import { eq, desc, and, ilike, or, sql } from "drizzle-orm";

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
    // Complete A-SAFE Product Catalog from Product Guide 2025 UAE
    const realProducts: Product[] = [
      // MICRO BARRIERS
      {
        id: "mflex-single-traffic-barrier",
        name: "mFlex Single Traffic Barrier",
        category: "micro-barriers",
        subcategory: "light-duty",
        description: "Segregate light duty vehicles, protect walls and machinery at low level, shield from wear and tear, delineate storage zones.",
        specifications: {
          height: "600mm",
          length: "1500mm",
          materialGrade: "PA6",
          impactTested: "PAS 13 certified"
        },
        impactRating: 5400,
        price: "165.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg",
        technicalSheetUrl: null,
        applications: ["light vehicle segregation", "wall protection", "storage delineation"],
        industries: ["warehousing", "manufacturing", "cold storage"],
        features: ["Light duty protection", "Modular system", "Cost effective", "Easy maintenance"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "mflex-single-traffic-ground",
        name: "mFlex Single Traffic Barrier Ground Level",
        category: "micro-barriers",
        subcategory: "ground-level",
        description: "Ground level protection for light duty vehicles with enhanced fork protection capabilities.",
        specifications: {
          height: "300mm",
          length: "1500mm",
          materialGrade: "PA6",
          impactTested: "PAS 13 certified"
        },
        impactRating: 5400,
        price: "145.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg",
        technicalSheetUrl: null,
        applications: ["ground level protection", "fork protection", "pallet guidance"],
        industries: ["warehousing", "manufacturing", "food-beverage"],
        features: ["Ground level design", "Fork impact protection", "Pallet guidance", "Modular system"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "mflex-double-traffic-barrier",
        name: "mFlex Double Traffic Barrier",
        category: "micro-barriers",
        subcategory: "double-rail",
        description: "Protects against impacts from hand operated equipment and powered pallet trucks. Guides vehicles along traffic routes.",
        specifications: {
          height: "800mm",
          length: "1500mm",
          materialGrade: "PA6",
          impactTested: "Light vehicle certified"
        },
        impactRating: 9100,
        price: "225.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/2975/mflex-double-traffic-barrier-micro-_qu.jpg",
        technicalSheetUrl: null,
        applications: ["light vehicle protection", "pallet truck areas", "traffic guidance"],
        industries: ["warehousing", "manufacturing", "food-beverage"],
        features: ["Light vehicle protection", "Compact design", "Cost effective", "Easy maintenance"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      // PEDESTRIAN BARRIERS
      {
        id: "eflex-pedestrian-3-rail",
        name: "eFlex Pedestrian Barrier 3 Rail",
        category: "pedestrian-guardrails",
        subcategory: "pedestrian-barriers",
        description: "Segregates pedestrians, guides personnel and visitors, clearly marks crossing places, designates safe access and exit points.",
        specifications: {
          height: "1100mm",
          length: "1500mm",
          materialGrade: "PA6",
          impactTested: "Load tested to 2kN"
        },
        impactRating: 2000,
        price: "155.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/4140/iflex-pedestrian-3-rail-barrier-circular-rails-_qu.jpg",
        technicalSheetUrl: null,
        applications: ["pedestrian segregation", "visitor guidance", "crossing point marking"],
        industries: ["manufacturing", "warehousing", "automotive"],
        features: ["Load tested to 2kN", "Pedestrian friendly", "Modular design", "Easy installation"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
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
        impactRating: 11600,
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
      // SINGLE TRAFFIC BARRIERS
      {
        id: "eflex-single-traffic-barrier",
        name: "eFlex Single Traffic Barrier",
        category: "traffic-guardrails",
        subcategory: "single-rail",
        description: "Segregate heavy duty vehicles, protect buildings, machinery and equipment, define and defend vehicle routes, control the movement of traffic.",
        specifications: {
          height: "600mm",
          length: "1500mm",
          materialGrade: "PA6",
          impactTested: "PAS 13 certified"
        },
        impactRating: 20400,
        price: "285.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg",
        technicalSheetUrl: null,
        applications: ["heavy vehicle segregation", "building protection", "traffic control"],
        industries: ["warehousing", "manufacturing", "automotive", "chemical"],
        features: ["Heavy duty protection", "Modular system", "High impact resistance", "Proven performance"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "iflex-single-traffic-barrier",
        name: "iFlex Single Traffic Barrier",
        category: "traffic-guardrails",
        subcategory: "single-rail",
        description: "High-strength guardrail for segregating heavy vehicles with enhanced impact resistance. Superior protection for structures and equipment.",
        specifications: {
          height: "600mm",
          length: "1500mm",
          materialGrade: "PA6", 
          impactTested: "PAS 13 certified"
        },
        impactRating: 30200,
        price: "325.00",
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
        id: "iflex-single-traffic-high",
        name: "iFlex Single Traffic Barrier High Level",
        category: "traffic-guardrails",
        subcategory: "high-level",
        description: "High-level single traffic barrier for enhanced vehicle segregation and protection at elevated impact zones.",
        specifications: {
          height: "1200mm",
          length: "1500mm",
          materialGrade: "PA6",
          impactTested: "PAS 13 certified"
        },
        impactRating: 30200,
        price: "345.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg",
        technicalSheetUrl: null,
        applications: ["high-level protection", "vehicle segregation", "elevated impact zones"],
        industries: ["warehousing", "manufacturing", "automotive", "airports"],
        features: ["High-level design", "Enhanced protection", "Modular system", "Superior strength"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "eflex-single-traffic-plus",
        name: "eFlex Single Traffic Barrier+",
        category: "traffic-guardrails",
        subcategory: "enhanced",
        description: "Enhanced single traffic barrier combining pedestrian and vehicle protection with superior impact resistance.",
        specifications: {
          height: "800mm",
          length: "1500mm",
          materialGrade: "PA6",
          impactTested: "PAS 13 certified"
        },
        impactRating: 20400,
        price: "295.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg",
        technicalSheetUrl: null,
        applications: ["pedestrian-vehicle segregation", "combined protection", "traffic control"],
        industries: ["warehousing", "manufacturing", "automotive", "chemical"],
        features: ["Dual protection", "Enhanced design", "Modular system", "Superior performance"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "iflex-single-traffic-plus",
        name: "iFlex Single Traffic Barrier+",
        category: "traffic-guardrails",
        subcategory: "enhanced",
        description: "Enhanced iFlex single traffic barrier with superior impact resistance for maximum protection.",
        specifications: {
          height: "800mm",
          length: "1500mm",
          materialGrade: "PA6",
          impactTested: "PAS 13 certified"
        },
        impactRating: 30200,
        price: "335.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg",
        technicalSheetUrl: null,
        applications: ["enhanced vehicle protection", "superior traffic control", "maximum impact resistance"],
        industries: ["warehousing", "manufacturing", "automotive", "chemical"],
        features: ["Enhanced protection", "Superior impact resistance", "Modular system", "Advanced design"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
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
      // DOUBLE TRAFFIC BARRIERS
      {
        id: "iflex-double-traffic-plus",
        name: "iFlex Double Traffic Barrier+",
        category: "traffic-guardrails",
        subcategory: "double-rail-enhanced",
        description: "Enhanced double traffic barrier providing superior protection for pedestrians and vehicles with extreme impact resistance.",
        specifications: {
          height: "1200mm",
          length: "1500mm",
          materialGrade: "PA6",
          impactTested: "PAS 13 certified"
        },
        impactRating: 41000,
        price: "465.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/4751/iflex-double-traffic-barrier_qu.jpg",
        technicalSheetUrl: null,
        applications: ["heavy vehicle protection", "extreme impact zones", "critical asset protection"],
        industries: ["warehousing", "manufacturing", "automotive", "airports"],
        features: ["Extreme impact resistance", "Enhanced dual rail design", "Memory retention", "Superior protection"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "atlas-double-traffic-plus",
        name: "Atlas Double Traffic Barrier+",
        category: "traffic-guardrails",
        subcategory: "atlas-series",
        description: "Atlas series double traffic barrier with extreme impact resistance for the most demanding industrial applications.",
        specifications: {
          height: "1200mm",
          length: "1500mm",
          materialGrade: "PA6",
          impactTested: "PAS 13 certified"
        },
        impactRating: 41000,
        price: "485.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/4751/iflex-double-traffic-barrier_qu.jpg",
        technicalSheetUrl: null,
        applications: ["extreme vehicle protection", "high-risk zones", "critical infrastructure"],
        industries: ["mining", "heavy industry", "ports", "automotive"],
        features: ["Atlas series strength", "Extreme impact resistance", "Superior design", "Maximum protection"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      // COLUMN GUARDS
      {
        id: "iflexrail-column-guard",
        name: "iFlexRail Column Guard",
        category: "column-protection",
        subcategory: "column-guards",
        description: "Protect columns from impact damage, provide strong visual guidance to drivers, shield infrastructure from collisions, modular and adaptable for any height and size.",
        specifications: {
          height: "Variable",
          width: "Variable",
          materialGrade: "PA6",
          impactTested: "PAS 13 certified"
        },
        impactRating: 11600,
        price: "225.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/3054/iflexrail-column-guard_qu.jpg",
        technicalSheetUrl: null,
        applications: ["column protection", "infrastructure shielding", "driver guidance"],
        industries: ["warehousing", "manufacturing", "automotive", "retail"],
        features: ["Modular design", "Adaptable height", "Strong visual guidance", "Easy installation"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "iflexrail-column-guard-plus",
        name: "iFlexRail Column Guard+",
        category: "column-protection",
        subcategory: "enhanced-column-guards",
        description: "Enhanced column guard with superior impact resistance for heavy-duty applications and high-traffic areas.",
        specifications: {
          height: "Variable",
          width: "Variable",
          materialGrade: "PA6",
          impactTested: "PAS 13 certified"
        },
        impactRating: 27500,
        price: "285.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/3054/iflexrail-column-guard_qu.jpg",
        technicalSheetUrl: null,
        applications: ["heavy-duty column protection", "high-traffic areas", "enhanced infrastructure shielding"],
        industries: ["heavy industry", "manufacturing", "automotive", "airports"],
        features: ["Enhanced protection", "Superior impact resistance", "Heavy-duty design", "Maximum strength"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      // RACKEND BARRIERS
      {
        id: "eflex-single-rackend",
        name: "eFlex Single Rackend Barrier",
        category: "racking-protection",
        subcategory: "rackend-barriers",
        description: "Protect vulnerable racking, absorb and deflect repeat glancing blows, defend against vehicle fork impacts.",
        specifications: {
          height: "Variable",
          length: "Variable",
          materialGrade: "PA6",
          impactTested: "PAS 13 certified"
        },
        impactRating: 8000,
        price: "195.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/3056/eflex-single-rackend-barrier_qu.jpg",
        technicalSheetUrl: null,
        applications: ["racking protection", "fork impact defense", "repeat impact absorption"],
        industries: ["warehousing", "manufacturing", "cold storage", "retail"],
        features: ["Racking protection", "Fork impact defense", "Repeat impact absorption", "Glancing blow deflection"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "eflex-double-rackend",
        name: "eFlex Double Rackend Barrier",
        category: "racking-protection",
        subcategory: "rackend-barriers",
        description: "Enhanced double rackend barrier providing superior protection for vulnerable racking systems.",
        specifications: {
          height: "Variable",
          length: "Variable",
          materialGrade: "PA6",
          impactTested: "PAS 13 certified"
        },
        impactRating: 12000,
        price: "245.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/3056/eflex-double-rackend-barrier_qu.jpg",
        technicalSheetUrl: null,
        applications: ["enhanced racking protection", "superior fork defense", "heavy-duty warehouse protection"],
        industries: ["warehousing", "manufacturing", "cold storage", "retail"],
        features: ["Double rail protection", "Enhanced strength", "Superior fork defense", "Heavy-duty design"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "iflex-single-rackend",
        name: "iFlex Single Rackend Barrier",
        category: "racking-protection",
        subcategory: "rackend-barriers",
        description: "High-performance single rackend barrier with superior impact resistance for demanding warehouse environments.",
        specifications: {
          height: "Variable",
          length: "Variable",
          materialGrade: "PA6",
          impactTested: "PAS 13 certified"
        },
        impactRating: 30200,
        price: "285.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/3056/iflex-single-rackend-barrier_qu.jpg",
        technicalSheetUrl: null,
        applications: ["high-performance racking protection", "demanding warehouse environments", "superior impact resistance"],
        industries: ["warehousing", "manufacturing", "cold storage", "heavy industry"],
        features: ["High-performance design", "Superior impact resistance", "iFlex technology", "Maximum protection"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "rackguard-leg-protector",
        name: "RackGuard Rack Leg Protector",
        category: "racking-protection",
        subcategory: "leg-protectors",
        description: "Protects individual rack legs from fork lift damage with targeted impact absorption.",
        specifications: {
          height: "Variable",
          width: "Variable",
          materialGrade: "PA6",
          impactTested: "Fork impact tested"
        },
        impactRating: 1000,
        price: "85.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/3058/rackguard-rack-leg-protector_qu.jpg",
        technicalSheetUrl: null,
        applications: ["rack leg protection", "fork lift damage prevention", "targeted impact absorption"],
        industries: ["warehousing", "manufacturing", "cold storage", "retail"],
        features: ["Targeted protection", "Fork damage prevention", "Easy installation", "Cost effective"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      // BOLLARDS
      {
        id: "iflex-bollard",
        name: "iFlex Bollard",
        category: "bollards",
        subcategory: "standard-bollards",
        description: "Provides a visual warning, provides traffic guidance, safeguards equipment and machinery.",
        specifications: {
          height: "800mm",
          diameter: "100mm",
          materialGrade: "PA6",
          impactTested: "Impact tested"
        },
        impactRating: 5800,
        price: "125.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/3062/iflex-bollard_qu.jpg",
        technicalSheetUrl: null,
        applications: ["traffic guidance", "visual warning", "equipment protection"],
        industries: ["warehousing", "manufacturing", "retail", "automotive"],
        features: ["Visual warning", "Traffic guidance", "Equipment protection", "Modular design"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "iflex-bollard-wear-collar",
        name: "iFlex Bollard with Wear Collar",
        category: "bollards",
        subcategory: "enhanced-bollards",
        description: "Enhanced iFlex bollard with wear collar for extended durability in high-traffic areas.",
        specifications: {
          height: "800mm",
          diameter: "100mm",
          materialGrade: "PA6",
          impactTested: "Impact tested"
        },
        impactRating: 5800,
        price: "145.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/3062/iflex-bollard_qu.jpg",
        technicalSheetUrl: null,
        applications: ["high-traffic guidance", "enhanced durability", "extended wear protection"],
        industries: ["warehousing", "manufacturing", "retail", "automotive"],
        features: ["Wear collar protection", "Extended durability", "Traffic guidance", "Enhanced design"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "iflex-heavy-duty-bollard",
        name: "iFlex Heavy Duty Bollard",
        category: "bollards",
        subcategory: "heavy-duty-bollards",
        description: "Heavy-duty bollard for demanding applications with enhanced impact resistance.",
        specifications: {
          height: "800mm",
          diameter: "120mm",
          materialGrade: "PA6",
          impactTested: "Heavy duty tested"
        },
        impactRating: 8800,
        price: "165.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/3062/iflex-bollard_qu.jpg",
        technicalSheetUrl: null,
        applications: ["heavy-duty applications", "enhanced impact resistance", "demanding environments"],
        industries: ["heavy industry", "manufacturing", "mining", "automotive"],
        features: ["Heavy-duty design", "Enhanced impact resistance", "Demanding applications", "Superior strength"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "monoplex-bollard",
        name: "Monoplex Bollard",
        category: "bollards",
        subcategory: "monoplex-series",
        description: "Monoplex material allows for repeat impacts, protects infrastructure from collision damage, superior resistance to abrasion, wear and tear, reduces repair costs and downtime.",
        specifications: {
          height: "800mm",
          diameter: "150mm",
          materialGrade: "Monoplex",
          impactTested: "Repeat impact tested"
        },
        impactRating: 18500,
        price: "245.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/3064/monoplex-bollard_qu.jpg",
        technicalSheetUrl: null,
        applications: ["repeat impacts", "infrastructure protection", "collision damage prevention"],
        industries: ["heavy industry", "mining", "ports", "automotive"],
        features: ["Monoplex material", "Repeat impact capability", "Superior abrasion resistance", "Reduced downtime"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      // HEIGHT RESTRICTORS
      {
        id: "iflex-height-restrictor",
        name: "iFlex Height Restrictor",
        category: "access-control",
        subcategory: "height-restrictors",
        description: "Doorway edge protection, visual warning for drivers, shields infrastructure from collisions.",
        specifications: {
          height: "Variable",
          width: "Variable",
          materialGrade: "PA6",
          impactTested: "Impact tested"
        },
        impactRating: 5400,
        price: "185.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/3066/iflex-height-restrictor_qu.jpg",
        technicalSheetUrl: null,
        applications: ["doorway protection", "driver warning", "infrastructure shielding"],
        industries: ["warehousing", "manufacturing", "retail", "automotive"],
        features: ["Doorway protection", "Visual warning", "Infrastructure shielding", "Height control"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      // COLD STORAGE PRODUCTS
      {
        id: "iflex-cold-pedestrian-3-rail",
        name: "iFlex Cold Storage Pedestrian Barrier 3 Rail",
        category: "cold-storage",
        subcategory: "pedestrian-barriers",
        description: "High performance impact protection for cold storage environments, purpose-engineered for sub-zero temperatures, food-safe, robust and effective to -30°C.",
        specifications: {
          height: "1100mm",
          length: "1500mm",
          materialGrade: "PA6 Cold Grade",
          impactTested: "Cold tested to -30°C"
        },
        impactRating: 11600,
        price: "225.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/4140/iflex-pedestrian-3-rail-barrier-circular-rails-_qu.jpg",
        technicalSheetUrl: null,
        applications: ["cold storage pedestrian protection", "sub-zero environments", "food-safe applications"],
        industries: ["cold storage", "food-beverage", "pharmaceutical", "frozen goods"],
        features: ["Cold storage rated", "Sub-zero performance", "Food-safe material", "Effective to -30°C"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "iflex-cold-single-traffic",
        name: "iFlex Cold Storage Single Traffic Barrier",
        category: "cold-storage",
        subcategory: "traffic-barriers",
        description: "High performance cold storage traffic barrier engineered for sub-zero temperatures with superior impact resistance.",
        specifications: {
          height: "600mm",
          length: "1500mm",
          materialGrade: "PA6 Cold Grade",
          impactTested: "Cold tested to -30°C"
        },
        impactRating: 30200,
        price: "385.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg",
        technicalSheetUrl: null,
        applications: ["cold storage vehicle protection", "sub-zero traffic control", "frozen facility protection"],
        industries: ["cold storage", "food-beverage", "pharmaceutical", "frozen goods"],
        features: ["Cold storage rated", "Sub-zero performance", "Superior impact resistance", "Food-safe material"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "iflex-cold-single-traffic-plus",
        name: "iFlex Cold Storage Single Traffic Barrier+",
        category: "cold-storage",
        subcategory: "enhanced-traffic-barriers",
        description: "Enhanced cold storage traffic barrier with superior impact resistance for demanding sub-zero applications.",
        specifications: {
          height: "800mm",
          length: "1500mm",
          materialGrade: "PA6 Cold Grade",
          impactTested: "Cold tested to -30°C"
        },
        impactRating: 30200,
        price: "405.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg",
        technicalSheetUrl: null,
        applications: ["enhanced cold storage protection", "demanding sub-zero applications", "superior traffic control"],
        industries: ["cold storage", "food-beverage", "pharmaceutical", "frozen goods"],
        features: ["Enhanced cold design", "Superior impact resistance", "Demanding applications", "Food-safe material"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "iflex-cold-bollard",
        name: "iFlex Cold Storage Bollard",
        category: "cold-storage",
        subcategory: "bollards",
        description: "Cold storage bollard engineered for sub-zero temperatures with enhanced impact resistance.",
        specifications: {
          height: "800mm",
          diameter: "100mm",
          materialGrade: "PA6 Cold Grade",
          impactTested: "Cold tested to -30°C"
        },
        impactRating: 5800,
        price: "165.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/3062/iflex-bollard_qu.jpg",
        technicalSheetUrl: null,
        applications: ["cold storage guidance", "sub-zero protection", "frozen facility bollards"],
        industries: ["cold storage", "food-beverage", "pharmaceutical", "frozen goods"],
        features: ["Cold storage rated", "Sub-zero performance", "Enhanced durability", "Food-safe material"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "iflex-cold-height-restrictor",
        name: "iFlex Cold Storage Height Restrictor",
        category: "cold-storage",
        subcategory: "height-restrictors",
        description: "Cold storage height restrictor for doorway protection in sub-zero environments.",
        specifications: {
          height: "Variable",
          width: "Variable",
          materialGrade: "PA6 Cold Grade",
          impactTested: "Cold tested to -30°C"
        },
        impactRating: 5400,
        price: "225.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/3066/iflex-height-restrictor_qu.jpg",
        technicalSheetUrl: null,
        applications: ["cold storage doorway protection", "sub-zero height control", "frozen facility access"],
        industries: ["cold storage", "food-beverage", "pharmaceutical", "frozen goods"],
        features: ["Cold storage rated", "Sub-zero performance", "Doorway protection", "Food-safe material"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "rackguard-cold-leg-protector",
        name: "RackGuard Cold Storage Rack Leg Protector",
        category: "cold-storage",
        subcategory: "racking-protection",
        description: "Cold storage rack leg protector designed for sub-zero temperatures and food-safe environments.",
        specifications: {
          height: "Variable",
          width: "Variable",
          materialGrade: "PA6 Cold Grade",
          impactTested: "Cold tested to -30°C"
        },
        impactRating: 1000,
        price: "105.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/3058/rackguard-rack-leg-protector_qu.jpg",
        technicalSheetUrl: null,
        applications: ["cold storage rack protection", "sub-zero leg protection", "frozen goods storage"],
        industries: ["cold storage", "food-beverage", "pharmaceutical", "frozen goods"],
        features: ["Cold storage rated", "Sub-zero performance", "Food-safe material", "Targeted protection"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "cold-rackend-barrier",
        name: "Cold Storage RackEnd Barrier",
        category: "cold-storage",
        subcategory: "rackend-barriers",
        description: "Cold storage rackend barrier designed for sub-zero warehouse protection.",
        specifications: {
          height: "Variable",
          length: "Variable",
          materialGrade: "PA6 Cold Grade",
          impactTested: "Cold tested to -30°C"
        },
        impactRating: 8000,
        price: "235.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/3056/eflex-single-rackend-barrier_qu.jpg",
        technicalSheetUrl: null,
        applications: ["cold storage racking protection", "sub-zero warehouse protection", "frozen goods safety"],
        industries: ["cold storage", "food-beverage", "pharmaceutical", "frozen goods"],
        features: ["Cold storage rated", "Sub-zero performance", "Racking protection", "Food-safe material"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "forkguard-cold-kerb",
        name: "ForkGuard Cold Storage Kerb Barrier",
        category: "cold-storage",
        subcategory: "kerb-barriers",
        description: "Cold storage kerb barrier providing fork protection in sub-zero environments.",
        specifications: {
          height: "200mm",
          length: "1000mm",
          materialGrade: "PA6 Cold Grade",
          impactTested: "Cold tested to -30°C"
        },
        impactRating: 3000,
        price: "125.00",
        currency: "SAR",
        imageUrl: "https://webcdn.asafe.com/media/3070/forkguard-kerb-barrier_qu.jpg",
        technicalSheetUrl: null,
        applications: ["cold storage fork protection", "sub-zero kerb protection", "frozen goods handling"],
        industries: ["cold storage", "food-beverage", "pharmaceutical", "frozen goods"],
        features: ["Cold storage rated", "Fork protection", "Sub-zero performance", "Food-safe material"],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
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
      }
    ];

    // Apply filters
    let filteredProducts = realProducts;

    if (filters?.category) {
      filteredProducts = filteredProducts.filter(p => p.category === filters.category);
    }

    if (filters?.industry) {
      filteredProducts = filteredProducts.filter(p => 
        p.industries && p.industries.includes(filters.industry)
      );
    }

    if (filters?.search) {
      const searchTerm = filters.search.toLowerCase();
      filteredProducts = filteredProducts.filter(p => 
        p.name.toLowerCase().includes(searchTerm) ||
        p.description.toLowerCase().includes(searchTerm) ||
        (p.applications && p.applications.some(app => app.toLowerCase().includes(searchTerm))) ||
        (p.features && p.features.some(feature => feature.toLowerCase().includes(searchTerm)))
      );
    }

    return filteredProducts;
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const allProducts = await this.getProducts();
    return allProducts.find(p => p.id === id);
  }

  async getProductRecommendations(requiredImpactRating: number): Promise<Product[]> {
    console.log(`Getting product recommendations for ${requiredImpactRating}J impact rating`);
    
    // Add 20% safety margin to required rating
    const requiredRating = Math.ceil(requiredImpactRating * 1.2);
    console.log(`Required rating with 20% safety margin: ${requiredRating}J`);
    
    const allProducts = await this.getProducts();
    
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
    await db.delete(caseStudies).where(eq(caseStudies.id, id));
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
    await db.delete(faqs).where(eq(faqs.id, id));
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
