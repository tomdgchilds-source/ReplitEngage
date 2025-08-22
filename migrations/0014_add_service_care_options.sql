-- Create service care options table
CREATE TABLE IF NOT EXISTS service_care_options (
    id VARCHAR PRIMARY KEY,
    title VARCHAR NOT NULL,
    description TEXT NOT NULL,
    chargeable BOOLEAN NOT NULL,
    value VARCHAR NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Create user service selections table
CREATE TABLE IF NOT EXISTS user_service_selections (
    id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR NOT NULL REFERENCES users(id),
    service_option_id VARCHAR NOT NULL REFERENCES service_care_options(id),
    is_selected BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Insert service care options from the CSV data
INSERT INTO service_care_options (id, title, description, chargeable, value) VALUES
('SERVICE_ESSENTIAL', 'Essential Care', 'Annual inspection, compliance check, service report, and access to technical support. Included free of charge.', false, 'Included'),
('SERVICE_ENHANCED', 'Enhanced Care', 'Bi-annual maintenance, staff training, priority repairs, preferential parts pricing. Chargeable service package.', true, '5%'),
('SERVICE_ELITE', 'Elite Care', 'Quarterly inspections, unlimited call-outs, extended warranty, showcase recognition, 48–72h response. Chargeable service package.', true, '10%');