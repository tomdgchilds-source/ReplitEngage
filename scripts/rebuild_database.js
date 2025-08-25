#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';

console.log('🔧 A-SAFE Product Database Rebuild - Starting...\n');

// Load CSV files
const csvFiles = {
  items: 'attached_assets/asafe_items_1756060961909.csv',
  specs: 'attached_assets/asafe_specs_1756060961909.csv', 
  pricing: 'attached_assets/asafe_pricing_1756063447141.csv',
  media: 'attached_assets/asafe_media_1756060961908.csv',
  ratings: 'attached_assets/asafe_ratings_1756060961909.csv'
};

function loadCSV(filename) {
  const content = fs.readFileSync(filename, 'utf-8');
  return parse(content, { 
    columns: true, 
    skip_empty_lines: true,
    cast: (value, context) => {
      // Convert numeric strings to numbers
      if (context.column === 'Price_AED' || context.column === 'joule_j' || 
          context.column === 'Length_mm' || context.column === 'Width_mm' || 
          context.column === 'Height_mm' || context.column === 'OD_mm' || 
          context.column === 'OD_Size_mm') {
        const num = parseFloat(value);
        return isNaN(num) ? null : num;
      }
      return value || null;
    }
  });
}

console.log('📁 Loading CSV files...');
const csvData = {};
for (const [key, filename] of Object.entries(csvFiles)) {
  try {
    csvData[key] = loadCSV(filename);
    console.log(`   ✅ ${key}: ${csvData[key].length} records loaded`);
  } catch (error) {
    console.error(`   ❌ Failed to load ${filename}:`, error.message);
    process.exit(1);
  }
}

console.log('\n🔗 Joining data on item_id...');

// Create products_view by joining all data
const products_view = [];
const itemIds = new Set();
const validationErrors = [];

csvData.items.forEach(item => {
  const itemId = item.item_id;
  
  // Validation: Unique item_id
  if (itemIds.has(itemId)) {
    validationErrors.push(`Duplicate item_id: ${itemId}`);
    return;
  }
  itemIds.add(itemId);
  
  // Validation: Product_Family present
  if (!item.Product_Family) {
    validationErrors.push(`Missing Product_Family for item_id: ${itemId}`);
    return;
  }
  
  // Find matching records in other files
  const specs = csvData.specs.find(s => s.item_id === itemId) || {};
  const pricing = csvData.pricing.find(p => p.item_id === itemId) || {};
  const media = csvData.media.find(m => m.item_id === itemId) || {};
  const ratings = csvData.ratings.find(r => r.item_id === itemId) || {};
  
  // Validation: image_url present
  if (!media.image_url) {
    validationErrors.push(`Missing image_url for item_id: ${itemId} (${item.Product_Family})`);
  }
  
  // Join all data
  const product = {
    item_id: itemId,
    Code: item.Code,
    Product_Family: item.Product_Family,
    Variant: item.Variant,
    slug: item.slug,
    Length_mm: specs.Length_mm,
    Width_mm: specs.Width_mm,
    Height_mm: specs.Height_mm,
    OD_mm: specs.OD_mm,
    OD_Size_mm: specs.OD_Size_mm,
    Price_AED: pricing.Price_AED,
    currency: pricing.currency,
    image_url: media.image_url,
    joule_j: ratings.joule_j
  };
  
  products_view.push(product);
});

console.log(`   ✅ Joined ${products_view.length} products`);

// Report validation errors
if (validationErrors.length > 0) {
  console.log('\n❌ VALIDATION ERRORS:');
  validationErrors.forEach(error => console.log(`   ${error}`));
  console.log('');
}

console.log('\n🎯 Assigning pricing models...');

// Assign pricing models based on rules
products_view.forEach(product => {
  const family = product.Product_Family;
  const code = product.Code || '';
  
  // Initialize additional fields
  product.pricing_model = null;
  product.rate_required = false;
  product.requires_fix = false;
  product.rate_aed_per_m = null;
  product.min_length_m = 1.0;
  
  // Apply pricing model rules
  if (['iFlex RackGuard', 'Alarm Bar', 'Dock Buffer (Pair)', 'Car Stop', 'Coach Stop', 'Truck Stop', 'Slider Plate', 'FlexiShield Corner Guard'].includes(family)) {
    product.pricing_model = 'unit_fixed';
    
    // Validation: Price must be present and > 0
    if (!product.Price_AED || product.Price_AED <= 0) {
      product.requires_fix = true;
    }
    
  } else if (family.includes('Bollard') && code.startsWith('S-01-07-')) {
    product.pricing_model = 'unit_by_height';
    
    if (!product.Price_AED || product.Price_AED <= 0) {
      product.requires_fix = true;
    }
    
  } else if (['eFlex Single Rack End Barrier', 'eFlex Double Rack End Barrier', 'ForkGuard Kerb Barrier', 'HD ForkGuard Kerb Barrier', 'Step Guard', 'Traffic Gate', 'Hydraulic Swing Gate, Self-Close'].includes(family)) {
    product.pricing_model = 'unit_by_length';
    
    if (!product.Price_AED || product.Price_AED <= 0) {
      product.requires_fix = true;
    }
    
  } else if (family === 'FlexiShield Column Guard' || family === 'FlexiShield Column Guard Spacer Set') {
    product.pricing_model = 'unit_by_lw_fixed_h';
    
    if (!product.Price_AED || product.Price_AED <= 0) {
      product.requires_fix = true;
    }
    
  } else if (family.includes('Traffic Guardrail') || family.includes('Parking Guardrail') || 
           family.includes('iFlex Single Traffic Barrier') || family.includes('iFlex Double Traffic Barrier') ||
           family.includes('eFlex Single Traffic Guardrail') || family.includes('mFlex')) {
    product.pricing_model = 'linear_meter';
    product.rate_required = true;
    product.Price_AED = null; // Clear price for linear meter items
    
  } else {
    // Default to unit_fixed for unlisted families
    product.pricing_model = 'unit_fixed';
    
    if (!product.Price_AED || product.Price_AED <= 0) {
      product.requires_fix = true;
    }
  }
  
  // Create display name
  let display_name = family;
  if (product.Variant) {
    display_name += ` – ${product.Variant}`;
  }
  if (product.Length_mm && ['unit_by_length', 'unit_by_lw_fixed_h'].includes(product.pricing_model)) {
    display_name += ` – ${product.Length_mm} mm`;
  }
  product.display_name = display_name;
});

console.log('   ✅ Pricing models assigned');

console.log('\n📊 REBUILD COMPLETE - GENERATING REPORTS\n');

// Generate reports
const reports = {
  summary: {},
  zeroPricing: [],
  linearMeterPending: [],
  exampleQueries: []
};

// Summary counts by pricing model
products_view.forEach(product => {
  const model = product.pricing_model;
  reports.summary[model] = (reports.summary[model] || 0) + 1;
});

console.log('📈 SUMMARY COUNTS BY PRICING MODEL:');
Object.entries(reports.summary).forEach(([model, count]) => {
  console.log(`   ${model}: ${count} products`);
});

// Zero/Missing Price Report (non-linear items only)
reports.zeroPricing = products_view.filter(product => 
  product.requires_fix && product.pricing_model !== 'linear_meter'
);

console.log(`\n💰 ZERO/MISSING PRICE REPORT (${reports.zeroPricing.length} items):`);
if (reports.zeroPricing.length === 0) {
  console.log('   ✅ All non-linear items have valid pricing!');
} else {
  reports.zeroPricing.forEach(product => {
    console.log(`   ❌ ${product.item_id} | ${product.Code} | ${product.Product_Family} | ${product.Variant || 'N/A'} | Price: ${product.Price_AED}`);
  });
}

// Linear-Meter Pending Rates Report
const linearMeterFamilies = [...new Set(
  products_view.filter(p => p.pricing_model === 'linear_meter')
    .map(p => p.Product_Family)
)];

console.log(`\n📏 LINEAR-METER PENDING RATES REPORT (${linearMeterFamilies.length} families):`);
linearMeterFamilies.forEach(family => {
  const products = products_view.filter(p => p.Product_Family === family);
  console.log(`   🔄 ${family} (${products.length} variants)`);
});

// Known Good Baseline Validation
console.log('\n✅ KNOWN GOOD BASELINE VALIDATION:');

const knownGoods = [
  { family: 'iFlex RackGuard', expectedPrice: 156.00, model: 'unit_fixed' },
  { family: 'Alarm Bar', expectedPrice: 3728.40, model: 'unit_fixed' },
  { family: 'eFlex Single Rack End Barrier', model: 'unit_by_length' },
  { family: 'eFlex Double Rack End Barrier', model: 'unit_by_length' }
];

knownGoods.forEach(known => {
  const products = products_view.filter(p => p.Product_Family === known.family);
  if (products.length === 0) {
    console.log(`   ❌ Missing: ${known.family}`);
  } else {
    const correctModel = products.every(p => p.pricing_model === known.model);
    const priceCheck = known.expectedPrice ? 
      products.some(p => Math.abs((p.Price_AED || 0) - known.expectedPrice) < 0.01) : true;
    
    if (correctModel && priceCheck) {
      console.log(`   ✅ ${known.family}: ${products.length} variants, model=${known.model}`);
    } else {
      console.log(`   ⚠️  ${known.family}: ${products.length} variants, issues detected`);
    }
  }
});

// Example Queries
console.log('\n🔍 EXAMPLE QUERIES:');

console.log('\n   Query 1: Find all eFlex Single Rack End Barriers');
const query1 = products_view.filter(p => p.Product_Family === 'eFlex Single Rack End Barrier');
console.log(`   Result: ${query1.length} items (900mm-2600mm range)`);
query1.slice(0, 3).forEach(p => {
  console.log(`     • ${p.display_name} - ${p.Price_AED} AED (${p.pricing_model})`);
});

console.log('\n   Query 2: Find all unit_fixed pricing items');
const query2 = products_view.filter(p => p.pricing_model === 'unit_fixed');
console.log(`   Result: ${query2.length} items`);
query2.slice(0, 3).forEach(p => {
  console.log(`     • ${p.display_name} - ${p.Price_AED} AED`);
});

console.log('\n   Query 3: Find all items requiring rate setup');
const query3 = products_view.filter(p => p.rate_required);
console.log(`   Result: ${query3.length} items needing linear_meter rates`);
const uniqueFamilies = [...new Set(query3.map(p => p.Product_Family))];
uniqueFamilies.slice(0, 3).forEach(family => {
  console.log(`     • ${family} family`);
});

// Save the products_view to file for database import
const outputPath = 'products_view.json';
fs.writeFileSync(outputPath, JSON.stringify(products_view, null, 2));
console.log(`\n💾 Products view saved to: ${outputPath}`);

console.log('\n🎉 DATABASE REBUILD COMPLETE!');
console.log('\nNext Steps:');
console.log('1. Review the reports above');
console.log('2. Import products_view.json into database');
console.log('3. Provide linear_meter rates for pending families');
console.log('4. Fix any zero/missing pricing issues');