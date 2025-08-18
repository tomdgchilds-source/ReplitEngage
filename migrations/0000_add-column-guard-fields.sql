CREATE TABLE "cart_items" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"product_name" varchar NOT NULL,
	"unit_price" real NOT NULL,
	"quantity" real NOT NULL,
	"total_price" real NOT NULL,
	"pricing_tier" varchar,
	"pricing_type" varchar NOT NULL,
	"notes" text,
	"requires_delivery" boolean DEFAULT false,
	"delivery_address" text,
	"delivery_latitude" numeric(10, 8),
	"delivery_longitude" numeric(11, 8),
	"requires_installation" boolean DEFAULT false,
	"column_length" varchar,
	"column_width" varchar,
	"sides_to_protect" integer,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "case_studies" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar NOT NULL,
	"industry" varchar NOT NULL,
	"company" varchar,
	"description" text NOT NULL,
	"challenge" text,
	"solution" text,
	"outcomes" jsonb,
	"image_url" varchar,
	"pdf_url" varchar,
	"is_published" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "faqs" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"category" varchar,
	"priority" integer DEFAULT 0,
	"is_published" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "impact_calculations" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar,
	"vehicle_mass" numeric(8, 2) NOT NULL,
	"load_mass" numeric(8, 2) NOT NULL,
	"speed" numeric(6, 2) NOT NULL,
	"speed_unit" varchar NOT NULL,
	"impact_angle" numeric(5, 2) NOT NULL,
	"kinetic_energy" numeric(10, 2) NOT NULL,
	"recommended_products" jsonb,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"order_number" varchar NOT NULL,
	"status" varchar DEFAULT 'pending' NOT NULL,
	"total_amount" numeric(10, 2) NOT NULL,
	"currency" varchar DEFAULT 'SAR' NOT NULL,
	"order_date" timestamp DEFAULT now(),
	"delivery_date" timestamp,
	"items" jsonb NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "orders_order_number_unique" UNIQUE("order_number")
);
--> statement-breakpoint
CREATE TABLE "product_pricing" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_name" varchar NOT NULL,
	"pricing_type" varchar NOT NULL,
	"tier1_min" varchar NOT NULL,
	"tier1_max" varchar NOT NULL,
	"tier1_price" varchar NOT NULL,
	"tier2_min" varchar NOT NULL,
	"tier2_max" varchar NOT NULL,
	"tier2_price" varchar NOT NULL,
	"tier3_min" varchar NOT NULL,
	"tier3_max" varchar NOT NULL,
	"tier3_price" varchar NOT NULL,
	"tier4_min" varchar NOT NULL,
	"tier4_max" varchar NOT NULL,
	"tier4_price" varchar NOT NULL,
	"currency" varchar DEFAULT 'AED' NOT NULL,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar NOT NULL,
	"category" varchar NOT NULL,
	"subcategory" varchar,
	"description" text NOT NULL,
	"specifications" jsonb,
	"impact_rating" integer,
	"height_min" integer,
	"height_max" integer,
	"price" numeric(10, 2),
	"currency" varchar DEFAULT 'AED',
	"image_url" varchar,
	"technical_sheet_url" varchar,
	"applications" jsonb,
	"industries" jsonb,
	"features" jsonb,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "quote_requests" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"product_name" varchar NOT NULL,
	"product_category" varchar NOT NULL,
	"impact_rating" integer NOT NULL,
	"price" varchar NOT NULL,
	"currency" varchar NOT NULL,
	"request_method" varchar NOT NULL,
	"quantity" varchar,
	"project_location" varchar,
	"timeline" varchar,
	"specific_application" text,
	"additional_requirements" text,
	"contact_person" varchar NOT NULL,
	"contact_email" varchar NOT NULL,
	"company" varchar,
	"phone" varchar,
	"preferred_contact" varchar,
	"status" varchar DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "resources" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar NOT NULL,
	"category" varchar NOT NULL,
	"description" text,
	"file_url" varchar NOT NULL,
	"file_size" integer,
	"file_type" varchar,
	"download_count" integer DEFAULT 0,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"sid" varchar PRIMARY KEY NOT NULL,
	"sess" jsonb NOT NULL,
	"expire" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar,
	"first_name" varchar,
	"last_name" varchar,
	"profile_image_url" varchar,
	"company" varchar,
	"role" varchar DEFAULT 'customer',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "impact_calculations" ADD CONSTRAINT "impact_calculations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quote_requests" ADD CONSTRAINT "quote_requests_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "IDX_session_expire" ON "sessions" USING btree ("expire");