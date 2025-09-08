import { db } from "../db";
import { resources } from "@shared/schema";
import { eq, isNull } from "drizzle-orm";

// Update resources that don't have thumbnails with a placeholder
async function updateMissingThumbnails() {
  console.log("Updating resources with missing thumbnails...");
  
  // Default placeholder based on resource type
  const placeholderMap: Record<string, string> = {
    "Technical Specifications": "/attached_assets/thumbnails/placeholder-pdf.svg",
    "Installation Guides": "/attached_assets/thumbnails/placeholder-pdf.svg",
    "Certificates": "/attached_assets/thumbnails/placeholder-pdf.svg",
    "Video Guides": "/attached_assets/thumbnails/placeholder-video.svg",
  };
  
  // Get resources without thumbnails
  const resourcesWithoutThumbnails = await db
    .select()
    .from(resources)
    .where(isNull(resources.thumbnailUrl));
  
  console.log(`Found ${resourcesWithoutThumbnails.length} resources without thumbnails`);
  
  let updated = 0;
  for (const resource of resourcesWithoutThumbnails) {
    const placeholder = placeholderMap[resource.resourceType || ""] || "/attached_assets/thumbnails/placeholder-pdf.svg";
    
    await db
      .update(resources)
      .set({ thumbnailUrl: placeholder })
      .where(eq(resources.id, resource.id));
    
    updated++;
    console.log(`  Updated: ${resource.title}`);
  }
  
  console.log(`\nUpdated ${updated} resources with placeholder thumbnails`);
}

updateMissingThumbnails()
  .then(() => {
    console.log("Done!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Error:", error);
    process.exit(1);
  });