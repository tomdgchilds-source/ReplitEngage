import { db } from './db.js';
import { products } from '../shared/schema.js';
import { like, eq } from 'drizzle-orm';

// Product consolidation mapping
const consolidationGroups = [
  {
    baseName: 'FlexiShield Column Guard',
    searchPattern: 'flexishield column guard%FlexiShield Column Guard%',
    category: 'column-protection',
    subcategory: 'column-guards',
    basePrice: 2500,
    description: 'Flexible column protection system designed to absorb impacts and protect structural columns. Available in multiple sizes from 100mm to 600mm to fit various column dimensions.',
    imageUrl: 'https://webcdn.asafe.com/media/3117/flexishieldcolumnguard08.jpg',
    measurementType: 'size',
    measurementUnit: 'mm x mm',
    priceCalculation: 'size-based'
  },
  {
    baseName: 'iFlex Height Restrictor',
    searchPattern: 'iflex height restrictor%iFlex Height Restrictor post%',
    category: 'height-restrictors',
    subcategory: 'vehicle-height',
    basePrice: 2500,
    description: 'Vehicle height restriction system preventing oversized vehicles from entering restricted areas. Adjustable height options from 2000mm to 5000mm for various clearance requirements.',
    imageUrl: 'https://webcdn.asafe.com/media/5679/iflexheightrestrictsitu1156x556_03.jpg',
    measurementType: 'height',
    measurementUnit: 'mm',
    priceCalculation: 'height-based',
    impactRating: 5800
  },
  {
    baseName: 'iFlex Height Restrictor Top Rail',
    searchPattern: 'iflex height restrictor%Top Rail%',
    category: 'height-restrictors',
    subcategory: 'vehicle-height',
    basePrice: 1800,
    description: 'Top rail component for iFlex Height Restrictor system. Available in lengths from 2000mm to 6000mm for complete height restriction solutions.',
    imageUrl: 'https://webcdn.asafe.com/media/5679/iflexheightrestrictsitu1156x556_03.jpg',
    measurementType: 'length',
    measurementUnit: 'mm',
    priceCalculation: 'length-based'
  }
];

async function consolidateProducts() {
  try {
    console.log('🔄 Starting product consolidation...');
    
    for (const group of consolidationGroups) {
      console.log(`\n📦 Processing: ${group.baseName}`);
      
      // Find all products matching this group
      const matchingProducts = await db.select()
        .from(products)
        .where(like(products.name, group.searchPattern));
        
      console.log(`Found ${matchingProducts.length} products to consolidate`);
      
      if (matchingProducts.length > 1) {
        // Extract size/measurement variations and pricing
        const variations = matchingProducts.map(product => {
          const name = product.name;
          let measurement = '';
          let price = parseFloat(product.price || '0');
          
          // Extract measurements based on type
          if (group.measurementType === 'size') {
            const sizeMatch = name.match(/(\d+mm x \d+mm)/);
            measurement = sizeMatch ? sizeMatch[1] : '';
          } else if (group.measurementType === 'height' || group.measurementType === 'length') {
            const heightMatch = name.match(/(\d+)mm/);
            measurement = heightMatch ? `${heightMatch[1]}mm` : '';
          }
          
          return {
            measurement,
            price,
            originalName: name,
            id: product.id
          };
        }).filter(v => v.measurement);
        
        // Create consolidated product
        const consolidatedProduct = {
          name: group.baseName,
          description: group.description,
          price: group.basePrice.toString(),
          currency: 'AED',
          category: group.category,
          subcategory: group.subcategory,
          impactRating: group.impactRating || null,
          imageUrl: group.imageUrl,
          features: null,
          applications: null,
          heightMax: null,
          specifications: {
            measurementType: group.measurementType,
            measurementUnit: group.measurementUnit,
            priceCalculation: group.priceCalculation,
            variations: variations.map(v => ({
              measurement: v.measurement,
              price: v.price
            }))
          }
        };
        
        // Delete old individual products
        for (const variation of variations) {
          await db.delete(products).where(eq(products.id, variation.id));
        }
        
        // Insert consolidated product
        await db.insert(products).values([consolidatedProduct]);
        
        console.log(`✅ Consolidated ${variations.length} products into 1 dynamic product`);
        console.log(`   Measurements: ${variations.map(v => v.measurement).join(', ')}`);
      }
    }
    
    console.log('\n🎉 Product consolidation completed!');
    
    // Show final counts
    const finalCount = await db.execute('SELECT COUNT(*) as count FROM products');
    console.log(`📊 Total products after consolidation: ${finalCount.rows[0].count}`);
    
  } catch (error) {
    console.error('❌ Error consolidating products:', error);
    throw error;
  }
}

consolidateProducts().catch(console.error);