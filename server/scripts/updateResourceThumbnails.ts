import { db } from "../db";
import { resources } from "@shared/schema";
import { eq } from "drizzle-orm";

// Function to extract YouTube video ID from various URL formats
function extractYouTubeVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /^([a-zA-Z0-9_-]{11})$/ // Direct video ID
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }
  return null;
}

// Function to generate YouTube thumbnail URL
function getYouTubeThumbnailUrl(videoId: string): string {
  // Use high quality thumbnail
  return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
}

// Map of specific PDF resources to their custom thumbnail representations
const pdfThumbnails: Record<string, string> = {
  // Traffic Guardrails
  "iflex_single_traffic_guardrail_us.pdf": "/attached_assets/thumbnails/iflex-single-traffic-thumbnail.jpg",
  "iflex_double_traffic_guardrail_us.pdf": "/attached_assets/thumbnails/iflex-double-traffic-thumbnail.jpg",
  "mflex_single_traffic_us.pdf": "/attached_assets/thumbnails/mflex-single-traffic-thumbnail.jpg",
  "mflex_double_traffic_us.pdf": "/attached_assets/thumbnails/mflex-double-traffic-thumbnail.jpg",
  "eflex_single_traffic_guardrail_us.pdf": "/attached_assets/thumbnails/eflex-single-traffic-thumbnail.jpg",
  "atlas_double_traffic_guardrail_us.pdf": "/attached_assets/thumbnails/atlas-double-traffic-thumbnail.jpg",
  
  // Pedestrian Barriers
  "iflex_pedestrian_3_rail_guardrail_us.pdf": "/attached_assets/thumbnails/iflex-pedestrian-3rail-thumbnail.jpg",
  "eflex_pedestrian_3_rail_us.pdf": "/attached_assets/thumbnails/eflex-pedestrian-3rail-thumbnail.jpg",
  "iflex_pedestrian_3_rail_cold_storage_us.pdf": "/attached_assets/thumbnails/iflex-pedestrian-cold-thumbnail.jpg",
  
  // Column Guards
  "iflex_column_guard_us.pdf": "/attached_assets/thumbnails/iflex-column-guard-thumbnail.jpg",
  "eflex_column_guard_us.pdf": "/attached_assets/thumbnails/eflex-column-guard-thumbnail.jpg",
  "flexishield_column_guard_datasheet.pdf": "/attached_assets/thumbnails/flexishield-column-thumbnail.jpg",
  
  // Bollards
  "iflex_bollard_us.pdf": "/attached_assets/thumbnails/iflex-bollard-thumbnail.jpg",
  "eflex_bollard_us.pdf": "/attached_assets/thumbnails/eflex-bollard-thumbnail.jpg",
  "monoplex_bollard_specifications.pdf": "/attached_assets/thumbnails/monoplex-bollard-thumbnail.jpg",
  "iflex_cold_storage_bollard_us.pdf": "/attached_assets/thumbnails/iflex-cold-bollard-thumbnail.jpg",
  
  // Gates
  "iflex_swing_gate_us.pdf": "/attached_assets/thumbnails/iflex-swing-gate-thumbnail.jpg",
  "iflex_sliding_gate_us.pdf": "/attached_assets/thumbnails/iflex-sliding-gate-thumbnail.jpg",
  "dock_gate_us.pdf": "/attached_assets/thumbnails/dock-gate-thumbnail.jpg",
  
  // RackEnd Barriers
  "iflex_rackend_us.pdf": "/attached_assets/thumbnails/iflex-rackend-thumbnail.jpg",
  "eflex_rackend_us.pdf": "/attached_assets/thumbnails/eflex-rackend-thumbnail.jpg",
  "mflex_rackend_us.pdf": "/attached_assets/thumbnails/mflex-rackend-thumbnail.jpg",
  
  // Installation Guides (generic thumbnails by product type)
  "iflex_single_traffic_barrier_v2.pdf": "/attached_assets/thumbnails/installation-traffic-thumbnail.jpg",
  "iflex_double_traffic_barrier_v2.pdf": "/attached_assets/thumbnails/installation-traffic-thumbnail.jpg",
  "iflex_pedestrian_3_rail_barrier_v2.pdf": "/attached_assets/thumbnails/installation-pedestrian-thumbnail.jpg",
  "iflex_column_guard_v2.pdf": "/attached_assets/thumbnails/installation-column-thumbnail.jpg",
  "iflex_bollard_v2.pdf": "/attached_assets/thumbnails/installation-bollard-thumbnail.jpg",
  "iflex_swing_gate_v2.pdf": "/attached_assets/thumbnails/installation-gate-thumbnail.jpg",
  "iflex_rackend_v2.pdf": "/attached_assets/thumbnails/installation-rackend-thumbnail.jpg",
  
  // Special Equipment
  "rackeye_technical_overview_us.pdf": "/attached_assets/thumbnails/rackeye-system-thumbnail.jpg",
  "rackeye_user_manual_us.pdf": "/attached_assets/thumbnails/rackeye-manual-thumbnail.jpg",
  "wall_guard_us.pdf": "/attached_assets/thumbnails/wall-guard-thumbnail.jpg",
  "dock_buffer_us.pdf": "/attached_assets/thumbnails/dock-buffer-thumbnail.jpg",
  "kerb_barrier_us.pdf": "/attached_assets/thumbnails/kerb-barrier-thumbnail.jpg",
  "topple_barrier_us.pdf": "/attached_assets/thumbnails/topple-barrier-thumbnail.jpg",
  "height_restrictor_us.pdf": "/attached_assets/thumbnails/height-restrictor-thumbnail.jpg",
  
  // Certificates and Compliance
  "pas13_2017_compliance_guide.pdf": "/attached_assets/thumbnails/pas13-compliance-thumbnail.jpg",
  "ce_marking_certificate.pdf": "/attached_assets/thumbnails/ce-certificate-thumbnail.jpg",
  "iso_9001_2015_certificate.pdf": "/attached_assets/thumbnails/iso9001-certificate-thumbnail.jpg",
  "iso_14001_2015_certificate.pdf": "/attached_assets/thumbnails/iso14001-certificate-thumbnail.jpg",
  
  // General Documentation
  "asafe_complete_product_catalog_us.pdf": "/attached_assets/thumbnails/product-catalog-thumbnail.jpg",
  "installation_best_practices_manual.pdf": "/attached_assets/thumbnails/best-practices-thumbnail.jpg",
  "cold_storage_solutions_guide.pdf": "/attached_assets/thumbnails/cold-storage-guide-thumbnail.jpg",
  "maintenance_care_guidelines.pdf": "/attached_assets/thumbnails/maintenance-guide-thumbnail.jpg",
  
  // Industry Solutions
  "food_beverage_solutions_guide.pdf": "/attached_assets/thumbnails/industry-food-thumbnail.jpg",
  "pharmaceutical_solutions_guide.pdf": "/attached_assets/thumbnails/industry-pharma-thumbnail.jpg",
  "logistics_distribution_guide.pdf": "/attached_assets/thumbnails/industry-logistics-thumbnail.jpg",
  "manufacturing_solutions_guide.pdf": "/attached_assets/thumbnails/industry-manufacturing-thumbnail.jpg",
  "retail_warehousing_guide.pdf": "/attached_assets/thumbnails/industry-retail-thumbnail.jpg",
  "aviation_solutions_guide.pdf": "/attached_assets/thumbnails/industry-aviation-thumbnail.jpg",
};

// Function to get PDF thumbnail based on filename or generate a category-based one
function getPdfThumbnail(fileUrl: string, title: string, category: string): string {
  // Extract filename from URL
  const filename = fileUrl.split('/').pop() || '';
  
  // Check if we have a specific thumbnail for this PDF
  if (pdfThumbnails[filename]) {
    return pdfThumbnails[filename];
  }
  
  // For attached assets, use a product-specific thumbnail if available
  if (fileUrl.startsWith('/attached_assets/')) {
    const baseName = filename.replace('.pdf', '').toLowerCase();
    
    // Map product names to thumbnail types
    if (baseName.includes('iflex') && baseName.includes('single') && baseName.includes('traffic')) {
      return "/attached_assets/thumbnails/iflex-single-traffic-product.jpg";
    } else if (baseName.includes('iflex') && baseName.includes('double') && baseName.includes('traffic')) {
      return "/attached_assets/thumbnails/iflex-double-traffic-product.jpg";
    } else if (baseName.includes('mflex') && baseName.includes('traffic')) {
      return "/attached_assets/thumbnails/mflex-traffic-product.jpg";
    } else if (baseName.includes('eflex') && baseName.includes('traffic')) {
      return "/attached_assets/thumbnails/eflex-traffic-product.jpg";
    } else if (baseName.includes('atlas')) {
      return "/attached_assets/thumbnails/atlas-barrier-product.jpg";
    } else if (baseName.includes('bollard')) {
      return "/attached_assets/thumbnails/bollard-product.jpg";
    } else if (baseName.includes('column') && baseName.includes('guard')) {
      return "/attached_assets/thumbnails/column-guard-product.jpg";
    } else if (baseName.includes('flexishield')) {
      return "/attached_assets/thumbnails/flexishield-product.jpg";
    } else if (baseName.includes('rackend') || baseName.includes('rackguard')) {
      return "/attached_assets/thumbnails/rackend-product.jpg";
    } else if (baseName.includes('forkguard')) {
      return "/attached_assets/thumbnails/forkguard-product.jpg";
    } else if (baseName.includes('pedestrian')) {
      return "/attached_assets/thumbnails/pedestrian-barrier-product.jpg";
    } else if (baseName.includes('gate') || baseName.includes('swing') || baseName.includes('slide')) {
      return "/attached_assets/thumbnails/gate-product.jpg";
    } else if (baseName.includes('dock')) {
      return "/attached_assets/thumbnails/dock-equipment-product.jpg";
    } else if (baseName.includes('wall')) {
      return "/attached_assets/thumbnails/wall-guard-product.jpg";
    } else if (baseName.includes('kerb')) {
      return "/attached_assets/thumbnails/kerb-barrier-product.jpg";
    } else if (baseName.includes('topple')) {
      return "/attached_assets/thumbnails/topple-barrier-product.jpg";
    } else if (baseName.includes('height')) {
      return "/attached_assets/thumbnails/height-restrictor-product.jpg";
    } else if (baseName.includes('alarm')) {
      return "/attached_assets/thumbnails/alarm-bar-product.jpg";
    } else if (baseName.includes('monoplex')) {
      return "/attached_assets/thumbnails/monoplex-product.jpg";
    } else if (baseName.includes('coach')) {
      return "/attached_assets/thumbnails/coachstop-product.jpg";
    }
  }
  
  // Generate category-based thumbnails as fallback
  const categoryLower = category.toLowerCase();
  if (categoryLower.includes('traffic')) {
    return "/attached_assets/thumbnails/category-traffic-guardrails.jpg";
  } else if (categoryLower.includes('pedestrian')) {
    return "/attached_assets/thumbnails/category-pedestrian-barriers.jpg";
  } else if (categoryLower.includes('column')) {
    return "/attached_assets/thumbnails/category-column-guards.jpg";
  } else if (categoryLower.includes('bollard')) {
    return "/attached_assets/thumbnails/category-bollards.jpg";
  } else if (categoryLower.includes('gate')) {
    return "/attached_assets/thumbnails/category-gates.jpg";
  } else if (categoryLower.includes('rack')) {
    return "/attached_assets/thumbnails/category-rack-protection.jpg";
  } else if (categoryLower.includes('wall')) {
    return "/attached_assets/thumbnails/category-wall-guards.jpg";
  } else if (categoryLower.includes('dock')) {
    return "/attached_assets/thumbnails/category-dock-equipment.jpg";
  } else if (categoryLower.includes('parking') || categoryLower.includes('car park')) {
    return "/attached_assets/thumbnails/category-parking-lot.jpg";
  } else if (categoryLower.includes('height')) {
    return "/attached_assets/thumbnails/category-height-restrictors.jpg";
  } else if (categoryLower.includes('kerb')) {
    return "/attached_assets/thumbnails/category-kerb-barriers.jpg";
  } else if (categoryLower.includes('topple')) {
    return "/attached_assets/thumbnails/category-topple-barriers.jpg";
  } else if (categoryLower.includes('safety') || categoryLower.includes('sign')) {
    return "/attached_assets/thumbnails/category-safety-signs.jpg";
  } else if (categoryLower.includes('rackeye')) {
    return "/attached_assets/thumbnails/category-rackeye.jpg";
  } else {
    // Default thumbnail for general resources
    return "/attached_assets/thumbnails/category-general-resources.jpg";
  }
}

async function updateResourceThumbnails() {
  console.log("Starting resource thumbnail updates...");
  
  let updatedCount = 0;
  let skippedCount = 0;
  
  // Get all resources
  const allResources = await db.select().from(resources);
  
  for (const resource of allResources) {
    let thumbnailUrl: string | null = null;
    
    // Check if it's a YouTube video
    if (resource.fileType === "video" || 
        resource.fileUrl.includes("youtube.com") || 
        resource.fileUrl.includes("youtu.be")) {
      const videoId = extractYouTubeVideoId(resource.fileUrl);
      if (videoId) {
        thumbnailUrl = getYouTubeThumbnailUrl(videoId);
      }
    }
    // Handle PDF files
    else if (resource.fileType === "pdf" || resource.fileUrl.endsWith(".pdf")) {
      thumbnailUrl = getPdfThumbnail(resource.fileUrl, resource.title, resource.category);
    }
    // Handle other file types
    else if (resource.fileUrl.endsWith(".zip")) {
      // For ZIP files (CAD blocks, BIM objects)
      if (resource.title.toLowerCase().includes("cad")) {
        thumbnailUrl = "/attached_assets/thumbnails/cad-blocks-thumbnail.jpg";
      } else if (resource.title.toLowerCase().includes("bim")) {
        thumbnailUrl = "/attached_assets/thumbnails/bim-objects-thumbnail.jpg";
      } else {
        thumbnailUrl = "/attached_assets/thumbnails/download-archive-thumbnail.jpg";
      }
    }
    
    // Update the resource if we have a thumbnail
    if (thumbnailUrl && thumbnailUrl !== resource.thumbnailUrl) {
      await db
        .update(resources)
        .set({ thumbnailUrl })
        .where(eq(resources.id, resource.id));
      updatedCount++;
      console.log(`  Updated: ${resource.title} - ${thumbnailUrl}`);
    } else if (thumbnailUrl === resource.thumbnailUrl) {
      skippedCount++;
    } else {
      console.log(`  No thumbnail for: ${resource.title}`);
    }
  }
  
  console.log("\n=== Thumbnail Update Complete ===");
  console.log(`Total resources updated: ${updatedCount}`);
  console.log(`Total resources skipped (already have thumbnail): ${skippedCount}`);
  console.log(`Total resources processed: ${allResources.length}`);
}

// Run the update
updateResourceThumbnails()
  .then(() => {
    console.log("\nResource thumbnail update completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Error during thumbnail update:", error);
    process.exit(1);
  });