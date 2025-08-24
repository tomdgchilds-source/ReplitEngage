#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load the products view
function loadProductsView() {
  const filePath = path.join(path.dirname(__dirname), 'products_view.json');
  const data = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(data);
}

// Search products with user filters
function searchProducts(filters = {}) {
  const products = loadProductsView();
  let results = [];

  // Filter by Product_Family (case-insensitive)
  if (filters.family) {
    results = products.filter(product => 
      product.Product_Family.toLowerCase().includes(filters.family.toLowerCase())
    );
  } else {
    results = [...products];
  }

  // Handle numeric filters with exact match preference or closest match
  const numericFilters = ['length', 'width', 'height', 'od'];
  const mappings = {
    length: 'Length_mm',
    width: 'Width_mm', 
    height: 'Height_mm',
    od: 'OD_mm'
  };

  for (const filterKey of numericFilters) {
    const filterValue = filters[filterKey];
    if (filterValue !== undefined && filterValue !== null) {
      const fieldName = mappings[filterKey];
      
      // First try exact matches
      const exactMatches = results.filter(product => {
        const productValue = parseFloat(product[fieldName]);
        return !isNaN(productValue) && productValue === parseFloat(filterValue);
      });

      if (exactMatches.length > 0) {
        results = exactMatches;
      } else {
        // No exact matches, find closest matches
        const validProducts = results.filter(product => {
          const productValue = parseFloat(product[fieldName]);
          return !isNaN(productValue);
        });

        if (validProducts.length > 0) {
          // Calculate absolute differences and sort
          const withDifferences = validProducts.map(product => {
            const productValue = parseFloat(product[fieldName]);
            const diff = Math.abs(productValue - parseFloat(filterValue));
            return { ...product, _diff: diff };
          });

          // Sort by difference (ascending)
          withDifferences.sort((a, b) => a._diff - b._diff);
          
          // Remove the temporary _diff field
          results = withDifferences.map(({ _diff, ...product }) => product);
        }
      }
    }
  }

  // Format output with required fields
  return results.map(product => ({
    item_id: product.item_id,
    Code: product.Code,
    Product_Family: product.Product_Family,
    Variant: product.Variant,
    Price_AED: product.Price_AED,
    image_url: product.image_url,
    joule_j: product.joule_j,
    // Include dimension specs for reference
    Length_mm: product.Length_mm,
    Width_mm: product.Width_mm,
    Height_mm: product.Height_mm,
    OD_mm: product.OD_mm
  }));
}

// Example usage and testing
function runExamples() {
  console.log('=== Product Search Examples ===\n');

  // Example 1: Filter by family and length
  console.log('1. Search: family="ForkGuard Kerb Barrier", length=1165');
  const example1 = searchProducts({ family: "ForkGuard Kerb Barrier", length: 1165 });
  console.log(`Found ${example1.length} results:`);
  example1.forEach(product => {
    console.log(`  ${product.Code}: ${product.Variant} - ${product.Price_AED} AED (Length: ${product.Length_mm}mm)`);
  });
  console.log();

  // Example 2: Family only
  console.log('2. Search: family="Step Guard"');
  const example2 = searchProducts({ family: "Step Guard" });
  console.log(`Found ${example2.length} results:`);
  example2.forEach(product => {
    console.log(`  ${product.Code}: ${product.Variant} - ${product.Price_AED} AED`);
  });
  console.log();

  // Example 3: Length with no exact match (should find closest)
  console.log('3. Search: family="eFlex Single", length=1250 (no exact match, should find closest)');
  const example3 = searchProducts({ family: "eFlex Single", length: 1250 });
  console.log(`Found ${example3.length} results (sorted by closest match):`);
  example3.slice(0, 5).forEach(product => {
    const diff = Math.abs(parseFloat(product.Length_mm) - 1250);
    console.log(`  ${product.Code}: ${product.Variant} - ${product.Price_AED} AED (Length: ${product.Length_mm}mm, diff: ${diff})`);
  });
  console.log();

  // Example 4: Multiple numeric filters
  console.log('4. Search: family="Bollard", height=1200, od=190');
  const example4 = searchProducts({ family: "Bollard", height: 1200, od: 190 });
  console.log(`Found ${example4.length} results:`);
  example4.forEach(product => {
    console.log(`  ${product.Code}: ${product.Variant} - ${product.Price_AED} AED (H: ${product.Height_mm}mm, OD: ${product.OD_mm}mm)`);
  });
  console.log();
}

// CLI interface
if (process.argv.length > 2) {
  const filters = {};
  
  // Parse command line arguments
  for (let i = 2; i < process.argv.length; i += 2) {
    const key = process.argv[i].replace('--', '');
    const value = process.argv[i + 1];
    
    if (['length', 'width', 'height', 'od'].includes(key)) {
      filters[key] = parseFloat(value);
    } else {
      filters[key] = value;
    }
  }
  
  console.log('Search filters:', filters);
  const results = searchProducts(filters);
  console.log(`\nFound ${results.length} results:\n`);
  
  results.forEach(product => {
    console.log(`${product.Code}: ${product.Product_Family} - ${product.Variant}`);
    console.log(`  Price: ${product.Price_AED} AED`);
    console.log(`  Joule Rating: ${product.joule_j} J`);
    console.log(`  Dimensions: L=${product.Length_mm} W=${product.Width_mm} H=${product.Height_mm} OD=${product.OD_mm}`);
    console.log(`  Image: ${product.image_url}`);
    console.log();
  });
} else {
  runExamples();
}

export { searchProducts };