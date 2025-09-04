-- Add new fields to orders table for order form functionality

ALTER TABLE orders 
ADD COLUMN is_for_user BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN customer_name VARCHAR,
ADD COLUMN customer_job_title VARCHAR,
ADD COLUMN customer_company VARCHAR,
ADD COLUMN customer_mobile VARCHAR,
ADD COLUMN customer_email VARCHAR,
ADD COLUMN service_package JSONB,
ADD COLUMN discount_options JSONB,
ADD COLUMN impact_calculation_id VARCHAR REFERENCES impact_calculations(id),
ADD COLUMN technical_signature JSONB,
ADD COLUMN commercial_signature JSONB;

-- Update currency default from SAR to AED
ALTER TABLE orders ALTER COLUMN currency SET DEFAULT 'AED';