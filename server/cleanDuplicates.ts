import { db } from './db.js';
import { products } from '../shared/schema.js';
import { eq, like } from 'drizzle-orm';

async function cleanDuplicates() {
  console.log('🧹 Cleaning duplicate variations...');
  
  const heightRestrictors = await db.select().from(products).where(like(products.name, '%iFlex Height Restrictor%'));
  
  for (const product of heightRestrictors) {
    if (product.specifications && typeof product.specifications === 'object') {
      const specs = product.specifications as any;
      if (specs.variations && Array.isArray(specs.variations)) {
        const unique = specs.variations.filter((v: any, i: number, arr: any[]) => 
          arr.findIndex((item: any) => item.measurement === v.measurement) === i
        );
        
        if (unique.length !== specs.variations.length) {
          console.log(`Removing ${specs.variations.length - unique.length} duplicates from ${product.name}`);
          await db.update(products).set({
            specifications: { ...specs, variations: unique }
          }).where(eq(products.id, product.id));
        }
      }
    }
  }
  
  console.log('✅ Cleaned duplicates');
}

cleanDuplicates().catch(console.error);