import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  decimal,
  integer,
  boolean,
  real,
  unique,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  company: varchar("company"),
  phone: varchar("phone"),
  jobTitle: varchar("job_title"),
  department: varchar("department"),
  address: text("address"),
  city: varchar("city"),
  country: varchar("country"),
  role: varchar("role").default("customer"), // customer, admin
  // OTP verification fields
  phoneVerified: boolean("phone_verified").default(false),
  otpCode: varchar("otp_code", { length: 6 }),
  otpExpiry: timestamp("otp_expiry"),
  otpAttempts: integer("otp_attempts").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Orders table
export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  orderNumber: varchar("order_number").notNull().unique(),
  status: varchar("status").notNull().default("pending"), // pending, submitted_for_review, processing, shipped, installation_in_progress, fulfilled, cancelled
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency").notNull().default("AED"),
  orderDate: timestamp("order_date").defaultNow(),
  deliveryDate: timestamp("delivery_date"),
  items: jsonb("items").notNull(), // Array of order items
  notes: text("notes"),
  // Customer information (can be different from user if order is for someone else)
  isForUser: boolean("is_for_user").notNull().default(true),
  customerName: varchar("customer_name"),
  customerJobTitle: varchar("customer_job_title"),
  customerCompany: varchar("customer_company"),
  customerMobile: varchar("customer_mobile"),
  customerEmail: varchar("customer_email"),
  // Service and discount information
  servicePackage: jsonb("service_package"),
  discountOptions: jsonb("discount_options"),
  // Impact calculation data
  impactCalculationId: varchar("impact_calculation_id").references(() => impactCalculations.id),
  // Signature tracking
  technicalSignature: jsonb("technical_signature"), // {signed: boolean, signedAt: timestamp, signedBy: string}
  commercialSignature: jsonb("commercial_signature"), // {signed: boolean, signedAt: timestamp, signedBy: string}
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Products table
export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  category: varchar("category").notNull(), // traffic-guardrails, pedestrian-guardrails, bollards, etc.
  subcategory: varchar("subcategory"),
  description: text("description").notNull(),
  specifications: jsonb("specifications"), // Technical specs
  impactRating: integer("impact_rating"), // Joule rating
  heightMin: integer("height_min"), // Minimum height in mm
  heightMax: integer("height_max"), // Maximum height in mm
  price: decimal("price", { precision: 10, scale: 2 }),
  currency: varchar("currency").default("AED"),
  imageUrl: varchar("image_url"),
  technicalSheetUrl: varchar("technical_sheet_url"),
  applications: jsonb("applications"), // Array of application areas
  industries: jsonb("industries"), // Array of suitable industries
  features: jsonb("features"), // Array of key features
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Case Studies table - Updated to match actual database structure
export const caseStudies = pgTable("case_studies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  industry: varchar("industry").notNull(), // manufacturing, logistics, pharmaceuticals, etc.
  company: varchar("company"),
  description: text("description").notNull(),
  challenge: text("challenge"),
  solution: text("solution"),
  outcomes: jsonb("outcomes"), // Array of outcomes/benefits
  imageUrl: varchar("image_url"),
  pdfUrl: varchar("pdf_url"),
  videoUrl: varchar("video_url"), // YouTube or other video URLs
  contentType: varchar("content_type").notNull().default("document"), // "document", "video"
  isPublished: boolean("is_published").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Solution Finder - Problem submissions table
export const solutionRequests = pgTable("solution_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  problemTitle: varchar("problem_title").notNull(),
  problemDescription: text("problem_description").notNull(),
  industry: varchar("industry"),
  workplaceType: varchar("workplace_type"), // warehouse, manufacturing, office, outdoor, etc.
  vehicleTypes: jsonb("vehicle_types"), // Array of vehicle types involved (forklift, trucks, pedestrians, etc.)
  hazardTypes: jsonb("hazard_types"), // Array of hazard types (collision, impact, falling, etc.)
  impactRequirement: integer("impact_requirement"), // Estimated impact rating needed
  currentSolutions: text("current_solutions"), // What they currently use
  budget: varchar("budget"), // budget range
  timeline: varchar("timeline"), // when they need solution
  keywords: jsonb("keywords"), // Extracted keywords for matching
  recommendedProducts: jsonb("recommended_products"), // AI-generated product recommendations
  recommendedCaseStudies: jsonb("recommended_case_studies"), // AI-generated case study recommendations
  matchScore: real("match_score"), // Confidence score of recommendations
  status: varchar("status").default("pending"), // pending, reviewed, resolved
  isPublished: boolean("is_published").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Resources table
export const resources = pgTable("resources", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  category: varchar("category").notNull(), // installation-guides, certificates, safety-templates, technical-specs
  description: text("description"),
  fileUrl: varchar("file_url").notNull(),
  fileSize: integer("file_size"), // in bytes
  fileType: varchar("file_type"), // pdf, doc, etc.
  downloadCount: integer("download_count").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// FAQ table
export const faqs = pgTable("faqs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  category: varchar("category"), // general, products, installation, etc.
  priority: integer("priority").default(0), // for ordering
  isPublished: boolean("is_published").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Impact Calculations table (for storing user calculations)
export const impactCalculations = pgTable("impact_calculations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  operatingZone: varchar("operating_zone").notNull(), // Mandatory operating zone field
  operationalZoneImageUrl: varchar("operational_zone_image_url"), // Photo of the operational zone
  vehicleMass: decimal("vehicle_mass", { precision: 8, scale: 2 }).notNull(),
  loadMass: decimal("load_mass", { precision: 8, scale: 2 }).notNull(),
  speed: decimal("speed", { precision: 6, scale: 2 }).notNull(),
  speedUnit: varchar("speed_unit").notNull(), // mph, kmh, ms
  impactAngle: decimal("impact_angle", { precision: 5, scale: 2 }).notNull(),
  kineticEnergy: decimal("kinetic_energy", { precision: 10, scale: 2 }).notNull(),
  recommendedProducts: jsonb("recommended_products"), // Array of product IDs
  createdAt: timestamp("created_at").defaultNow(),
});

// Order Form Requests table - Updated to match actual database structure
export const quoteRequests = pgTable("quote_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  productNames: text("product_names").array().notNull(), // Array field to match actual DB
  contactMethod: varchar("contact_method").notNull(), // 'email' or 'whatsapp'
  email: varchar("email"),
  phoneNumber: varchar("phone_number"),
  company: varchar("company"),
  message: text("message").notNull(), // Stores full quote details
  status: varchar("status").notNull().default("pending"), // 'pending', 'in_progress', 'quoted', 'completed'
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Order Form Request Items table - For itemized cart items in order form requests
export const quoteRequestItems = pgTable("quote_request_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  quoteRequestId: varchar("quote_request_id").notNull().references(() => quoteRequests.id),
  productName: varchar("product_name").notNull(),
  unitPrice: real("unit_price").notNull(),
  quantity: real("quantity").notNull(),
  totalPrice: real("total_price").notNull(),
  pricingTier: varchar("pricing_tier"),
  pricingType: varchar("pricing_type").notNull(),
  notes: text("notes"),
  // Delivery options
  requiresDelivery: boolean("requires_delivery").default(false),
  deliveryAddress: text("delivery_address"),
  deliveryLatitude: decimal("delivery_latitude", { precision: 10, scale: 8 }),
  deliveryLongitude: decimal("delivery_longitude", { precision: 11, scale: 8 }),
  // Installation options
  requiresInstallation: boolean("requires_installation").default(false),
  // Column guard specific options
  columnLength: varchar("column_length"),
  columnWidth: varchar("column_width"),
  sidesToProtect: integer("sides_to_protect"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Cart Items table - matching actual database structure
export const cartItems = pgTable("cart_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  productName: varchar("product_name").notNull(),
  unitPrice: real("unit_price").notNull(),
  quantity: real("quantity").notNull(), // For barriers: meters, for items: pieces
  totalPrice: real("total_price").notNull(),
  pricingTier: varchar("pricing_tier"),
  pricingType: varchar("pricing_type").notNull(),
  notes: text("notes"),
  applicationArea: text("application_area"), // Optional field for specific application/location reference
  // Delivery options
  requiresDelivery: boolean("requires_delivery").default(false),
  deliveryAddress: text("delivery_address"),
  deliveryLatitude: decimal("delivery_latitude", { precision: 10, scale: 8 }),
  deliveryLongitude: decimal("delivery_longitude", { precision: 11, scale: 8 }),
  // Installation options
  requiresInstallation: boolean("requires_installation").default(false),
  // Column guard specific options
  columnLength: varchar("column_length"), // Length in mm
  columnWidth: varchar("column_width"),   // Width in mm
  sidesToProtect: integer("sides_to_protect"), // Number of sides (1-4)
  // Impact calculation linkage
  impactCalculationId: varchar("impact_calculation_id").references(() => impactCalculations.id),
  calculationContext: jsonb("calculation_context"), // Store calculation details for display
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Product Pricing table (for barriers with linear meter pricing)
export const productPricing = pgTable("product_pricing", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productName: varchar("product_name").notNull(),
  pricingType: varchar("pricing_type").notNull(), // 'linear_meter' or 'per_item'
  tier1Min: varchar("tier1_min").notNull(), // 1-2 meters
  tier1Max: varchar("tier1_max").notNull(),
  tier1Price: varchar("tier1_price").notNull(),
  tier2Min: varchar("tier2_min").notNull(), // 2-10 meters
  tier2Max: varchar("tier2_max").notNull(),
  tier2Price: varchar("tier2_price").notNull(),
  tier3Min: varchar("tier3_min").notNull(), // 10-20 meters
  tier3Max: varchar("tier3_max").notNull(),
  tier3Price: varchar("tier3_price").notNull(),
  tier4Min: varchar("tier4_min").notNull(), // 20+ meters
  tier4Max: varchar("tier4_max").notNull(),
  tier4Price: varchar("tier4_price").notNull(),
  currency: varchar("currency").notNull().default("AED"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Create insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCaseStudySchema = createInsertSchema(caseStudies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertResourceSchema = createInsertSchema(resources).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertFaqSchema = createInsertSchema(faqs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertImpactCalculationSchema = createInsertSchema(impactCalculations).omit({
  id: true,
  createdAt: true,
});

export const insertQuoteRequestSchema = createInsertSchema(quoteRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertQuoteRequestItemSchema = createInsertSchema(quoteRequestItems).omit({
  id: true,
  createdAt: true,
});

export const insertCartItemSchema = createInsertSchema(cartItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProductPricingSchema = createInsertSchema(productPricing).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Discount Options table
export const discountOptions = pgTable("discount_options", {
  id: varchar("id").primaryKey(),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  discountPercent: integer("discount_percent").notNull(),
  category: varchar("category").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User Discount Selections table (tracks what discounts a user has selected for their cart)
export const userDiscountSelections = pgTable("user_discount_selections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  discountOptionId: varchar("discount_option_id").notNull().references(() => discountOptions.id),
  isSelected: boolean("is_selected").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDiscountOptionSchema = createInsertSchema(discountOptions).omit({
  createdAt: true,
  updatedAt: true,
});

export const insertUserDiscountSelectionSchema = createInsertSchema(userDiscountSelections).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Service Care Options table
export const serviceCareOptions = pgTable("service_care_options", {
  id: varchar("id").primaryKey(),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  chargeable: boolean("chargeable").notNull(),
  value: varchar("value").notNull(), // "Free", "5%", "10%", etc.
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User Service Selection table
export const userServiceSelections = pgTable("user_service_selections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  serviceOptionId: varchar("service_option_id").notNull().references(() => serviceCareOptions.id),
  isSelected: boolean("is_selected").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const currencyRates = pgTable("currency_rates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  baseCurrency: varchar("base_currency", { length: 3 }).notNull().default("AED"),
  targetCurrency: varchar("target_currency", { length: 3 }).notNull(),
  rate: decimal("rate", { precision: 12, scale: 6 }).notNull(),
  lastUpdated: timestamp("last_updated").defaultNow(),
}, (table) => ({
  uniqueCurrencyPair: unique().on(table.baseCurrency, table.targetCurrency),
}));

// Layout drawings table
export const layoutDrawings = pgTable("layout_drawings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  projectName: varchar("project_name"),
  company: varchar("company"),
  location: varchar("location"),
  fileName: varchar("file_name").notNull(),
  fileUrl: varchar("file_url").notNull(),
  fileType: varchar("file_type").notNull(), // 'pdf' or 'image'
  thumbnailUrl: varchar("thumbnail_url"),
  deletedAt: timestamp("deleted_at"), // For soft delete functionality
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Layout markups table - for annotating drawings with product placements
export const layoutMarkups = pgTable("layout_markups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  layoutDrawingId: varchar("layout_drawing_id").references(() => layoutDrawings.id).notNull(),
  cartItemId: varchar("cart_item_id"), // Reference to specific cart item
  productName: varchar("product_name"), // Store product name for reference
  xPosition: real("x_position").notNull(), // X coordinate on image (as percentage)
  yPosition: real("y_position").notNull(), // Y coordinate on image (as percentage)
  endX: real("end_x"), // End X coordinate for lines (backward compatibility)
  endY: real("end_y"), // End Y coordinate for lines (backward compatibility)
  pathData: text("path_data"), // JSON string of drawing path points for freehand drawing
  comment: text("comment"), // User comment like "tarmac floor" or "replace steel barrier"
  deletedAt: timestamp("deleted_at"), // For soft delete functionality
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Draft Projects table - for saving cart projects as drafts
export const draftProjects = pgTable("draft_projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  projectName: varchar("project_name").notNull(),
  description: text("description"),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }),
  currency: varchar("currency").default("AED"),
  // Store the entire cart as JSON including all cart items and their details
  cartData: jsonb("cart_data").notNull(), // Complete cart snapshot
  // Additional project metadata
  discountSelections: jsonb("discount_selections"), // User's discount selections
  serviceSelections: jsonb("service_selections"), // User's service selections
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Chat conversations table
export const chatConversations = pgTable("chat_conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Chat messages table
export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").notNull().references(() => chatConversations.id, { onDelete: "cascade" }),
  role: varchar("role").notNull(), // 'user' or 'assistant'
  content: text("content").notNull(),
  imageUrl: varchar("image_url"), // For screenshot uploads
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertServiceCareOptionSchema = createInsertSchema(serviceCareOptions).omit({
  createdAt: true,
  updatedAt: true,
});

export const insertUserServiceSelectionSchema = createInsertSchema(userServiceSelections).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDraftProjectSchema = createInsertSchema(draftProjects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSolutionRequestSchema = createInsertSchema(solutionRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertChatConversationSchema = createInsertSchema(chatConversations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = z.infer<typeof insertUserSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type ChatConversation = typeof chatConversations.$inferSelect;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatConversation = z.infer<typeof insertChatConversationSchema>;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;

// Product type with proper nullable field handling
export interface Product {
  id: string;
  name: string;
  category: string;
  subcategory?: string | null;
  description: string;
  specifications?: unknown;
  impactRating?: number | null;
  heightMin?: number | null;
  heightMax?: number | null;
  price?: string | null;
  currency?: string | null;
  imageUrl?: string | null;
  technicalSheetUrl?: string | null;
  applications?: unknown;
  industries?: unknown;
  features?: unknown;
  isActive?: boolean | null;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}
export type InsertCaseStudy = z.infer<typeof insertCaseStudySchema>;
export type CaseStudy = typeof caseStudies.$inferSelect;
export type InsertResource = z.infer<typeof insertResourceSchema>;
export type Resource = typeof resources.$inferSelect;
export type InsertFaq = z.infer<typeof insertFaqSchema>;
export type Faq = typeof faqs.$inferSelect;
export type InsertImpactCalculation = z.infer<typeof insertImpactCalculationSchema>;
export type ImpactCalculation = typeof impactCalculations.$inferSelect;
export type InsertQuoteRequest = z.infer<typeof insertQuoteRequestSchema>;
export type QuoteRequest = typeof quoteRequests.$inferSelect;
export type InsertQuoteRequestItem = z.infer<typeof insertQuoteRequestItemSchema>;
export type QuoteRequestItem = typeof quoteRequestItems.$inferSelect;
export type InsertCartItem = z.infer<typeof insertCartItemSchema>;
export type CartItem = typeof cartItems.$inferSelect;
export type InsertProductPricing = z.infer<typeof insertProductPricingSchema>;
export type ProductPricing = typeof productPricing.$inferSelect;
export type InsertDiscountOption = z.infer<typeof insertDiscountOptionSchema>;
export type DiscountOption = typeof discountOptions.$inferSelect;
export type InsertUserDiscountSelection = z.infer<typeof insertUserDiscountSelectionSchema>;
export type UserDiscountSelection = typeof userDiscountSelections.$inferSelect;
export type InsertServiceCareOption = z.infer<typeof insertServiceCareOptionSchema>;
export type ServiceCareOption = typeof serviceCareOptions.$inferSelect;
export type InsertUserServiceSelection = z.infer<typeof insertUserServiceSelectionSchema>;
export type UserServiceSelection = typeof userServiceSelections.$inferSelect;
export type LayoutDrawing = typeof layoutDrawings.$inferSelect;
export type LayoutMarkup = typeof layoutMarkups.$inferSelect;
export type InsertDraftProject = z.infer<typeof insertDraftProjectSchema>;
export type DraftProject = typeof draftProjects.$inferSelect;
export type InsertSolutionRequest = z.infer<typeof insertSolutionRequestSchema>;
export type SolutionRequest = typeof solutionRequests.$inferSelect;
