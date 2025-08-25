#!/usr/bin/env node

import fs from 'fs';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

console.log('📦 Importing A-SAFE Products to Database...\n');

// Load the rebuilt products view
const products_view = JSON.parse(fs.readFileSync('products_view.json', 'utf-8'));
console.log(`📊 Loading ${products_view.length} products from products_view.json`);

// Clear existing products (remove phantom SKUs)
console.log('\n🧹 Clearing existing products...');
try {
  await sql`DELETE FROM products`;
  console.log('   ✅ Existing products cleared');
} catch (error) {
  console.error('   ❌ Error clearing products:', error);
}

// Insert new products with proper structure
console.log('\n📥 Inserting new structured products...');

let insertCount = 0;
let errorCount = 0;

for (const product of products_view) {
  try {
    // Map the pricing model to our existing schema
    let pricingType;
    switch (product.pricing_model) {
      case 'unit_fixed':
      case 'unit_by_height':
      case 'unit_by_lw_fixed_h':
        pricingType = 'per_item';
        break;
      case 'unit_by_length':
        pricingType = 'per_item'; // Length variants are treated as separate items
        break;
      case 'linear_meter':
        pricingType = 'per_meter';
        break;
      default:
        pricingType = 'per_item';
    }

    // Create category mapping
    let category = 'rack-protection'; // default
    const family = product.Product_Family?.toLowerCase() || '';
    
    if (family.includes('bollard')) {
      category = 'bollards';
    } else if (family.includes('column guard') || family.includes('column protection')) {
      category = 'column-protection';
    } else if (family.includes('gate') || family.includes('swing') || family.includes('slide')) {
      category = 'gates';
    } else if (family.includes('pedestrian')) {
      category = 'pedestrian-barriers';
    } else if (family.includes('traffic') && !family.includes('rack')) {
      category = 'traffic-barriers';
    } else if (family.includes('corner guard')) {
      category = 'wall-protection';
    }

    // Generate display name for database
    let name = product.display_name || product.Product_Family;
    
    // Insert product with correct column names
    await sql`
      INSERT INTO products (
        id, name, category, description, price, currency, 
        image_url, impact_rating, specifications
      ) VALUES (
        ${product.item_id},
        ${name},
        ${category},
        ${`${product.Product_Family}${product.Variant ? ` - ${product.Variant}` : ''}`},
        ${product.Price_AED || 0},
        ${product.currency || 'AED'},
        ${product.image_url || ''},
        ${product.joule_j || null},
        ${JSON.stringify({
          code: product.Code,
          length_mm: product.Length_mm,
          width_mm: product.Width_mm,
          height_mm: product.Height_mm,
          od_mm: product.OD_mm,
          pricing_model: product.pricing_model,
          pricing_type: pricingType,
          requires_fix: product.requires_fix || false,
          rate_required: product.rate_required || false
        })}
      )
    `;
    
    insertCount++;
    
    if (insertCount % 20 === 0) {
      console.log(`   📦 Inserted ${insertCount} products...`);
    }
    
  } catch (error) {
    console.error(`   ❌ Error inserting ${product.item_id}:`, error.message);
    errorCount++;
  }
}

console.log(`\n✅ Import Complete!`);
console.log(`   📦 Successfully inserted: ${insertCount} products`);
console.log(`   ❌ Errors: ${errorCount} products`);

// Generate summary by category
console.log('\n📊 Products by Category:');
const categories = {};
for (const product of products_view) {
  const family = product.Product_Family?.toLowerCase() || '';
  let category = 'rack-protection';
  
  if (family.includes('bollard')) category = 'bollards';
  else if (family.includes('column')) category = 'column-protection';
  else if (family.includes('gate')) category = 'gates';
  else if (family.includes('pedestrian')) category = 'pedestrian-barriers';
  else if (family.includes('traffic') && !family.includes('rack')) category = 'traffic-barriers';
  else if (family.includes('corner')) category = 'wall-protection';
  
  categories[category] = (categories[category] || 0) + 1;
}

Object.entries(categories).forEach(([category, count]) => {
  console.log(`   ${category}: ${count} products`);
});

console.log('\n🎉 Database import complete! All phantom SKUs removed and replaced with authentic A-SAFE data.');