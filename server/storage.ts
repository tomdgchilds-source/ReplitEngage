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
    let query = db.select().from(products).where(eq(products.isActive, true));

    if (filters?.category) {
      query = query.where(eq(products.category, filters.category));
    }

    if (filters?.search) {
      query = query.where(
        or(
          ilike(products.name, `%${filters.search}%`),
          ilike(products.description, `%${filters.search}%`)
        )
      );
    }

    return await query.orderBy(products.name);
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
    return await db
      .select()
      .from(products)
      .where(
        and(
          eq(products.isActive, true),
          // Get products with impact rating >= calculated energy (with 20% safety margin)
          eq(products.impactRating, Math.floor(jouleRating * 1.2))
        )
      )
      .orderBy(products.impactRating)
      .limit(5);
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
