import fs from 'fs';
import path from 'path';
import { db } from './db.js';
import { products } from '../shared/schema.js';

interface ProductImportData {
  product_name: string;
  variant?: string;
  impact_joules?: string;
  impact_kN?: string;
  vehicle_test?: string;
  image_url?: string;
  price_basis: string;
  price_aed?: number;
  price_1_2_m?: number;
  price_2_10_m?: number;
  price_10_20_m?: number;
  price_20p_m?: number;
  currency: string;
  cold_storage: boolean;
  source: string;
}

// Map product names to categories and subcategories
const categoryMapping: Record<string, { category: string; subcategory?: string }> = {
  'Atlas Double Traffic Barrier': { category: 'traffic-barriers', subcategory: 'double-barriers' },
  'Atlas Double Traffic Barrier+': { category: 'traffic-barriers', subcategory: 'double-barriers' },
  'eFlex Single Traffic Barrier': { category: 'traffic-barriers', subcategory: 'single-barriers' },
  'eFlex Single Traffic Barrier+': { category: 'traffic-barriers', subcategory: 'single-barriers' },
  'iFlex Double Traffic Barrier': { category: 'traffic-barriers', subcategory: 'double-barriers' },
  'iFlex Double Traffic Barrier+': { category: 'traffic-barriers', subcategory: 'double-barriers' },
  'iFlex Single Traffic Barrier': { category: 'traffic-barriers', subcategory: 'single-barriers' },
  'iFlex Single Traffic Barrier+': { category: 'traffic-barriers', subcategory: 'single-barriers' },
  'flexishield column guard': { category: 'column-protection', subcategory: 'column-guards' },
  'flexishield corner guard': { category: 'corner-protection', subcategory: 'corner-guards' },
  'iflex height restrictor': { category: 'height-restrictors', subcategory: 'vehicle-height' },
  'iFlex Single Pedestrian Barrier': { category: 'pedestrian-barriers', subcategory: 'single-barriers' },
  'iFlex Double Pedestrian Barrier': { category: 'pedestrian-barriers', subcategory: 'double-barriers' },
  'mFlex Single Traffic Barrier': { category: 'traffic-barriers', subcategory: 'single-barriers' },
  'mFlex Double Traffic Barrier': { category: 'traffic-barriers', subcategory: 'double-barriers' },
  'rackguard rack leg protector': { category: 'rack-protection', subcategory: 'rack-guards' },
  'iFlex Single Rackend Barrier': { category: 'rack-protection', subcategory: 'rackend-barriers' },
  'eFlex Single Rackend Barrier': { category: 'rack-protection', subcategory: 'rackend-barriers' },
};

// Authentic user-provided images mapping
const authenticImageMapping: Record<string, string> = {
  'rackguard rack leg protector': '/attached_assets/IMG_8944_1755638196038.webp',
  'eFlex Single Rackend Barrier': '/attached_assets/IMG_8946_1755638224306.webp',
  'iFlex Single Rackend Barrier': '/attached_assets/IMG_8950_1755638490640.webp',
  // New specification sheet images
  'Step Guard': '@assets/Step Guard_1756065446843.jpg',
  'Traffic Gate': '@assets/Traffic Gate_1756065446844.jpg',
  'iFlex RackGuard': '@assets/RackGuard_1756065446842.jpg',
  'Monoplex Bollard': '@assets/Monoplex Bollard 190OD_1756065446842.jpg',
  'Truck Stop': '@assets/Vehicle Stop_1756065446844.jpg',
  'Coach Stop': '@assets/Vehicle Stop_1756065446844.jpg',
  'Car Stop': '@assets/Vehicle Stop_1756065446844.jpg',
  'Slider Plate': '@assets/Slider Base Plate_1756065446843.JPG',
  '"Hydraulic Swing Gate': '@assets/Swing Gate_1756065446844.jpg',
};

function parseImpactJoules(impactStr?: string): number | null {
  if (!impactStr || impactStr === 'NaN') return null;
  // Remove commas and parse
  const cleanStr = impactStr.replace(/,/g, '');
  const parsed = parseInt(cleanStr);
  return isNaN(parsed) ? null : parsed;
}

function getPrice(productData: ProductImportData): number | null {
  // Use 2-10m pricing as the base price (most common range)
  if (productData.price_2_10_m && !isNaN(productData.price_2_10_m)) {
    return Math.round(productData.price_2_10_m);
  }
  if (productData.price_aed && !isNaN(productData.price_aed)) {
    return Math.round(productData.price_aed);
  }
  return null;
}

function generateDescription(productData: ProductImportData): string {
  const baseName = productData.product_name;
  const variant = productData.variant;
  
  // Base descriptions for different product types
  const descriptions: Record<string, string> = {
    'Atlas Double Traffic Barrier': 'Heavy-duty double-sided traffic barrier providing maximum protection for high-impact environments. Features robust polymer construction with exceptional impact resistance.',
    'eFlex Single Traffic Barrier': 'Single-sided flexible traffic barrier designed for vehicle impact protection. Combines durability with cost-effectiveness for various traffic applications.',
    'iFlex Single Traffic Barrier': 'High-performance single traffic barrier with superior impact resistance. Engineered for demanding industrial and commercial environments.',
    'iFlex Double Traffic Barrier': 'Premium double-sided traffic barrier offering maximum protection against vehicle impacts. Built for the most challenging industrial applications.',
    'flexishield column guard': 'Flexible column protection system designed to absorb impacts and protect structural columns. Available in multiple sizes to fit various column dimensions.',
    'flexishield corner guard': 'Corner protection system preventing damage to building corners and edges. Flexible design absorbs impacts while maintaining structural integrity.',
    'iflex height restrictor': 'Vehicle height restriction system preventing oversized vehicles from entering restricted areas. Adjustable height options for various clearance requirements.',
    'rackguard rack leg protector': 'MEMAPLEX™ polymer rack leg protector designed specifically for warehouse racking systems. Provides superior impact absorption and rack protection.',
  };

  let description = descriptions[baseName] || `Professional-grade safety barrier designed for industrial protection applications. Built to A-SAFE's exacting standards for durability and performance.`;
  
  if (variant) {
    description += ` ${variant} variant.`;
  }
  
  return description;
}

async function importProducts() {
  try {
    console.log('🗑️ Clearing existing products...');
    await db.delete(products);
    
    console.log('📖 Reading product data...');
    const jsonlPath = path.join(process.cwd(), '..', 'attached_assets', 'asafe_products_complete_1755642527052.jsonl');
    const fileContent = fs.readFileSync(jsonlPath, 'utf-8');
    const lines = fileContent.trim().split('\n');
    
    console.log(`📊 Processing ${lines.length} products...`);
    
    const productsToInsert = [];
    
    for (const line of lines) {
      try {
        // Handle NaN values in JSON
        const cleanLine = line.replace(/:\s*NaN/g, ': null');
        const productData: ProductImportData = JSON.parse(cleanLine);
        
        // Skip if essential data is missing
        if (!productData.product_name) continue;
        
        const categoryInfo = categoryMapping[productData.product_name] || { category: 'other', subcategory: 'general' };
        const impactRating = parseImpactJoules(productData.impact_joules);
        const price = getPrice(productData);
        
        // Check for authentic user-provided image first, then use authentic CDN image from data
        let imageUrl: string | null = null;
        const authenticImage = authenticImageMapping[productData.product_name.toLowerCase()];
        
        if (authenticImage) {
          // Use user-provided authentic image (highest priority)
          imageUrl = authenticImage;
        } else if (productData.image_url && productData.image_url.includes('webcdn.asafe.com')) {
          // Use authentic A-SAFE CDN image from your data
          imageUrl = productData.image_url;
        } else {
          // No authentic image available
          imageUrl = null;
        }
        
        const productName = productData.variant 
          ? `${productData.product_name} - ${productData.variant}`
          : productData.product_name;
        
        productsToInsert.push({
          name: productName,
          description: generateDescription(productData),
          price: price ? price.toString() : null,
          currency: productData.currency || 'AED',
          category: categoryInfo.category,
          subcategory: categoryInfo.subcategory,
          impactRating: impactRating,
          imageUrl: imageUrl,
          features: null, // Will be populated later with specific features
          applications: null, // Will be populated later with specific applications
          heightMax: null, // Will be populated based on product type
          specifications: productData.vehicle_test ? { vehicleTest: productData.vehicle_test } : null,
        });
        
      } catch (lineError) {
        console.warn(`⚠️ Skipping invalid line: ${line.substring(0, 100)}...`);
      }
    }
    
    console.log(`💾 Inserting ${productsToInsert.length} products...`);
    
    if (productsToInsert.length > 0) {
      await db.insert(products).values(productsToInsert);
    }
    
    console.log('✅ Product import completed successfully!');
    console.log(`📈 Imported ${productsToInsert.length} authentic A-SAFE products`);
    
    // Show summary of authentic images
    const authenticCount = productsToInsert.filter(p => p.imageUrl?.startsWith('/attached_assets')).length;
    console.log(`🖼️ Products with authentic images: ${authenticCount}`);
    console.log(`📦 Products awaiting authentic images: ${productsToInsert.length - authenticCount}`);
    
  } catch (error) {
    console.error('❌ Error importing products:', error);
    throw error;
  }
}

importProducts().catch(console.error);