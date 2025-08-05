import {
  users,
  orders,
  products,
  caseStudies,
  resources,
  faqs,
  impactCalculations,
  quoteRequests,
  cartItems,
  productPricing,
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
  type QuoteRequest,
  type InsertQuoteRequest,
  type CartItem,
  type InsertCartItem,
  type ProductPricing,
  type InsertProductPricing,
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
  getCaseStudies(industry?: string, application?: string): Promise<CaseStudy[]>;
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
  getUserCalculations(userId: string): Promise<ImpactCalculation[]>;
  getCalculation(id: string): Promise<ImpactCalculation | undefined>;
  createCalculation(calculation: InsertImpactCalculation): Promise<ImpactCalculation>;
  saveImpactCalculation(calculation: InsertImpactCalculation): Promise<ImpactCalculation>;
  deleteCalculation(id: string): Promise<void>;
  
  // Quote Request operations
  getUserQuoteRequests(userId: string): Promise<QuoteRequest[]>;
  getAllQuoteRequests(): Promise<QuoteRequest[]>;
  getQuoteRequestsByStatus(status: string): Promise<QuoteRequest[]>;
  getQuoteRequest(id: string): Promise<QuoteRequest | undefined>;
  createQuoteRequest(request: InsertQuoteRequest): Promise<QuoteRequest>;
  updateQuoteRequest(id: string, updates: Partial<InsertQuoteRequest>): Promise<QuoteRequest>;
  updateQuoteRequestStatus(id: string, status: string): Promise<QuoteRequest>;
  deleteQuoteRequest(id: string): Promise<void>;
  getQuoteRequestStats(): Promise<{ total: number; pending: number; inProgress: number; completed: number }>;
  
  // Cart operations
  getUserCart(userId: string): Promise<CartItem[]>;
  addToCart(item: InsertCartItem): Promise<CartItem>;
  updateCartItem(id: string, updates: Partial<InsertCartItem>): Promise<CartItem>;
  removeFromCart(id: string): Promise<void>;
  clearUserCart(userId: string): Promise<void>;
  
  // Product Pricing operations
  getProductPricing(): Promise<ProductPricing[]>;
  getProductPricingByName(productName: string): Promise<ProductPricing | undefined>;
  calculatePrice(productName: string, quantity: number): Promise<{ unitPrice: number; totalPrice: number; tier: string }>;
  createProductPricing(pricing: InsertProductPricing): Promise<ProductPricing>;
  updateProductPricing(id: string, updates: Partial<InsertProductPricing>): Promise<ProductPricing>;
  deleteProductPricing(id: string): Promise<void>;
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
    let query = db
      .select({
        id: products.id,
        name: products.name,
        category: products.category,
        subcategory: products.subcategory,
        description: products.description,
        specifications: products.specifications,
        impactRating: products.impactRating,
        heightMin: products.heightMin,
        heightMax: products.heightMax,
        price: productPricing.tier1Price,
        currency: products.currency,
        imageUrl: products.imageUrl,
        technicalSheetUrl: products.technicalSheetUrl,
        applications: products.applications,
        industries: products.industries,
        features: products.features,
        isActive: products.isActive,
        createdAt: products.createdAt,
        updatedAt: products.updatedAt,
      })
      .from(products)
      .leftJoin(productPricing, eq(products.name, productPricing.productName))
      .where(eq(products.isActive, true));
    
    if (filters?.category) {
      query = query.where(and(
        eq(products.isActive, true),
        eq(products.category, filters.category)
      ));
    }
    
    if (filters?.search) {
      query = query.where(and(
        eq(products.isActive, true),
        or(
          ilike(products.name, `%${filters.search}%`),
          ilike(products.description, `%${filters.search}%`)
        )
      ));
    }
    
    return await query.orderBy(products.impactRating);
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db
      .select({
        id: products.id,
        name: products.name,
        category: products.category,
        subcategory: products.subcategory,
        description: products.description,
        specifications: products.specifications,
        impactRating: products.impactRating,
        heightMin: products.heightMin,
        heightMax: products.heightMax,
        price: productPricing.tier1Price,
        currency: products.currency,
        imageUrl: products.imageUrl,
        technicalSheetUrl: products.technicalSheetUrl,
        applications: products.applications,
        industries: products.industries,
        features: products.features,
        isActive: products.isActive,
        createdAt: products.createdAt,
        updatedAt: products.updatedAt,
      })
      .from(products)
      .leftJoin(productPricing, eq(products.name, productPricing.productName))
      .where(and(eq(products.id, id), eq(products.isActive, true)));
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

  async getProductRecommendations(requiredImpactRating: number): Promise<Product[]> {
    console.log(`Getting product recommendations for ${requiredImpactRating}J impact rating`);
    
    const requiredRating = Math.ceil(requiredImpactRating);
    console.log(`Required rating: ${requiredRating}J`);
    
    const recommendedProducts = await db
      .select()
      .from(products)
      .where(
        and(
          eq(products.isActive, true),
          sql`${products.impactRating} >= ${requiredRating}`
        )
      )
      .orderBy(products.impactRating);
    
    console.log(`Found ${recommendedProducts.length} suitable products`);
    return recommendedProducts;
  }

  // Case Study operations
  async getCaseStudies(industry?: string, application?: string): Promise<CaseStudy[]> {
    let query = db.select().from(caseStudies);
    
    if (industry) {
      query = query.where(eq(caseStudies.industry, industry));
    }
    
    if (application) {
      query = query.where(eq(caseStudies.application, application));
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
    let query = db.select().from(resources);
    
    if (category) {
      query = query.where(eq(resources.category, category));
    }
    
    return await query.orderBy(desc(resources.createdAt));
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
    await db.delete(resources).where(eq(resources.id, id));
  }

  async incrementDownloadCount(id: string): Promise<void> {
    await db
      .update(resources)
      .set({ downloads: sql`${resources.downloads} + 1` })
      .where(eq(resources.id, id));
  }

  // FAQ operations
  async getFaqs(category?: string): Promise<Faq[]> {
    let query = db.select().from(faqs);
    
    if (category) {
      query = query.where(eq(faqs.category, category));
    }
    
    return await query.orderBy(faqs.order);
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
  async getUserCalculations(userId: string): Promise<ImpactCalculation[]> {
    return await db
      .select()
      .from(impactCalculations)
      .where(eq(impactCalculations.userId, userId))
      .orderBy(desc(impactCalculations.createdAt));
  }

  async getCalculation(id: string): Promise<ImpactCalculation | undefined> {
    const [calculation] = await db.select().from(impactCalculations).where(eq(impactCalculations.id, id));
    return calculation;
  }

  async createCalculation(calculation: InsertImpactCalculation): Promise<ImpactCalculation> {
    const [newCalculation] = await db.insert(impactCalculations).values(calculation).returning();
    return newCalculation;
  }

  async saveImpactCalculation(calculation: InsertImpactCalculation): Promise<ImpactCalculation> {
    return this.createCalculation(calculation);
  }

  async deleteCalculation(id: string): Promise<void> {
    await db.delete(impactCalculations).where(eq(impactCalculations.id, id));
  }

  // Quote Request operations
  async getUserQuoteRequests(userId: string): Promise<any[]> {
    const result = await db.execute(sql`
      SELECT * FROM quote_requests 
      WHERE user_id = ${userId} 
      ORDER BY created_at DESC
    `);
    return result.rows;
  }

  async getAllQuoteRequests(): Promise<QuoteRequest[]> {
    return await db
      .select()
      .from(quoteRequests)
      .orderBy(desc(quoteRequests.createdAt));
  }

  async getQuoteRequestsByStatus(status: string): Promise<QuoteRequest[]> {
    return await db
      .select()
      .from(quoteRequests)
      .where(eq(quoteRequests.status, status))
      .orderBy(desc(quoteRequests.createdAt));
  }

  async getQuoteRequest(id: string): Promise<QuoteRequest | undefined> {
    const [request] = await db.select().from(quoteRequests).where(eq(quoteRequests.id, id));
    return request;
  }

  async createQuoteRequest(request: any): Promise<any> {
    // Map the request to match the actual database schema
    const mappedRequest = {
      userId: request.userId,
      productNames: request.productNames || request.productName || 'Various',
      contactMethod: request.contactMethod || request.requestMethod || 'email',
      email: request.email || request.contactEmail || '',
      phoneNumber: request.phoneNumber || request.phone || '',
      company: request.company || '',
      message: request.message || '',
      status: request.status || 'pending'
    };
    
    // Insert into the actual quote_requests table structure
    const result = await db.execute(sql`
      INSERT INTO quote_requests (user_id, product_names, contact_method, email, phone_number, company, message, status)
      VALUES (${mappedRequest.userId}, ${mappedRequest.productNames}, ${mappedRequest.contactMethod}, ${mappedRequest.email}, ${mappedRequest.phoneNumber}, ${mappedRequest.company}, ${mappedRequest.message}, ${mappedRequest.status})
      RETURNING *
    `);
    
    return result.rows[0];
  }

  async updateQuoteRequest(id: string, updates: Partial<InsertQuoteRequest>): Promise<QuoteRequest> {
    const [updatedRequest] = await db
      .update(quoteRequests)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(quoteRequests.id, id))
      .returning();
    return updatedRequest;
  }

  async updateQuoteRequestStatus(id: string, status: string): Promise<QuoteRequest> {
    return this.updateQuoteRequest(id, { status });
  }

  async deleteQuoteRequest(id: string): Promise<void> {
    await db.delete(quoteRequests).where(eq(quoteRequests.id, id));
  }

  async getQuoteRequestStats(): Promise<{ total: number; pending: number; inProgress: number; completed: number }> {
    const [stats] = await db
      .select({
        total: sql<number>`COUNT(*)`,
        pending: sql<number>`COUNT(CASE WHEN status = 'pending' THEN 1 END)`,
        inProgress: sql<number>`COUNT(CASE WHEN status = 'in-progress' THEN 1 END)`,
        completed: sql<number>`COUNT(CASE WHEN status = 'completed' THEN 1 END)`,
      })
      .from(quoteRequests);
    
    return {
      total: Number(stats.total) || 0,
      pending: Number(stats.pending) || 0,
      inProgress: Number(stats.inProgress) || 0,
      completed: Number(stats.completed) || 0,
    };
  }

  // Cart operations
  async getUserCart(userId: string): Promise<CartItem[]> {
    return await db
      .select()
      .from(cartItems)
      .where(eq(cartItems.userId, userId))
      .orderBy(desc(cartItems.createdAt));
  }

  async addToCart(item: InsertCartItem): Promise<CartItem> {
    const [newItem] = await db.insert(cartItems).values(item).returning();
    return newItem;
  }

  async updateCartItem(id: string, updates: Partial<InsertCartItem>): Promise<CartItem> {
    const [updatedItem] = await db
      .update(cartItems)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(cartItems.id, id))
      .returning();
    return updatedItem;
  }

  async removeFromCart(id: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.id, id));
  }

  async clearUserCart(userId: string): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.userId, userId));
  }

  // Product Pricing operations
  async getProductPricing(): Promise<ProductPricing[]> {
    return await db
      .select()
      .from(productPricing)
      .orderBy(productPricing.productName);
  }

  async getProductPricingByName(productName: string): Promise<ProductPricing | undefined> {
    const [pricing] = await db
      .select()
      .from(productPricing)
      .where(eq(productPricing.productName, productName));
    return pricing;
  }

  async calculatePrice(productName: string, quantity: number): Promise<{ unitPrice: number; totalPrice: number; tier: string }> {
    console.log(`Calculating price for product: "${productName}" with quantity: ${quantity}`);
    const pricing = await this.getProductPricingByName(productName);
    if (!pricing) {
      console.error(`No pricing found for product: "${productName}"`);
      throw new Error(`Pricing not found for product: ${productName}`);
    }

    // Determine pricing tier based on quantity
    let tierPrice: number;
    let tierName: string;

    if (quantity >= parseFloat(pricing.tier1Min) && quantity <= parseFloat(pricing.tier1Max)) {
      tierPrice = parseFloat(pricing.tier1Price);
      tierName = `${pricing.tier1Min}-${pricing.tier1Max} meters`;
    } else if (quantity >= parseFloat(pricing.tier2Min) && quantity <= parseFloat(pricing.tier2Max)) {
      tierPrice = parseFloat(pricing.tier2Price);
      tierName = `${pricing.tier2Min}-${pricing.tier2Max} meters`;
    } else if (quantity >= parseFloat(pricing.tier3Min) && quantity <= parseFloat(pricing.tier3Max)) {
      tierPrice = parseFloat(pricing.tier3Price);
      tierName = `${pricing.tier3Min}-${pricing.tier3Max} meters`;
    } else if (quantity >= parseFloat(pricing.tier4Min)) {
      tierPrice = parseFloat(pricing.tier4Price);
      tierName = `${pricing.tier4Min}+ meters`;
    } else {
      // Default to tier 1 for quantities below minimum
      tierPrice = parseFloat(pricing.tier1Price);
      tierName = `${pricing.tier1Min}-${pricing.tier1Max} meters`;
    }

    return {
      unitPrice: tierPrice,
      totalPrice: tierPrice * quantity,
      tier: tierName
    };
  }

  async createProductPricing(pricing: InsertProductPricing): Promise<ProductPricing> {
    const [newPricing] = await db.insert(productPricing).values(pricing).returning();
    return newPricing;
  }

  async updateProductPricing(id: string, updates: Partial<InsertProductPricing>): Promise<ProductPricing> {
    const [updatedPricing] = await db
      .update(productPricing)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(productPricing.id, id))
      .returning();
    return updatedPricing;
  }

  async deleteProductPricing(id: string): Promise<void> {
    await db.delete(productPricing).where(eq(productPricing.id, id));
  }
}

export const storage = new DatabaseStorage();