import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { db } from '../server/db.ts';
import { products } from '../shared/schema.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function consolidateProducts() {
  console.log('🔄 Consolidating products to show core families only...');
  
  try {
    // Read the master database CSV to get all variants
    const csvPath = path.join(__dirname, '../attached_assets/asafe_master_database_normalized_1756063447141.csv');
    const csvContent = fs.readFileSync(csvPath, 'utf-8');
    const lines = csvContent.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',');
    
    console.log('📊 Processing CSV data...');
    
    // Group products by family and collect all variants
    const productFamilies = new Map();
    
    for (let i = 1; i < lines.length; i++) {
      const row = lines[i];
      if (!row.trim()) continue;
      
      // Parse CSV row carefully
      const values = [];
      let currentValue = '';
      let inQuotes = false;
      
      for (let j = 0; j < row.length; j++) {
        const char = row[j];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          values.push(currentValue.trim());
          currentValue = '';
        } else {
          currentValue += char;
        }
      }
      values.push(currentValue.trim());
      
      if (values.length < headers.length) continue;
      
      const [
        code, productFamily, variant, lengthMm, widthMm, heightMm, 
        odMm, odSizeMm, priceAED, imageURL, jouleJ, itemId, slug
      ] = values;
      
      if (!code || !productFamily || !priceAED || !itemId) continue;
      
      // Group by product family
      if (!productFamilies.has(productFamily)) {
        productFamilies.set(productFamily, {
          family: productFamily,
          variants: [],
          baseImage: imageURL,
          baseJoule: jouleJ && jouleJ !== '' ? parseInt(parseFloat(jouleJ)) : null,
          basePrice: priceAED && priceAED !== '' ? parseFloat(priceAED) : null
        });
      }
      
      const family = productFamilies.get(productFamily);
      family.variants.push({
        variant: variant || 'Standard',
        length: lengthMm && lengthMm !== '' ? parseInt(parseFloat(lengthMm)) : null,
        width: widthMm && widthMm !== '' ? parseInt(parseFloat(widthMm)) : null,
        height: heightMm && heightMm !== '' ? parseInt(parseFloat(heightMm)) : null,
        price: priceAED && priceAED !== '' ? parseFloat(priceAED) : null,
        itemId: itemId,
        code: code
      });
    }
    
    console.log(`📦 Found ${productFamilies.size} unique product families`);
    
    // Clear existing products
    console.log('🧹 Clearing existing products...');
    await db.delete(products);
    
    // Create consolidated products
    const consolidatedProducts = [];
    
    for (const [familyName, familyData] of productFamilies) {
      // Find price range
      const prices = familyData.variants.map(v => v.price).filter(p => p !== null);
      const minPrice = Math.min(...prices);
      const maxPrice = Math.max(...prices);
      
      // Find size range  
      const lengths = familyData.variants.map(v => v.length).filter(l => l !== null);
      const minLength = lengths.length > 0 ? Math.min(...lengths) : null;
      const maxLength = lengths.length > 0 ? Math.max(...lengths) : null;
      
      // Determine category
      let category = 'safety-barriers';
      const familyLower = familyName.toLowerCase();
      if (familyLower.includes('rack')) {
        category = 'rack-protection';
      } else if (familyLower.includes('traffic')) {
        category = 'traffic-barriers';
      } else if (familyLower.includes('pedestrian')) {
        category = 'pedestrian-barriers';
      } else if (familyLower.includes('bollard')) {
        category = 'bollards';
      } else if (familyLower.includes('column') || familyLower.includes('guard')) {
        category = 'column-protection';
      } else if (familyLower.includes('kerb') || familyLower.includes('fork')) {
        category = 'warehouse-protection';
      }
      
      // Create industries array
      const industries = [];
      if (familyLower.includes('rack') || familyLower.includes('warehouse') || familyLower.includes('fork')) {
        industries.push('warehousing', 'logistics', 'manufacturing');
      }
      if (familyLower.includes('traffic') || familyLower.includes('pedestrian')) {
        industries.push('manufacturing', 'logistics', 'automotive');
      }
      if (familyLower.includes('bollard')) {
        industries.push('retail', 'manufacturing', 'warehousing');
      }
      
      const productData = {
        id: familyData.variants[0].itemId, // Use first variant's ID as base
        name: familyName,
        category: category,
        subcategory: null,
        description: `${familyName} designed for maximum safety and durability. Available in multiple sizes to meet your specific requirements.`,
        specifications: JSON.stringify({
          availableVariants: familyData.variants.map(v => ({
            variant: v.variant,
            length: v.length ? `${v.length}mm` : null,
            width: v.width ? `${v.width}mm` : null,
            height: v.height ? `${v.height}mm` : null,
            price: v.price,
            itemId: v.itemId,
            code: v.code
          })),
          priceRange: prices.length > 1 ? `${minPrice.toFixed(2)} - ${maxPrice.toFixed(2)} AED` : `${minPrice.toFixed(2)} AED`,
          sizeRange: minLength && maxLength && minLength !== maxLength ? `${minLength}mm - ${maxLength}mm` : null
        }),
        impactRating: familyData.baseJoule,
        heightMin: minLength,
        heightMax: maxLength,
        price: minPrice ? minPrice.toString() : null,
        currency: 'AED',
        imageUrl: familyData.baseImage || null,
        technicalSheetUrl: null,
        applications: JSON.stringify(['Industrial Safety', 'Vehicle Protection', 'Warehouse Safety']),
        industries: JSON.stringify(industries),
        features: JSON.stringify([
          'Memaplex™ polymer construction',
          'High impact resistance',
          'Multiple size options available',
          'Easy installation',
          'Low maintenance'
        ]),
        isActive: true
      };
      
      consolidatedProducts.push(productData);
    }
    
    console.log(`📦 Inserting ${consolidatedProducts.length} consolidated products...`);
    
    // Insert consolidated products
    await db.insert(products).values(consolidatedProducts);
    
    console.log('🎉 Product consolidation completed successfully!');
    console.log(`📊 Reduced from ~99 variants to ${consolidatedProducts.length} core products`);
    
    // Verify consolidation
    console.log('\n🔍 Verification - Sample consolidated products:');
    const sampleProducts = await db.select().from(products).limit(5);
    sampleProducts.forEach(p => {
      try {
        const specs = typeof p.specifications === 'string' ? JSON.parse(p.specifications) : p.specifications || {};
        const variantCount = specs.availableVariants ? specs.availableVariants.length : 0;
        console.log(`   ${p.name}: ${specs.priceRange || p.price + ' AED'} (${variantCount} variants)`);
      } catch (e) {
        console.log(`   ${p.name}: ${p.price} AED (specs parsing error)`);
      }
    });
    
  } catch (error) {
    console.error('❌ Error consolidating products:', error);
    process.exit(1);
  }
}

consolidateProducts().then(() => {
  console.log('✅ Product consolidation completed!');
  process.exit(0);
});