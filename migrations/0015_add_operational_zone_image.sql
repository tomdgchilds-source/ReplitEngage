-- Add operational zone image URL to impact calculations table
ALTER TABLE impact_calculations 
ADD COLUMN operational_zone_image_url VARCHAR;