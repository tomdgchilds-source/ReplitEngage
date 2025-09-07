import { db } from "../server/db";
import { products, resources, productResources } from "../shared/schema";
import { eq, and } from "drizzle-orm";

// Mapping of resource keywords to product IDs
const resourceProductMappings = [
  // Pedestrian Protection
  { resourcePattern: "iFlex Pedestrian 3 Rail", productIds: ["iflex-pedestrian-3-rail"] },
  { resourcePattern: "eFlex Pedestrian 3 Rail", productIds: ["eflex-pedestrian-3-rail"] },
  
  // Traffic Guardrails  
  { resourcePattern: "mFlex Single Traffic Ground", productIds: ["mflex-single-traffic-ground"] },
  { resourcePattern: "mFlex Single Traffic Guardrail", productIds: ["mflex-single-traffic"] },
  { resourcePattern: "mFlex Double Traffic", productIds: ["mflex-double-traffic"] },
  { resourcePattern: "iFlex Single Traffic GuardRail", productIds: ["iflex-single-traffic"] },
  { resourcePattern: "iFlex Single Traffic Cold Storage", productIds: ["iflex-single-traffic-cold-storage"] },
  { resourcePattern: "iFlex Double Traffic", productIds: ["iflex-double-traffic"] },
  { resourcePattern: "iFlex Single Parking Lot", productIds: ["iflex-single-parking-lot"] },
  { resourcePattern: "eFlex Single Traffic", productIds: ["eflex-single-traffic"] },
  { resourcePattern: "Atlas Double Traffic", productIds: ["atlas-double-traffic"] },
  
  // Column Guards
  { resourcePattern: "iFlex Column Guard", productIds: ["iflex-column-guard"] },
  { resourcePattern: "FlexiShield Column Guard", productIds: ["flexishield-column-guard"] },
  
  // RackEnd Barriers
  { resourcePattern: "eFlex Single RackEnd", productIds: ["eflex-single-rackend-barrier-2500", "eflex-single-rackend-barrier-3000"] },
  { resourcePattern: "eFlex Double RackEnd", productIds: ["eflex-double-rackend-barrier-2500", "eflex-double-rackend-barrier-3000"] },
  
  // Height Restrictors
  { resourcePattern: "iFlex Height Restrictor", productIds: ["iflex-height-restrictor-3000", "iflex-height-restrictor-4000", "iflex-height-restrictor-5000"] },
  
  // Bollards
  { resourcePattern: "iFlex Bollard", productIds: ["iflex-bollard"] },
  { resourcePattern: "eFlex Bollard", productIds: ["eflex-bollard"] },
  
  // Gates
  { resourcePattern: "Slide Gate 3000", productIds: ["slide-gate-3000"] },
  { resourcePattern: "Slide Gate 4000", productIds: ["slide-gate-4000"] },
  { resourcePattern: "Spring Gate", productIds: ["spring-gate"] },
  
  // Wall Guards
  { resourcePattern: "iFlex Wall Guard", productIds: ["iflex-wall-guard"] },
  
  // Dock Protection
  { resourcePattern: "Dock Gate", productIds: ["dock-gate"] },
  { resourcePattern: "Dock Buffer", productIds: ["dock-buffer"] },
  
  // General resources apply to all products
  { resourcePattern: "A-SAFE Complete Product Catalog", productIds: ["*"] },
  { resourcePattern: "PAS 13:2017 Compliance", productIds: ["*"] },
  { resourcePattern: "Installation Best Practices", productIds: ["*"] },
  { resourcePattern: "Product Maintenance Guide", productIds: ["*"] },
  { resourcePattern: "Warranty Information", productIds: ["*"] }
];

async function linkResourcesToProducts() {
  try {
    console.log("Starting resource-product linking process...");
    
    // Get all products and resources
    const allProducts = await db.select().from(products);
    const allResources = await db.select().from(resources);
    
    console.log(`Found ${allProducts.length} products and ${allResources.length} resources`);
    
    let linkCount = 0;
    
    for (const resource of allResources) {
      // Find matching products for this resource
      const matchingProductIds: string[] = [];
      
      for (const mapping of resourceProductMappings) {
        if (resource.title.includes(mapping.resourcePattern)) {
          if (mapping.productIds[0] === "*") {
            // Link to all products
            matchingProductIds.push(...allProducts.map(p => p.id));
          } else {
            matchingProductIds.push(...mapping.productIds);
          }
        }
      }
      
      // Create links in junction table
      for (const productId of matchingProductIds) {
        const product = allProducts.find(p => p.id === productId);
        if (product) {
          // Check if link already exists
          const existingLink = await db.select()
            .from(productResources)
            .where(
              and(
                eq(productResources.productId, productId),
                eq(productResources.resourceId, resource.id)
              )
            )
            .limit(1);
          
          if (existingLink.length === 0) {
            // Create new link
            await db.insert(productResources)
              .values({
                productId: productId,
                resourceId: resource.id
              });
            
            linkCount++;
            console.log(`✓ Linked resource "${resource.title}" to product "${product.name}"`);
          }
        }
      }
    }
    
    console.log(`\n✅ Resource linking completed successfully!`);
    console.log(`Total links created: ${linkCount}`);
    
    // Verify some linkages
    console.log("\nVerifying some linkages:");
    const sampleProducts = await db.select()
      .from(products)
      .limit(5);
    
    for (const product of sampleProducts) {
      // Count resources for this product
      const productResourceLinks = await db.select()
        .from(productResources)
        .where(eq(productResources.productId, product.id));
      
      const resourceCount = productResourceLinks.length;
      console.log(`- ${product.name}: ${resourceCount} resources linked`);
    }
    
  } catch (error) {
    console.error("Error linking resources to products:", error);
    process.exit(1);
  }
}

// Run the linking process
linkResourcesToProducts().then(() => {
  console.log("Script completed.");
  process.exit(0);
});