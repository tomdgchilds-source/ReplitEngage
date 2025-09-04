import { pgTable, varchar, text, jsonb, boolean, timestamp, integer, foreignKey, numeric, index, unique, real } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const caseStudies = pgTable("case_studies", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	title: varchar().notNull(),
	industry: varchar().notNull(),
	company: varchar(),
	description: text().notNull(),
	challenge: text(),
	solution: text(),
	outcomes: jsonb(),
	imageUrl: varchar("image_url"),
	pdfUrl: varchar("pdf_url"),
	isPublished: boolean("is_published").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
});

export const faqs = pgTable("faqs", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	question: text().notNull(),
	answer: text().notNull(),
	category: varchar(),
	priority: integer().default(0),
	isPublished: boolean("is_published").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
});

export const impactCalculations = pgTable("impact_calculations", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	userId: varchar("user_id"),
	vehicleMass: numeric("vehicle_mass", { precision: 8, scale:  2 }).notNull(),
	loadMass: numeric("load_mass", { precision: 8, scale:  2 }).notNull(),
	speed: numeric({ precision: 6, scale:  2 }).notNull(),
	speedUnit: varchar("speed_unit").notNull(),
	impactAngle: numeric("impact_angle", { precision: 5, scale:  2 }).notNull(),
	kineticEnergy: numeric("kinetic_energy", { precision: 10, scale:  2 }).notNull(),
	recommendedProducts: jsonb("recommended_products"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	operatingZone: varchar("operating_zone").default('General Area').notNull(),
	operationalZoneImageUrl: varchar("operational_zone_image_url"),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "impact_calculations_user_id_users_id_fk"
		}),
]);

export const resources = pgTable("resources", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	title: varchar().notNull(),
	category: varchar().notNull(),
	description: text(),
	fileUrl: varchar("file_url").notNull(),
	fileSize: integer("file_size"),
	fileType: varchar("file_type"),
	downloadCount: integer("download_count").default(0),
	isActive: boolean("is_active").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
});

export const sessions = pgTable("sessions", {
	sid: varchar().primaryKey().notNull(),
	sess: jsonb().notNull(),
	expire: timestamp({ mode: 'string' }).notNull(),
}, (table) => [
	index("IDX_session_expire").using("btree", table.expire.asc().nullsLast().op("timestamp_ops")),
]);

export const productPricing = pgTable("product_pricing", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	productName: varchar("product_name").notNull(),
	pricingType: varchar("pricing_type").notNull(),
	currency: varchar().default('AED').notNull(),
	tier1Min: varchar("tier1_min").notNull(),
	tier1Max: varchar("tier1_max").notNull(),
	tier1Price: varchar("tier1_price").notNull(),
	tier2Min: varchar("tier2_min").notNull(),
	tier2Max: varchar("tier2_max").notNull(),
	tier2Price: varchar("tier2_price").notNull(),
	tier3Min: varchar("tier3_min").notNull(),
	tier3Max: varchar("tier3_max").notNull(),
	tier3Price: varchar("tier3_price").notNull(),
	tier4Min: varchar("tier4_min").notNull(),
	tier4Max: varchar("tier4_max").notNull(),
	tier4Price: varchar("tier4_price").notNull(),
	isActive: boolean("is_active").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
});

export const quoteRequests = pgTable("quote_requests", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	userId: varchar("user_id").notNull(),
	productNames: text("product_names").array().notNull(),
	company: varchar(),
	contactMethod: varchar("contact_method").notNull(),
	phoneNumber: varchar("phone_number"),
	email: varchar(),
	message: text(),
	status: varchar().default('pending'),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
});

export const users = pgTable("users", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	email: varchar(),
	firstName: varchar("first_name"),
	lastName: varchar("last_name"),
	profileImageUrl: varchar("profile_image_url"),
	company: varchar(),
	role: varchar().default('customer'),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
	phone: varchar({ length: 20 }),
	jobTitle: varchar("job_title", { length: 100 }),
	department: varchar({ length: 100 }),
	address: text(),
	city: varchar({ length: 100 }),
	country: varchar({ length: 100 }),
}, (table) => [
	unique("users_email_unique").on(table.email),
]);

export const quoteRequestItems = pgTable("quote_request_items", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	quoteRequestId: varchar("quote_request_id").notNull(),
	productName: varchar("product_name").notNull(),
	unitPrice: real("unit_price").notNull(),
	quantity: real().notNull(),
	totalPrice: real("total_price").notNull(),
	pricingTier: varchar("pricing_tier"),
	pricingType: varchar("pricing_type").notNull(),
	notes: text(),
	requiresDelivery: boolean("requires_delivery").default(false),
	deliveryAddress: text("delivery_address"),
	deliveryLatitude: numeric("delivery_latitude", { precision: 10, scale:  8 }),
	deliveryLongitude: numeric("delivery_longitude", { precision: 11, scale:  8 }),
	requiresInstallation: boolean("requires_installation").default(false),
	columnLength: varchar("column_length"),
	columnWidth: varchar("column_width"),
	sidesToProtect: integer("sides_to_protect"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.quoteRequestId],
			foreignColumns: [quoteRequests.id],
			name: "quote_request_items_quote_request_id_fkey"
		}),
]);

export const products = pgTable("products", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	name: varchar().notNull(),
	category: varchar().notNull(),
	subcategory: varchar(),
	description: text().notNull(),
	specifications: jsonb(),
	impactRating: integer("impact_rating"),
	price: numeric({ precision: 10, scale:  2 }),
	currency: varchar().default('SAR'),
	imageUrl: varchar("image_url"),
	technicalSheetUrl: varchar("technical_sheet_url"),
	applications: jsonb(),
	industries: jsonb(),
	features: jsonb(),
	isActive: boolean("is_active").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
	heightMin: integer("height_min"),
	heightMax: integer("height_max"),
});

export const userDiscountSelections = pgTable("user_discount_selections", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	userId: varchar("user_id").notNull(),
	discountOptionId: varchar("discount_option_id").notNull(),
	isSelected: boolean("is_selected").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "user_discount_selections_user_id_fkey"
		}),
	foreignKey({
			columns: [table.discountOptionId],
			foreignColumns: [discountOptions.id],
			name: "user_discount_selections_discount_option_id_fkey"
		}),
]);

export const discountOptions = pgTable("discount_options", {
	id: varchar().primaryKey().notNull(),
	title: varchar().notNull(),
	description: text().notNull(),
	discountPercent: integer("discount_percent").notNull(),
	category: varchar().notNull(),
	isActive: boolean("is_active").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
});

export const userServiceSelections = pgTable("user_service_selections", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	userId: varchar("user_id").notNull(),
	serviceOptionId: varchar("service_option_id").notNull(),
	isSelected: boolean("is_selected").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "user_service_selections_user_id_fkey"
		}),
	foreignKey({
			columns: [table.serviceOptionId],
			foreignColumns: [serviceCareOptions.id],
			name: "user_service_selections_service_option_id_fkey"
		}),
]);

export const serviceCareOptions = pgTable("service_care_options", {
	id: varchar().primaryKey().notNull(),
	title: varchar().notNull(),
	description: text().notNull(),
	chargeable: boolean().notNull(),
	value: varchar().notNull(),
	isActive: boolean("is_active").default(true),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
});

export const currencyRates = pgTable("currency_rates", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	baseCurrency: varchar("base_currency", { length: 3 }).default('AED').notNull(),
	targetCurrency: varchar("target_currency", { length: 3 }).notNull(),
	rate: numeric({ precision: 12, scale:  6 }).notNull(),
	lastUpdated: timestamp("last_updated", { mode: 'string' }).defaultNow(),
}, (table) => [
	unique("currency_rates_base_currency_target_currency_key").on(table.baseCurrency, table.targetCurrency),
]);

export const cartItems = pgTable("cart_items", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	userId: varchar("user_id").notNull(),
	productName: varchar("product_name").notNull(),
	quantity: real().notNull(),
	pricingType: varchar("pricing_type").notNull(),
	unitPrice: real("unit_price").notNull(),
	totalPrice: real("total_price").notNull(),
	pricingTier: varchar("pricing_tier"),
	notes: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
	requiresDelivery: boolean("requires_delivery").default(false),
	deliveryAddress: text("delivery_address"),
	deliveryLatitude: numeric("delivery_latitude", { precision: 10, scale:  8 }),
	deliveryLongitude: numeric("delivery_longitude", { precision: 11, scale:  8 }),
	requiresInstallation: boolean("requires_installation").default(false),
	columnLength: varchar("column_length"),
	columnWidth: varchar("column_width"),
	sidesToProtect: integer("sides_to_protect"),
	applicationArea: text("application_area"),
	impactCalculationId: varchar("impact_calculation_id"),
	calculationContext: jsonb("calculation_context"),
}, (table) => [
	foreignKey({
			columns: [table.impactCalculationId],
			foreignColumns: [impactCalculations.id],
			name: "cart_items_impact_calculation_id_fkey"
		}),
]);

export const orders = pgTable("orders", {
	id: varchar().default(gen_random_uuid()).primaryKey().notNull(),
	userId: varchar("user_id").notNull(),
	orderNumber: varchar("order_number").notNull(),
	status: varchar().default('pending').notNull(),
	totalAmount: numeric("total_amount", { precision: 10, scale:  2 }).notNull(),
	currency: varchar().default('AED').notNull(),
	orderDate: timestamp("order_date", { mode: 'string' }).defaultNow(),
	deliveryDate: timestamp("delivery_date", { mode: 'string' }),
	items: jsonb().notNull(),
	notes: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow(),
	isForUser: boolean("is_for_user").default(true).notNull(),
	customerName: varchar("customer_name"),
	customerJobTitle: varchar("customer_job_title"),
	customerCompany: varchar("customer_company"),
	customerMobile: varchar("customer_mobile"),
	customerEmail: varchar("customer_email"),
	servicePackage: jsonb("service_package"),
	discountOptions: jsonb("discount_options"),
	impactCalculationId: varchar("impact_calculation_id"),
	technicalSignature: jsonb("technical_signature"),
	commercialSignature: jsonb("commercial_signature"),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "orders_user_id_users_id_fk"
		}),
	foreignKey({
			columns: [table.impactCalculationId],
			foreignColumns: [impactCalculations.id],
			name: "orders_impact_calculation_id_fkey"
		}),
	unique("orders_order_number_unique").on(table.orderNumber),
]);
