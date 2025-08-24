#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Simple CSV parser function
function parseCSV(csvText) {
  const lines = csvText.trim().split('\n');
  const headers = lines[0].split(',');
  const data = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    const row = {};
    for (let j = 0; j < headers.length; j++) {
      row[headers[j]] = values[j] || '';
    }
    data.push(row);
  }
  
  return data;
}

// Load CSV files
function loadCSV(filename) {
  const filePath = path.join(path.dirname(__dirname), 'attached_assets', filename);
  const csvText = fs.readFileSync(filePath, 'utf8');
  return parseCSV(csvText);
}

try {
  console.log('Loading CSV files...');
  
  // Load all CSV files
  const itemsData = loadCSV('asafe_items_1756060961909.csv');
  const specsData = loadCSV('asafe_specs_1756060961909.csv');
  const pricingData = loadCSV('asafe_pricing_1756060961908.csv');
  const mediaData = loadCSV('asafe_media_1756060961908.csv');
  const ratingsData = loadCSV('asafe_ratings_1756060961909.csv');
  
  console.log('Files loaded successfully:');
  console.log(`- Items: ${itemsData.length} rows`);
  console.log(`- Specs: ${specsData.length} rows`);
  console.log(`- Pricing: ${pricingData.length} rows`);
  console.log(`- Media: ${mediaData.length} rows`);
  console.log(`- Ratings: ${ratingsData.length} rows`);
  
  // Validation 1: Check that every table has item_id
  const tables = {
    'items': itemsData,
    'specs': specsData,
    'pricing': pricingData,
    'media': mediaData,
    'ratings': ratingsData
  };
  
  for (const [tableName, tableData] of Object.entries(tables)) {
    if (tableData.length > 0 && !tableData[0].hasOwnProperty('item_id')) {
      throw new Error(`Table ${tableName} is missing item_id column`);
    }
  }
  console.log('✓ All tables have item_id column');
  
  // Check for duplicates within each table
  for (const [tableName, tableData] of Object.entries(tables)) {
    const itemIds = tableData.map(row => row.item_id).filter(id => id);
    const uniqueIds = [...new Set(itemIds)];
    if (itemIds.length !== uniqueIds.length) {
      const duplicates = itemIds.filter((item, index) => itemIds.indexOf(item) !== index);
      throw new Error(`Duplicate item_ids found in ${tableName}: ${[...new Set(duplicates)].join(', ')}`);
    }
  }
  console.log('✓ No duplicate item_ids found within individual tables');
  
  // Build the working view by joining on item_id
  const productsView = [];
  
  for (const item of itemsData) {
    if (!item.item_id) continue;
    
    const spec = specsData.find(s => s.item_id === item.item_id) || {};
    const pricing = pricingData.find(p => p.item_id === item.item_id) || {};
    const media = mediaData.find(m => m.item_id === item.item_id) || {};
    const rating = ratingsData.find(r => r.item_id === item.item_id) || {};
    
    const product = {
      item_id: item.item_id,
      Code: item.Code || '',
      Product_Family: item.Product_Family || '',
      Variant: item.Variant || '',
      slug: item.slug || '',
      Length_mm: spec.Length_mm || '',
      Width_mm: spec.Width_mm || '',
      Height_mm: spec.Height_mm || '',
      OD_mm: spec.OD_mm || '',
      Price_AED: pricing.Price_AED || '',
      image_url: media.image_url || '',
      joule_j: rating.joule_j || ''
    };
    
    productsView.push(product);
  }
  
  console.log(`✓ Working view built with ${productsView.length} products`);
  
  // Validation 2: Assert all rows have Product_Family and Code (except Monoplex without Code)
  for (const product of productsView) {
    if (!product.Product_Family) {
      throw new Error(`Product ${product.item_id} is missing Product_Family`);
    }
    
    // Allow Monoplex rows without Code
    if (!product.Code && product.Product_Family !== 'Monoplex Bollard') {
      throw new Error(`Product ${product.item_id} is missing Code (Product_Family: ${product.Product_Family})`);
    }
  }
  console.log('✓ All rows have required Product_Family and Code (Monoplex exceptions allowed)');
  
  // Validation 3: Assert Price_AED is numeric where present
  for (const product of productsView) {
    if (product.Price_AED && product.Price_AED !== '') {
      const price = parseFloat(product.Price_AED);
      if (isNaN(price)) {
        throw new Error(`Product ${product.item_id} has invalid Price_AED: ${product.Price_AED}`);
      }
    }
  }
  console.log('✓ All Price_AED values are numeric where present');
  
  // Cache the working view
  fs.writeFileSync('products_view.json', JSON.stringify(productsView, null, 2));
  console.log('✓ Working view cached as products_view.json');
  
  // Generate summary report
  console.log('\n=== SUMMARY REPORT ===');
  
  // Count by Product_Family
  const familyCounts = {};
  for (const product of productsView) {
    const family = product.Product_Family;
    familyCounts[family] = (familyCounts[family] || 0) + 1;
  }
  
  console.log('\nCounts per Product_Family:');
  Object.entries(familyCounts)
    .sort(([,a], [,b]) => b - a)
    .forEach(([family, count]) => {
      console.log(`  ${family}: ${count}`);
    });
  
  // Find rows missing image_url or joule_j
  const missingImageUrl = productsView.filter(p => !p.image_url || p.image_url === '');
  const missingJouleJ = productsView.filter(p => !p.joule_j || p.joule_j === '');
  
  console.log(`\nRows missing image_url: ${missingImageUrl.length}`);
  if (missingImageUrl.length > 0) {
    missingImageUrl.forEach(p => {
      console.log(`  ${p.item_id}: ${p.Product_Family} - ${p.Variant}`);
    });
  }
  
  console.log(`\nRows missing joule_j: ${missingJouleJ.length}`);
  if (missingJouleJ.length > 0) {
    missingJouleJ.forEach(p => {
      console.log(`  ${p.item_id}: ${p.Product_Family} - ${p.Variant}`);
    });
  }
  
  console.log('\n✓ Data processing completed successfully!');
  
} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}