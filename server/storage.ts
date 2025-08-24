import {
  users,
  orders,
  products,
  caseStudies,
  resources,
  faqs,
  impactCalculations,
  quoteRequests,
  quoteRequestItems,
  cartItems,
  productPricing,
  discountOptions,
  userDiscountSelections,
  serviceCareOptions,
  userServiceSelections,
  layoutDrawings,
  layoutMarkups,
  draftProjects,
  chatConversations,
  chatMessages,
  solutionRequests,
  type User,
  type UpsertUser,
  type InsertUser,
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
  type QuoteRequestItem,
  type InsertQuoteRequestItem,
  type CartItem,
  type InsertCartItem,
  type ProductPricing,
  type InsertProductPricing,
  type DiscountOption,
  type InsertDiscountOption,
  type UserDiscountSelection,
  type InsertUserDiscountSelection,
  type ServiceCareOption,
  type InsertServiceCareOption,
  type UserServiceSelection,
  type InsertUserServiceSelection,
  type LayoutDrawing,
  type LayoutMarkup,
  type DraftProject,
  type InsertDraftProject,
  type ChatConversation,
  type ChatMessage,
  type InsertChatConversation,
  type InsertChatMessage,
  type SolutionRequest,
  type InsertSolutionRequest,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, ilike, or, sql, isNull, isNotNull } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User>;
  
  // Order operations
  getUserOrders(userId: string): Promise<Order[]>;
  getAllOrders(): Promise<Order[]>;
  getOrdersByStatus(status: string): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrder(id: string, updates: Partial<InsertOrder>): Promise<Order>;
  
  // Product operations
  getProducts(filters?: { category?: string; industry?: string; search?: string }): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  getProductByName(name: string): Promise<Product | undefined>;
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
  getUserCalculations(userId: string): Promise<ImpactCalculation[]>;
  getCalculation(id: string): Promise<ImpactCalculation | undefined>;
  getImpactCalculation(id: string): Promise<ImpactCalculation | undefined>;
  createCalculation(calculation: InsertImpactCalculation): Promise<ImpactCalculation>;
  saveImpactCalculation(calculation: InsertImpactCalculation): Promise<ImpactCalculation>;
  deleteCalculation(id: string): Promise<void>;
  
  // Order Form Request operations
  getUserQuoteRequests(userId: string): Promise<QuoteRequest[]>;
  getAllQuoteRequests(): Promise<QuoteRequest[]>;
  getQuoteRequestsByStatus(status: string): Promise<QuoteRequest[]>;
  getQuoteRequest(id: string): Promise<QuoteRequest | undefined>;
  createQuoteRequest(request: InsertQuoteRequest): Promise<QuoteRequest>;
  updateQuoteRequest(id: string, updates: Partial<InsertQuoteRequest>): Promise<QuoteRequest>;
  updateQuoteRequestStatus(id: string, status: string): Promise<QuoteRequest>;
  deleteQuoteRequest(id: string): Promise<void>;
  clearUserQuoteRequests(userId: string): Promise<void>;
  getQuoteRequestStats(): Promise<{ total: number; pending: number; inProgress: number; completed: number }>;
  
  // Order Form Request Item operations
  getQuoteRequestItems(quoteRequestId: string): Promise<QuoteRequestItem[]>;
  createQuoteRequestItem(item: InsertQuoteRequestItem): Promise<QuoteRequestItem>;
  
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
  
  // Discount operations
  getDiscountOptions(): Promise<DiscountOption[]>;
  getUserDiscountSelections(userId: string): Promise<UserDiscountSelection[]>;
  saveUserDiscountSelections(userId: string, selections: string[]): Promise<UserDiscountSelection[]>;
  
  // Service Care operations
  getServiceCareOptions(): Promise<ServiceCareOption[]>;
  getUserServiceSelection(userId: string): Promise<UserServiceSelection | undefined>;
  saveUserServiceSelection(userId: string, serviceOptionId: string): Promise<UserServiceSelection>;
  
  // Layout Drawing operations
  getLayoutDrawings(userId: string): Promise<LayoutDrawing[]>;
  getLayoutDrawing(id: string): Promise<LayoutDrawing | undefined>;
  createLayoutDrawing(drawing: { userId: string; projectName?: string; company?: string; location?: string; fileName: string; fileUrl: string; fileType: string; thumbnailUrl?: string }): Promise<LayoutDrawing>;
  deleteLayoutDrawing(id: string): Promise<void>;
  getTrashedLayoutDrawings(userId: string): Promise<LayoutDrawing[]>;
  restoreLayoutDrawing(id: string): Promise<void>;
  permanentlyDeleteLayoutDrawing(id: string): Promise<void>;
  
  // Layout Markup operations
  getLayoutMarkups(layoutDrawingId: string): Promise<LayoutMarkup[]>;
  createLayoutMarkup(markup: { layoutDrawingId: string; cartItemId?: string; productName?: string; xPosition: number; yPosition: number; endX?: number; endY?: number; pathData?: string; comment?: string }): Promise<LayoutMarkup>;
  updateLayoutMarkup(id: string, updates: { cartItemId?: string; productName?: string; xPosition?: number; yPosition?: number; endX?: number; endY?: number; pathData?: string; comment?: string }): Promise<LayoutMarkup>;
  deleteLayoutMarkup(id: string): Promise<void>;
  restoreLayoutMarkup(id: string): Promise<void>;
  permanentlyDeleteLayoutMarkup(id: string): Promise<void>;

  // Draft Project operations
  getUserDraftProjects(userId: string): Promise<DraftProject[]>;
  getDraftProject(id: string): Promise<DraftProject | undefined>;
  createDraftProject(draft: InsertDraftProject): Promise<DraftProject>;
  updateDraftProject(id: string, updates: Partial<InsertDraftProject>): Promise<DraftProject>;
  deleteDraftProject(id: string): Promise<void>;

  // Chat operations
  getChatConversations(userId: string): Promise<ChatConversation[]>;
  createChatConversation(conversation: InsertChatConversation): Promise<ChatConversation>;
  deleteChatConversation(conversationId: string, userId: string): Promise<void>;
  getChatMessages(conversationId: string, userId: string): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;

  // OTP operations
  generateAndStoreOtp(userId: string): Promise<{ otpCode: string; expiryTime: Date }>;
  verifyOtp(userId: string, otpCode: string): Promise<{ success: boolean; attempts: number; maxAttemptsReached: boolean }>;
  markPhoneAsVerified(userId: string): Promise<User>;
  getUserByPhone(phone: string): Promise<User | undefined>;

  // Solution Request operations
  getSolutionRequestsByUser(userId: string): Promise<SolutionRequest[]>;
  getSolutionRequest(id: string, userId: string): Promise<SolutionRequest | undefined>;
  createSolutionRequest(request: InsertSolutionRequest): Promise<SolutionRequest>;
  updateSolutionRequest(id: string, updates: Partial<InsertSolutionRequest>): Promise<SolutionRequest>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return updatedUser;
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

  async getAllOrders(): Promise<Order[]> {
    return await db
      .select()
      .from(orders)
      .orderBy(desc(orders.orderDate));
  }

  async getOrdersByStatus(status: string): Promise<Order[]> {
    return await db
      .select()
      .from(orders)
      .where(eq(orders.status, status))
      .orderBy(desc(orders.orderDate));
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
    const whereConditions = [eq(products.isActive, true)];
    
    if (filters?.category) {
      whereConditions.push(eq(products.category, filters.category));
    }
    
    if (filters?.industry) {
      // Check if the industries JSON array contains the specified industry
      whereConditions.push(sql`${products.industries} ? ${filters.industry}`);
    }
    
    if (filters?.search) {
      const searchConditions = or(
        ilike(products.name, `%${filters.search}%`),
        ilike(products.description, `%${filters.search}%`)
      );
      if (searchConditions) {
        whereConditions.push(searchConditions);
      }
    }
    
    return await db
      .select()
      .from(products)
      .where(and(...whereConditions))
      .orderBy(products.impactRating);
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db
      .select()
      .from(products)
      .where(and(eq(products.id, id), eq(products.isActive, true)));
    return product;
  }

  async getProductByName(name: string): Promise<Product | undefined> {
    const [product] = await db
      .select()
      .from(products)
      .where(and(eq(products.name, name), eq(products.isActive, true)));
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

  // Case Study operations - Now using corrected schema
  async getCaseStudies(industry?: string, contentType?: string): Promise<CaseStudy[]> {
    try {
      console.log(`Fetching case studies with filters - industry: ${industry || 'none'}, contentType: ${contentType || 'none'}`);
      
      // Build the where conditions
      const conditions = [eq(caseStudies.isPublished, true)];
      
      if (industry) {
        conditions.push(eq(caseStudies.industry, industry));
      }
      
      if (contentType) {
        conditions.push(eq(caseStudies.contentType, contentType));
      }
      
      const results = await db
        .select()
        .from(caseStudies)
        .where(and(...conditions))
        .orderBy(desc(caseStudies.createdAt));
        
      console.log(`Found ${results.length} case studies with applied filters`);
      return results;
    } catch (error) {
      console.error('Error in getCaseStudies:', error);
      throw error;
    }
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
    try {
      console.log('Getting resources with category:', category);
      
      // Use raw SQL query to avoid any Drizzle mapping issues
      let query = `
        SELECT id, title, category, description, file_url as "fileUrl", file_size as "fileSize", 
               file_type as "fileType", download_count as "downloadCount", is_active as "isActive",
               created_at as "createdAt", updated_at as "updatedAt"
        FROM resources 
        WHERE is_active = true
      `;
      
      if (category) {
        query += ` AND category = '${category}'`;
      }
      
      query += ` ORDER BY created_at DESC`;
      
      const result = await db.execute(sql.raw(query));
      console.log('Resources query result:', result.rows.length, 'rows');
      
      return result.rows as Resource[];
    } catch (error) {
      console.error('Error in getResources:', error);
      throw error;
    }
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
      .set({ downloadCount: sql`${resources.downloadCount} + 1` })
      .where(eq(resources.id, id));
  }

  // FAQ operations
  async getFaqs(category?: string): Promise<Faq[]> {
    const whereConditions = [];
    
    if (category) {
      whereConditions.push(eq(faqs.category, category));
    }
    
    const query = db.select().from(faqs);
    
    if (whereConditions.length > 0) {
      return await query.where(and(...whereConditions)).orderBy(faqs.priority);
    }
    
    return await query.orderBy(faqs.priority);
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

  async getImpactCalculation(id: string): Promise<ImpactCalculation | undefined> {
    return this.getCalculation(id);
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

  // Order Form Request operations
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
    const productNames = Array.isArray(request.productNames) ? request.productNames : 
                        request.productName ? [request.productName] : ['Various'];
    
    // Create a comprehensive message with all the quote details
    const messageLines = [
      `Order Form Request for: ${request.productName || 'Various products'}`,
      '',
      '--- Product Details ---',
      `Product: ${request.productName || 'N/A'}`,
      `Category: ${request.productCategory || 'N/A'}`,
      `Impact Rating: ${request.impactRating ? Math.round(request.impactRating).toLocaleString() + 'J' : 'N/A'}`,
      `Price: ${request.currency || 'AED'} ${request.price || 'Contact for pricing'}`,
      '',
      '--- Project Requirements ---',
      `Quantity: ${request.quantity || 'N/A'}`,
      `Location: ${request.projectLocation || 'N/A'}`,
      `Timeline: ${request.timeline || 'N/A'}`,
      `Application: ${request.specificApplication || 'N/A'}`,
      request.additionalRequirements ? `Additional Requirements: ${request.additionalRequirements}` : '',
      '',
      '--- Contact Information ---',
      `Contact Person: ${request.contactPerson || 'N/A'}`,
      `Email: ${request.contactEmail || 'N/A'}`,
      `Phone: ${request.phone || 'N/A'}`,
      `Company: ${request.company || 'N/A'}`,
      '',
      `Requested via: ${request.requestMethod || 'email'}`,
      `Preferred Contact: ${request.preferredContact || 'email'}`
    ].filter(line => line !== '').join('\n');

    const quoteData = {
      userId: request.userId,
      productNames: productNames,
      company: request.company || '',
      contactMethod: request.contactMethod || request.requestMethod || 'email',
      phoneNumber: request.phoneNumber || request.phone || '',
      email: request.email || request.contactEmail || '',
      message: messageLines,
      status: request.status || 'pending'
    };
    
    // Insert using Drizzle ORM with proper data types
    try {
      const [newQuoteRequest] = await db.insert(quoteRequests).values({
        userId: quoteData.userId,
        productNames: quoteData.productNames,
        company: quoteData.company,
        contactMethod: quoteData.contactMethod,
        phoneNumber: quoteData.phoneNumber,
        email: quoteData.email,
        message: quoteData.message,
        status: quoteData.status,
        createdAt: new Date(),
        updatedAt: new Date()
      }).returning();
      
      return newQuoteRequest;
    } catch (error) {
      console.error("Database insert error:", error);
      throw new Error(`Failed to create quote request: ${(error as Error).message}`);
    }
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

  async clearUserQuoteRequests(userId: string): Promise<void> {
    await db.delete(quoteRequests).where(eq(quoteRequests.userId, userId));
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

  // Order Form Request Item operations
  async getQuoteRequestItems(quoteRequestId: string): Promise<QuoteRequestItem[]> {
    return await db
      .select()
      .from(quoteRequestItems)
      .where(eq(quoteRequestItems.quoteRequestId, quoteRequestId))
      .orderBy(quoteRequestItems.createdAt);
  }

  async createQuoteRequestItem(item: InsertQuoteRequestItem): Promise<QuoteRequestItem> {
    const [newItem] = await db.insert(quoteRequestItems).values(item).returning();
    return newItem;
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
    // If quantity is being updated, recalculate pricing
    if (updates.quantity !== undefined) {
      console.log(`Recalculating pricing for cart item ${id} with new quantity: ${updates.quantity}`);
      
      // Get the current cart item to access product name
      const [currentItem] = await db.select().from(cartItems).where(eq(cartItems.id, id));
      if (!currentItem) {
        throw new Error(`Cart item ${id} not found`);
      }
      
      // Recalculate pricing with new quantity
      const pricingResult = await this.calculatePrice(currentItem.productName, updates.quantity);
      
      // Update with recalculated pricing
      updates.unitPrice = pricingResult.unitPrice;
      updates.totalPrice = pricingResult.totalPrice;
      updates.pricingTier = pricingResult.tier;
      
      console.log(`Updated pricing: Unit=${pricingResult.unitPrice}, Total=${pricingResult.totalPrice}, Tier=${pricingResult.tier}`);
    }
    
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
      .where(eq(productPricing.isActive, true))
      .orderBy(productPricing.productName);
  }

  async getProductPricingByName(productName: string): Promise<any | undefined> {
    const [pricing] = await db
      .select()
      .from(productPricing)
      .where(and(eq(productPricing.productName, productName), eq(productPricing.isActive, true)));
    return pricing;
  }

  async calculatePrice(productName: string, quantity: number): Promise<{ unitPrice: number; totalPrice: number; tier: string }> {
    console.log(`Calculating price for product: "${productName}" with quantity: ${quantity}`);
    
    // First try exact match
    const exactMatch = await db
      .select()
      .from(productPricing)
      .where(and(eq(productPricing.productName, productName), eq(productPricing.isActive, true)));
    
    let pricing: any = exactMatch[0];
      
    // If no exact match, try fuzzy matching (remove special characters and normalize)
    if (!pricing) {
      const normalizedProductName = productName.replace(/[™®+]/g, '').trim();
      const allPricing = await db
        .select()
        .from(productPricing)
        .where(eq(productPricing.isActive, true));
      
      pricing = allPricing.find(p => {
        const normalizedPricingName = p.productName.replace(/[™®+]/g, '').trim();
        return normalizedPricingName.toLowerCase() === normalizedProductName.toLowerCase();
      });
    }
      
    if (!pricing) {
      console.log(`No pricing found for product: "${productName}", checking base product price...`);
      
      // Fallback to base product price from products table
      const [product] = await db
        .select()
        .from(products)
        .where(and(eq(products.name, productName), eq(products.isActive, true)));
      
      if (product && product.price) {
        const basePrice = parseFloat(product.price);
        console.log(`Using base product price: ${basePrice} AED for "${productName}"`);
        return {
          unitPrice: basePrice,
          totalPrice: basePrice * quantity,
          tier: "Base Product Price"
        };
      }
      
      console.error(`No pricing found for product: "${productName}" in either pricing or products table`);
      // Last resort fallback
      return {
        unitPrice: 100, // Conservative fallback instead of 1000
        totalPrice: 100 * quantity,
        tier: "Fallback"
      };
    }

    // Determine tier based on quantity
    let unitPrice: number;
    let tier: string;
    
    const tier1Min = parseFloat(pricing.tier1Min);
    const tier1Max = parseFloat(pricing.tier1Max);
    const tier2Min = parseFloat(pricing.tier2Min);
    const tier2Max = parseFloat(pricing.tier2Max);
    const tier3Min = parseFloat(pricing.tier3Min);
    const tier3Max = parseFloat(pricing.tier3Max);
    const tier4Min = parseFloat(pricing.tier4Min);
    
    if (quantity >= tier1Min && quantity <= tier1Max) {
      unitPrice = parseFloat(pricing.tier1Price);
      tier = "Tier 1";
    } else if (quantity >= tier2Min && quantity <= tier2Max) {
      unitPrice = parseFloat(pricing.tier2Price);
      tier = "Tier 2";
    } else if (quantity >= tier3Min && quantity <= tier3Max) {
      unitPrice = parseFloat(pricing.tier3Price);
      tier = "Tier 3";
    } else if (quantity >= tier4Min) {
      unitPrice = parseFloat(pricing.tier4Price);
      tier = "Tier 4";
    } else {
      // Default to tier 1 if quantity doesn't fit any tier
      unitPrice = parseFloat(pricing.tier1Price);
      tier = "Tier 1";
    }
    
    const totalPrice = unitPrice * quantity;

    return {
      unitPrice,
      totalPrice,
      tier
    };
  }

  // Legacy pricing methods - now using direct product pricing
  async createProductPricing(pricing: any): Promise<any> {
    throw new Error("Product pricing is now managed directly in the products table");
  }

  async updateProductPricing(id: string, updates: any): Promise<any> {
    throw new Error("Product pricing is now managed directly in the products table");
  }

  async deleteProductPricing(id: string): Promise<void> {
    throw new Error("Product pricing is now managed directly in the products table");
  }

  // Discount operations
  async getDiscountOptions(): Promise<DiscountOption[]> {
    return await db
      .select()
      .from(discountOptions)
      .where(eq(discountOptions.isActive, true))
      .orderBy(discountOptions.category, discountOptions.discountPercent);
  }

  async getUserDiscountSelections(userId: string): Promise<UserDiscountSelection[]> {
    return await db
      .select()
      .from(userDiscountSelections)
      .where(and(
        eq(userDiscountSelections.userId, userId),
        eq(userDiscountSelections.isSelected, true)
      ));
  }

  async saveUserDiscountSelections(userId: string, selections: string[]): Promise<UserDiscountSelection[]> {
    // First, clear all existing selections for this user
    await db
      .delete(userDiscountSelections)
      .where(eq(userDiscountSelections.userId, userId));

    // Insert new selections
    if (selections.length > 0) {
      const newSelections = selections.map(discountOptionId => ({
        userId,
        discountOptionId,
        isSelected: true,
      }));

      await db.insert(userDiscountSelections).values(newSelections);
    }

    // Return the updated selections
    return await this.getUserDiscountSelections(userId);
  }

  // Service Care operations
  async getServiceCareOptions(): Promise<ServiceCareOption[]> {
    return await db
      .select()
      .from(serviceCareOptions)
      .where(eq(serviceCareOptions.isActive, true))
      .orderBy(serviceCareOptions.id);
  }

  async getUserServiceSelection(userId: string): Promise<UserServiceSelection | undefined> {
    const [selection] = await db
      .select()
      .from(userServiceSelections)
      .where(and(
        eq(userServiceSelections.userId, userId),
        eq(userServiceSelections.isSelected, true)
      ));
    return selection;
  }

  async saveUserServiceSelection(userId: string, serviceOptionId: string): Promise<UserServiceSelection> {
    // First, clear any existing selection for this user
    await db
      .delete(userServiceSelections)
      .where(eq(userServiceSelections.userId, userId));

    // Insert new selection
    const [newSelection] = await db
      .insert(userServiceSelections)
      .values({
        userId,
        serviceOptionId,
        isSelected: true,
      })
      .returning();

    return newSelection;
  }

  // Layout Drawing operations
  async getLayoutDrawings(userId: string): Promise<LayoutDrawing[]> {
    return await db
      .select()
      .from(layoutDrawings)
      .where(and(
        eq(layoutDrawings.userId, userId),
        isNull(layoutDrawings.deletedAt)
      ))
      .orderBy(desc(layoutDrawings.createdAt));
  }

  async getLayoutDrawing(id: string): Promise<LayoutDrawing | undefined> {
    const [drawing] = await db
      .select()
      .from(layoutDrawings)
      .where(and(
        eq(layoutDrawings.id, id),
        isNull(layoutDrawings.deletedAt)
      ));
    return drawing;
  }

  async createLayoutDrawing(drawing: { 
    userId: string; 
    projectName?: string; 
    company?: string; 
    location?: string; 
    fileName: string; 
    fileUrl: string; 
    fileType: string; 
    thumbnailUrl?: string 
  }): Promise<LayoutDrawing> {
    const [newDrawing] = await db
      .insert(layoutDrawings)
      .values(drawing)
      .returning();
    return newDrawing;
  }

  // Soft delete layout drawing (move to trash)
  async deleteLayoutDrawing(id: string): Promise<void> {
    const now = new Date();
    
    // First soft delete all associated markups
    await db
      .update(layoutMarkups)
      .set({ deletedAt: now })
      .where(eq(layoutMarkups.layoutDrawingId, id));
    
    // Then soft delete the drawing
    await db
      .update(layoutDrawings)
      .set({ deletedAt: now })
      .where(eq(layoutDrawings.id, id));
  }

  // Get trashed layout drawings
  async getTrashedLayoutDrawings(userId: string): Promise<LayoutDrawing[]> {
    return await db
      .select()
      .from(layoutDrawings)
      .where(and(
        eq(layoutDrawings.userId, userId),
        isNotNull(layoutDrawings.deletedAt)
      ))
      .orderBy(desc(layoutDrawings.deletedAt));
  }

  // Restore layout drawing from trash
  async restoreLayoutDrawing(id: string): Promise<void> {
    // Restore the drawing
    await db
      .update(layoutDrawings)
      .set({ deletedAt: null })
      .where(eq(layoutDrawings.id, id));
    
    // Restore all associated markups
    await db
      .update(layoutMarkups)
      .set({ deletedAt: null })
      .where(eq(layoutMarkups.layoutDrawingId, id));
  }

  // Permanently delete layout drawing
  async permanentlyDeleteLayoutDrawing(id: string): Promise<void> {
    // First delete all associated markups permanently
    await db
      .delete(layoutMarkups)
      .where(eq(layoutMarkups.layoutDrawingId, id));
    
    // Then delete the drawing permanently
    await db
      .delete(layoutDrawings)
      .where(eq(layoutDrawings.id, id));
  }

  // Layout Markup operations
  async getLayoutMarkups(layoutDrawingId: string): Promise<LayoutMarkup[]> {
    return await db
      .select()
      .from(layoutMarkups)
      .where(and(
        eq(layoutMarkups.layoutDrawingId, layoutDrawingId),
        isNull(layoutMarkups.deletedAt)
      ))
      .orderBy(desc(layoutMarkups.createdAt));
  }

  async createLayoutMarkup(markup: { 
    layoutDrawingId: string; 
    cartItemId?: string; 
    productName?: string; 
    xPosition: number; 
    yPosition: number; 
    endX?: number; 
    endY?: number; 
    pathData?: string; 
    comment?: string 
  }): Promise<LayoutMarkup> {
    const [newMarkup] = await db
      .insert(layoutMarkups)
      .values(markup)
      .returning();
    return newMarkup;
  }

  async updateLayoutMarkup(id: string, updates: { 
    cartItemId?: string; 
    productName?: string; 
    xPosition?: number; 
    yPosition?: number; 
    endX?: number; 
    endY?: number; 
    pathData?: string; 
    comment?: string 
  }): Promise<LayoutMarkup> {
    const [updatedMarkup] = await db
      .update(layoutMarkups)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(layoutMarkups.id, id))
      .returning();
    return updatedMarkup;
  }

  // Soft delete layout markup
  async deleteLayoutMarkup(id: string): Promise<void> {
    await db
      .update(layoutMarkups)
      .set({ deletedAt: new Date() })
      .where(eq(layoutMarkups.id, id));
  }

  // Restore layout markup
  async restoreLayoutMarkup(id: string): Promise<void> {
    await db
      .update(layoutMarkups)
      .set({ deletedAt: null })
      .where(eq(layoutMarkups.id, id));
  }

  // Permanently delete layout markup
  async permanentlyDeleteLayoutMarkup(id: string): Promise<void> {
    await db
      .delete(layoutMarkups)
      .where(eq(layoutMarkups.id, id));
  }

  // Draft Project operations
  async getUserDraftProjects(userId: string): Promise<DraftProject[]> {
    return await db
      .select()
      .from(draftProjects)
      .where(eq(draftProjects.userId, userId))
      .orderBy(desc(draftProjects.updatedAt));
  }

  async getDraftProject(id: string): Promise<DraftProject | undefined> {
    const [draft] = await db.select().from(draftProjects).where(eq(draftProjects.id, id));
    return draft;
  }

  async createDraftProject(draft: InsertDraftProject): Promise<DraftProject> {
    const [newDraft] = await db.insert(draftProjects).values(draft).returning();
    return newDraft;
  }

  async updateDraftProject(id: string, updates: Partial<InsertDraftProject>): Promise<DraftProject> {
    const [updatedDraft] = await db
      .update(draftProjects)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(draftProjects.id, id))
      .returning();
    return updatedDraft;
  }

  async deleteDraftProject(id: string): Promise<void> {
    await db.delete(draftProjects).where(eq(draftProjects.id, id));
  }

  // OTP operations
  async generateAndStoreOtp(userId: string): Promise<{ otpCode: string; expiryTime: Date }> {
    // Generate 6-digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Set expiry time (10 minutes from now)
    const expiryTime = new Date();
    expiryTime.setMinutes(expiryTime.getMinutes() + 10);
    
    // Store OTP in database
    await db
      .update(users)
      .set({
        otpCode,
        otpExpiry: expiryTime,
        otpAttempts: 0,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
    
    return { otpCode, expiryTime };
  }

  async verifyOtp(userId: string, otpCode: string): Promise<{ success: boolean; attempts: number; maxAttemptsReached: boolean }> {
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    
    if (!user || !user.otpCode || !user.otpExpiry) {
      return { success: false, attempts: 0, maxAttemptsReached: false };
    }

    // Check if OTP has expired
    if (new Date() > user.otpExpiry) {
      // Clear expired OTP
      await db
        .update(users)
        .set({
          otpCode: null,
          otpExpiry: null,
          otpAttempts: 0,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));
      
      return { success: false, attempts: user.otpAttempts || 0, maxAttemptsReached: false };
    }

    // Increment attempts
    const newAttempts = (user.otpAttempts || 0) + 1;
    const maxAttemptsReached = newAttempts >= 3;

    // Check if max attempts reached
    if (maxAttemptsReached) {
      // Clear OTP after max attempts
      await db
        .update(users)
        .set({
          otpCode: null,
          otpExpiry: null,
          otpAttempts: 0,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));
      
      return { success: false, attempts: newAttempts, maxAttemptsReached: true };
    }

    // Check if OTP matches
    const success = user.otpCode === otpCode;
    
    if (success) {
      // Clear OTP on successful verification
      await db
        .update(users)
        .set({
          otpCode: null,
          otpExpiry: null,
          otpAttempts: 0,
          phoneVerified: true,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));
    } else {
      // Update attempts
      await db
        .update(users)
        .set({
          otpAttempts: newAttempts,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));
    }

    return { success, attempts: newAttempts, maxAttemptsReached };
  }

  async markPhoneAsVerified(userId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        phoneVerified: true,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    
    return user;
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phone, phone));
    return user;
  }

  // Chat operations
  async getChatConversations(userId: string): Promise<ChatConversation[]> {
    return await db
      .select()
      .from(chatConversations)
      .where(eq(chatConversations.userId, userId))
      .orderBy(desc(chatConversations.updatedAt));
  }

  async createChatConversation(conversation: InsertChatConversation): Promise<ChatConversation> {
    const [newConversation] = await db
      .insert(chatConversations)
      .values(conversation)
      .returning();
    return newConversation;
  }

  async deleteChatConversation(conversationId: string, userId: string): Promise<void> {
    // Delete all messages in the conversation first
    await db
      .delete(chatMessages)
      .where(eq(chatMessages.conversationId, conversationId));
    
    // Delete the conversation
    await db
      .delete(chatConversations)
      .where(
        and(
          eq(chatConversations.id, conversationId),
          eq(chatConversations.userId, userId)
        )
      );
  }

  async getChatMessages(conversationId: string, userId: string): Promise<ChatMessage[]> {
    // First verify the conversation belongs to the user
    const conversation = await db
      .select()
      .from(chatConversations)
      .where(
        and(
          eq(chatConversations.id, conversationId),
          eq(chatConversations.userId, userId)
        )
      )
      .limit(1);
    
    if (conversation.length === 0) {
      throw new Error('Conversation not found or access denied');
    }
    
    return await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.conversationId, conversationId))
      .orderBy(chatMessages.createdAt);
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [newMessage] = await db
      .insert(chatMessages)
      .values(message)
      .returning();
    
    // Update conversation's updatedAt timestamp
    await db
      .update(chatConversations)
      .set({ updatedAt: new Date() })
      .where(eq(chatConversations.id, message.conversationId));
    
    return newMessage;
  }

  // Solution Request operations
  async getSolutionRequestsByUser(userId: string): Promise<SolutionRequest[]> {
    return await db
      .select()
      .from(solutionRequests)
      .where(eq(solutionRequests.userId, userId))
      .orderBy(desc(solutionRequests.createdAt));
  }

  async getSolutionRequest(id: string, userId: string): Promise<SolutionRequest | undefined> {
    const [request] = await db
      .select()
      .from(solutionRequests)
      .where(
        and(
          eq(solutionRequests.id, id),
          eq(solutionRequests.userId, userId)
        )
      );
    return request;
  }

  async createSolutionRequest(request: InsertSolutionRequest): Promise<SolutionRequest> {
    const [newRequest] = await db
      .insert(solutionRequests)
      .values(request)
      .returning();
    return newRequest;
  }

  async updateSolutionRequest(id: string, updates: Partial<InsertSolutionRequest>): Promise<SolutionRequest> {
    const [updatedRequest] = await db
      .update(solutionRequests)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(solutionRequests.id, id))
      .returning();
    return updatedRequest;
  }
}

export const storage = new DatabaseStorage();