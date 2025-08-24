import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { db } from '../server/db.ts';
import { products } from '../shared/schema.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function loadMasterDatabase() {
  console.log('🔄 Loading master database with accurate pricing and joule ratings...');
  
  try {
    // Read the master database CSV
    const csvPath = path.join(__dirname, '../attached_assets/asafe_master_database_normalized_1756063447141.csv');
    const csvContent = fs.readFileSync(csvPath, 'utf-8');
    const lines = csvContent.split('\n').filter(line => line.trim());
    const headers = lines[0].split(',');
    
    console.log('📊 CSV Headers:', headers);
    console.log(`📈 Total rows to process: ${lines.length - 1}`);
    
    // Clear existing products
    console.log('🧹 Clearing existing products...');
    await db.delete(products);
    
    // Process each product row
    const productsToInsert = [];
    
    for (let i = 1; i < lines.length; i++) {
      const row = lines[i];
      if (!row.trim()) continue;
      
      // Parse CSV row carefully handling commas in URLs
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
      values.push(currentValue.trim()); // Add the last value
      
      if (values.length < headers.length) {
        console.log(`⚠️  Skipping incomplete row ${i}: ${row.substring(0, 50)}...`);
        continue;
      }
      
      const [
        code, productFamily, variant, lengthMm, widthMm, heightMm, 
        odMm, odSizeMm, priceAED, imageURL, jouleJ, itemId, slug
      ] = values;
      
      // Skip if essential data is missing
      if (!code || !productFamily || !priceAED || !itemId) {
        console.log(`⚠️  Skipping row with missing essential data: ${code || 'NO_CODE'}`);
        continue;
      }
      
      // Create product name with variant
      const productName = variant ? `${productFamily} ${variant}` : productFamily;
      
      // Parse numeric values
      const price = priceAED && priceAED !== '' ? parseFloat(priceAED) : null;
      const impactRating = jouleJ && jouleJ !== '' ? parseInt(parseFloat(jouleJ)) : null;
      const heightMax = heightMm && heightMm !== '' ? parseInt(parseFloat(heightMm)) : null;
      const lengthValue = lengthMm && lengthMm !== '' ? parseInt(parseFloat(lengthMm)) : null;
      const widthValue = widthMm && widthMm !== '' ? parseInt(parseFloat(widthMm)) : null;
      
      // Determine category from product family
      let category = 'safety-barriers';
      const familyLower = productFamily.toLowerCase();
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
      
      // Create industries array based on product type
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
        id: itemId, // Use the item_id as the primary key
        name: productName,
        category: category,
        subcategory: variant || null,
        description: `${productFamily} designed for maximum safety and durability. ${variant ? `Available in ${variant} configuration.` : ''}`,
        specifications: JSON.stringify({
          code: code,
          productFamily: productFamily,
          variant: variant || null,
          length: lengthValue ? `${lengthValue}mm` : null,
          width: widthValue ? `${widthValue}mm` : null,
          height: heightMax ? `${heightMax}mm` : null
        }),
        impactRating: impactRating,
        heightMin: null,
        heightMax: heightMax,
        price: price ? price.toString() : null,
        currency: 'AED',
        imageUrl: imageURL || null,
        technicalSheetUrl: null,
        applications: JSON.stringify(['Industrial Safety', 'Vehicle Protection', 'Warehouse Safety']),
        industries: JSON.stringify(industries),
        features: JSON.stringify([
          'Memaplex™ polymer construction',
          'High impact resistance',
          'Easy installation',
          'Low maintenance'
        ]),
        isActive: true
      };
      
      productsToInsert.push(productData);
    }
    
    console.log(`📦 Inserting ${productsToInsert.length} products...`);
    
    // Insert products in batches
    const batchSize = 50;
    for (let i = 0; i < productsToInsert.length; i += batchSize) {
      const batch = productsToInsert.slice(i, i + batchSize);
      await db.insert(products).values(batch);
      console.log(`✅ Inserted batch ${Math.floor(i/batchSize) + 1}/${Math.ceil(productsToInsert.length/batchSize)}`);
    }
    
    console.log('🎉 Master database loaded successfully!');
    console.log(`📊 Total products loaded: ${productsToInsert.length}`);
    
    // Verify some key products
    console.log('\n🔍 Verification - Sample products:');
    const sampleProducts = await db.select().from(products).limit(5);
    sampleProducts.forEach(p => {
      console.log(`   ${p.name}: ${p.price} ${p.currency} (${p.impactRating}J)`);
    });
    
  } catch (error) {
    console.error('❌ Error loading master database:', error);
    process.exit(1);
  }
}

loadMasterDatabase().then(() => {
  console.log('✅ Master database loading completed!');
  process.exit(0);
});