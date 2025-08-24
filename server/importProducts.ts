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

function generateFamilyDescription(familyName: string): string {
  const descriptions: Record<string, string> = {
    'Step Guard': 'Heavy-duty step protection designed to absorb impacts from vehicles at loading bays and warehouses. Protects personnel and infrastructure.',
    'Traffic Gate': 'Hydraulic barrier gate system for controlling vehicle access in high-traffic areas. Provides security and safety control.',
    'iFlex RackGuard': 'Rack leg protection system designed to prevent damage from forklifts and other warehouse vehicles. Essential for warehouse safety.',
    'Monoplex Bollard': 'High-impact bollard protection system designed for vehicle impact resistance. Ideal for perimeter and entrance protection.',
    'Truck Stop': 'Vehicle stopping system designed for heavy-duty trucks in loading and unloading areas. Prevents over-travel damage.',
    'Coach Stop': 'Specialized vehicle stopping system for coaches and large passenger vehicles. Ensures safe positioning.',
    'Car Stop': 'Light vehicle stopping system for car parks and loading areas. Provides precise vehicle positioning.',
    'Slider Plate': 'Mounting plate system for flexible barrier installation. Allows for easy relocation and adjustment.',
    'FlexiShield Column Guard': 'Flexible column protection system designed to absorb impacts and protect structural columns. Available in multiple sizes.',
    'FlexiShield Corner Guard': 'Corner protection system preventing damage to building corners and edges. Flexible design absorbs impacts.',
    'ForkGuard Kerb Barrier': 'Low-level barrier protection designed for fork truck impact resistance. Protects walls and equipment.',
    'HD ForkGuard Kerb Barrier': 'Heavy-duty version of kerb barrier with enhanced impact resistance for demanding industrial environments.',
    'eFlex Single Rack End Barrier': 'Single-sided rack end protection for warehouse racking systems. Prevents vehicle damage to rack structures.',
    'eFlex Double Rack End Barrier': 'Double-sided rack end protection providing maximum coverage for warehouse racking systems.',
  };

  return descriptions[familyName] || `Professional-grade safety barrier designed for industrial protection applications. Built to A-SAFE's exacting standards for durability and performance.`;
}

async function importProducts() {
  try {
    console.log('🗑️ Clearing existing products...');
    await db.delete(products);
    
    console.log('📖 Reading product data...');
    const jsonPath = path.join(process.cwd(), '..', 'products_view.json');
    const fileContent = fs.readFileSync(jsonPath, 'utf-8');
    
    // Parse as JSON array
    const cleanContent = fileContent.replace(/:\s*NaN/g, ': null');
    const productDataArray = JSON.parse(cleanContent);
    
    console.log(`📊 Processing ${productDataArray.length} product variants...`);
    
    const productsToInsert = [];
    const productFamilies = new Map(); // Group by Product_Family
    
    for (const productData of productDataArray) {
      try {
        
        // Skip if essential data is missing
        if (!productData.Product_Family || !productData.Price_AED) continue;
        
        // Clean up Product_Family name (remove quote marks and normalize)
        const familyName = productData.Product_Family
          .replace(/^"|"$/g, '') // Remove surrounding quotes
          .replace(/"/g, '') // Remove any internal quotes
          .trim();
        
        if (!familyName) continue;
        
        // Get or create product family
        if (!productFamilies.has(familyName)) {
          // Determine category based on family name
          let category = 'safety-barriers';
          if (familyName.toLowerCase().includes('bollard')) category = 'bollards';
          else if (familyName.toLowerCase().includes('column')) category = 'column-protection';
          else if (familyName.toLowerCase().includes('corner')) category = 'corner-protection';
          else if (familyName.toLowerCase().includes('traffic') || familyName.toLowerCase().includes('gate')) category = 'traffic-barriers';
          else if (familyName.toLowerCase().includes('rack')) category = 'rack-protection';
          else if (familyName.toLowerCase().includes('guard')) category = 'rack-protection';
          else if (familyName.toLowerCase().includes('stop')) category = 'vehicle-stops';
          
          // Check for authentic image
          let imageUrl: string | null = null;
          const authenticImage = authenticImageMapping[familyName] || authenticImageMapping[familyName.toLowerCase()];
          
          if (authenticImage) {
            imageUrl = authenticImage;
          } else if (productData.image_url && productData.image_url.includes('webcdn.asafe.com')) {
            imageUrl = productData.image_url;
          }
          
          const impactRating = parseFloat(productData.joule_j) || null;
          const price = parseFloat(productData.Price_AED) || null;
          
          productFamilies.set(familyName, {
            name: familyName,
            description: generateFamilyDescription(familyName),
            price: price ? price.toString() : null,
            currency: 'AED',
            category: category,
            subcategory: null,
            impactRating: impactRating,
            imageUrl: imageUrl,
            features: null,
            applications: null,
            heightMax: null,
            specifications: null,
            variants: []
          });
        }
        
        // Add variant to family
        const family = productFamilies.get(familyName);
        family.variants.push({
          id: productData.item_id,
          code: productData.Code,
          variant: productData.Variant,
          length: productData.Length_mm,
          width: productData.Width_mm,
          height: productData.Height_mm,
          price: parseFloat(productData.Price_AED) || 0
        });
        
      } catch (itemError) {
        console.warn(`⚠️ Skipping invalid product: ${JSON.stringify(productData).substring(0, 100)}...`);
      }
    }
    
    // Convert families to products for insertion
    for (const family of productFamilies.values()) {
      // Store variants as JSON in specifications
      const specifications = {
        variants: family.variants,
        familyName: family.name
      };
      
      productsToInsert.push({
        name: family.name,
        description: family.description,
        price: family.price,
        currency: family.currency,
        category: family.category,
        subcategory: family.subcategory,
        impactRating: family.impactRating,
        imageUrl: family.imageUrl,
        features: family.features,
        applications: family.applications,
        heightMax: family.heightMax,
        specifications: JSON.stringify(specifications),
      });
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