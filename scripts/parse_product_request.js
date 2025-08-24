#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { searchProducts } from './search_products.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Parse natural language product requests
function parseProductRequest(request) {
  const result = {
    productFamily: '',
    dimensions: {},
    quantity: 1,
    originalRequest: request
  };

  // Extract quantity (look for "x [number]" or "qty [number]" or "[number] units")
  const quantityPatterns = [
    /x\s*(\d+)/i,
    /qty\s*(\d+)/i,
    /quantity\s*(\d+)/i,
    /(\d+)\s*units?/i,
    /(\d+)\s*pcs?/i,
    /(\d+)\s*pieces?/i
  ];

  for (const pattern of quantityPatterns) {
    const match = request.match(pattern);
    if (match) {
      result.quantity = parseInt(match[1]);
      request = request.replace(match[0], '').trim();
      break;
    }
  }

  // Extract dimensions (look for numbers followed by mm)
  const dimensionPatterns = [
    /(\d+(?:\.\d+)?)\s*mm/gi,
    /(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)/gi,
    /(\d+(?:\.\d+)?)mm/gi
  ];

  const foundDimensions = [];
  let dimensionMatch;
  
  // Reset regex lastIndex for global patterns
  dimensionPatterns.forEach(pattern => pattern.lastIndex = 0);
  
  while ((dimensionMatch = dimensionPatterns[0].exec(request)) !== null) {
    foundDimensions.push(parseFloat(dimensionMatch[1]));
  }

  // Assign dimensions based on common patterns
  if (foundDimensions.length >= 1) {
    result.dimensions.length = foundDimensions[0];
  }
  if (foundDimensions.length >= 2) {
    result.dimensions.width = foundDimensions[1];
  }
  if (foundDimensions.length >= 3) {
    result.dimensions.height = foundDimensions[2];
  }

  // Remove dimension text to clean up for product family extraction
  const cleanRequest = request.replace(/\d+(?:\.\d+)?\s*mm/gi, '').replace(/x\s*\d+/gi, '').trim();
  
  // Extract product family (everything before "add" or the whole string if no "add")
  let productFamily = cleanRequest;
  if (cleanRequest.toLowerCase().startsWith('add ')) {
    productFamily = cleanRequest.substring(4).trim();
  }
  
  result.productFamily = productFamily;
  
  return result;
}

// Find exact product match
function findExactProduct(productFamily, dimensions) {
  const filters = { family: productFamily };
  
  if (dimensions.length) filters.length = dimensions.length;
  if (dimensions.width) filters.width = dimensions.width;
  if (dimensions.height) filters.height = dimensions.height;
  if (dimensions.od) filters.od = dimensions.od;

  const results = searchProducts(filters);
  
  // For exact matching, we want products that have the exact dimensions specified
  const exactMatches = results.filter(product => {
    let isExact = true;
    
    if (dimensions.length) {
      const productLength = parseFloat(product.Length_mm);
      isExact = isExact && !isNaN(productLength) && productLength === dimensions.length;
    }
    
    if (dimensions.width) {
      const productWidth = parseFloat(product.Width_mm);
      isExact = isExact && !isNaN(productWidth) && productWidth === dimensions.width;
    }
    
    if (dimensions.height) {
      const productHeight = parseFloat(product.Height_mm);
      isExact = isExact && !isNaN(productHeight) && productHeight === dimensions.height;
    }
    
    if (dimensions.od) {
      const productOD = parseFloat(product.OD_mm);
      isExact = isExact && !isNaN(productOD) && productOD === dimensions.od;
    }
    
    return isExact;
  });

  return exactMatches.length > 0 ? exactMatches : results;
}

// Add item to proposal
function addToProposal(item, quantity, proposalFile = 'current_proposal.json') {
  const filePath = path.join(path.dirname(__dirname), proposalFile);
  
  let proposal = { items: [], total: 0, currency: 'AED' };
  
  // Load existing proposal if it exists
  if (fs.existsSync(filePath)) {
    try {
      const data = fs.readFileSync(filePath, 'utf8');
      proposal = JSON.parse(data);
    } catch (error) {
      console.log('Creating new proposal...');
    }
  }

  // Check if item already exists in proposal
  const existingItemIndex = proposal.items.findIndex(i => i.item_id === item.item_id);
  
  if (existingItemIndex >= 0) {
    // Update existing item quantity
    proposal.items[existingItemIndex].quantity += quantity;
    console.log(`Updated existing item: ${item.Code} (Total quantity: ${proposal.items[existingItemIndex].quantity})`);
  } else {
    // Add new item
    const proposalItem = {
      item_id: item.item_id,
      Code: item.Code,
      Product_Family: item.Product_Family,
      Variant: item.Variant,
      Price_AED: parseFloat(item.Price_AED) || 0,
      quantity: quantity,
      line_total: (parseFloat(item.Price_AED) || 0) * quantity
    };
    
    proposal.items.push(proposalItem);
    console.log(`Added new item: ${item.Code} - ${item.Variant} (Quantity: ${quantity})`);
  }

  // Recalculate total
  proposal.total = proposal.items.reduce((sum, item) => sum + item.line_total, 0);
  
  // Save proposal
  fs.writeFileSync(filePath, JSON.stringify(proposal, null, 2));
  
  return proposal;
}

// Main function to process product requests
function processProductRequest(request) {
  console.log(`Processing request: "${request}"`);
  console.log('=====================================');
  
  // Parse the request
  const parsed = parseProductRequest(request);
  console.log('Parsed request:');
  console.log(`  Product Family: "${parsed.productFamily}"`);
  console.log(`  Dimensions: ${JSON.stringify(parsed.dimensions)}`);
  console.log(`  Quantity: ${parsed.quantity}`);
  console.log();

  // Find matching products
  const matches = findExactProduct(parsed.productFamily, parsed.dimensions);
  
  if (matches.length === 0) {
    console.log('❌ No matching products found');
    return null;
  } else if (matches.length === 1) {
    // Single match - add to proposal
    const product = matches[0];
    console.log('✅ Found exact match:');
    console.log(`   ${product.Code}: ${product.Product_Family} - ${product.Variant}`);
    console.log(`   Price: ${product.Price_AED} AED`);
    console.log(`   Dimensions: L=${product.Length_mm} W=${product.Width_mm} H=${product.Height_mm} OD=${product.OD_mm}`);
    console.log();
    
    const proposal = addToProposal(product, parsed.quantity);
    console.log(`✅ Added to proposal. Total items: ${proposal.items.length}, Total value: ${proposal.total} AED`);
    
    return { success: true, product, quantity: parsed.quantity, proposal };
  } else {
    // Multiple matches - request disambiguation
    console.log(`⚠️  Found ${matches.length} matching products. Please specify which one:`);
    console.log();
    
    matches.forEach((product, index) => {
      console.log(`${index + 1}. ${product.Code}: ${product.Product_Family} - ${product.Variant}`);
      console.log(`   Price: ${product.Price_AED} AED`);
      console.log(`   Dimensions: L=${product.Length_mm} W=${product.Width_mm} H=${product.Height_mm} OD=${product.OD_mm}`);
      console.log();
    });
    
    return { success: false, matches, needsDisambiguation: true };
  }
}

// Show current proposal
function showProposal(proposalFile = 'current_proposal.json') {
  const filePath = path.join(path.dirname(__dirname), proposalFile);
  
  if (!fs.existsSync(filePath)) {
    console.log('No current proposal found.');
    return null;
  }

  const proposal = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  
  console.log('📋 Current Proposal:');
  console.log('==================');
  
  if (proposal.items.length === 0) {
    console.log('No items in proposal.');
    return proposal;
  }

  proposal.items.forEach((item, index) => {
    console.log(`${index + 1}. ${item.Code}: ${item.Product_Family} - ${item.Variant}`);
    console.log(`   Quantity: ${item.quantity} × ${item.Price_AED} AED = ${item.line_total} AED`);
    console.log();
  });
  
  console.log(`Total: ${proposal.total} AED`);
  return proposal;
}

// CLI interface
if (process.argv.length > 2) {
  const command = process.argv[2];
  
  if (command === 'show') {
    showProposal();
  } else if (command === 'clear') {
    const filePath = path.join(path.dirname(__dirname), 'current_proposal.json');
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log('✅ Proposal cleared.');
    } else {
      console.log('No proposal to clear.');
    }
  } else {
    // Treat the entire command line as a product request
    const request = process.argv.slice(2).join(' ');
    processProductRequest(request);
  }
} else {
  // Test examples
  console.log('=== Product Request Processing Examples ===\n');
  
  const examples = [
    "Add eFlex Double Rack End Barrier 2200mm x 3",
    "ForkGuard Kerb Barrier 1165mm x 2",
    "Step Guard 900mm x 1",
    "Bollard 190mm OD x 1200mm height x 5"
  ];
  
  examples.forEach(example => {
    processProductRequest(example);
    console.log('\n' + '='.repeat(50) + '\n');
  });
  
  showProposal();
}

export { processProductRequest, parseProductRequest, findExactProduct, addToProposal, showProposal };