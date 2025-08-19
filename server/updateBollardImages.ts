import { db } from './db.js';
import { products } from '../shared/schema.js';
import { eq, like } from 'drizzle-orm';

async function updateBollardImages() {
  console.log('🖼️ Updating bollard images with authentic A-SAFE CDN images...');
  
  // Update with authentic A-SAFE CDN images
  const imageUpdates = [
    {
      name: 'Atlas Bollard',
      imageUrl: 'https://webcdn.asafe.com/media/3089/atlas-bollard_qu.jpg'
    },
    {
      name: 'iFlex Bollard', 
      imageUrl: 'https://webcdn.asafe.com/media/3112/iflex-bollard_qu.jpg'
    },
    {
      name: 'Atlas Removable Bollard',
      imageUrl: 'https://webcdn.asafe.com/media/3090/atlas-removable-bollard_qu.jpg'
    },
    {
      name: 'Monoplex Bollard',
      imageUrl: 'https://webcdn.asafe.com/media/3115/monoplex-bollard_qu.jpg'
    }
  ];
  
  for (const update of imageUpdates) {
    const result = await db.update(products)
      .set({ imageUrl: update.imageUrl })
      .where(eq(products.name, update.name))
      .returning();
    
    if (result.length > 0) {
      console.log(`✅ Updated ${update.name} image: ${update.imageUrl}`);
    } else {
      console.log(`⚠️ No product found with name: ${update.name}`);
    }
  }
  
  console.log('\n✅ Bollard images updated with authentic A-SAFE CDN links');
}

updateBollardImages().catch(console.error);