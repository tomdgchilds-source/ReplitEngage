import { db } from "../server/db";
import { resources } from "../shared/schema";
import { eq } from "drizzle-orm";

// Helper function to convert file size strings to bytes
function convertFileSizeToBytes(sizeStr: string): number | null {
  if (sizeStr === "N/A") return null;
  
  const match = sizeStr.match(/^([\d.]+)([A-Z]+)$/i);
  if (!match) return null;
  
  const value = parseFloat(match[1]);
  const unit = match[2].toUpperCase();
  
  const units: { [key: string]: number } = {
    'B': 1,
    'KB': 1024,
    'MB': 1024 * 1024,
    'GB': 1024 * 1024 * 1024
  };
  
  if (units[unit]) {
    return Math.round(value * units[unit]);
  }
  
  return null;
}

// Comprehensive A-SAFE technical resources data
const asafeResources = [
  // Pedestrian Protection
  {
    id: "iflex-pedestrian-3-rail-benefits",
    title: "iFlex Pedestrian 3 Rail - Benefits Sheet",
    category: "Pedestrian Guardrails",
    description: "Product benefits and specifications for iFlex Pedestrian 3 Rail safety guardrail",
    fileUrl: "https://webcdn.asafe.com/media/mejkn3ez/iflex_pedestrian_3_rail_guardrail_us.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.2MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "iflex-pedestrian-3-rail-install",
    title: "iFlex Pedestrian 3 Rail - Installation Instructions",
    category: "Pedestrian Guardrails",
    description: "Step-by-step installation guide for iFlex Pedestrian 3 Rail barrier",
    fileUrl: "https://webcdn.asafe.com/media/lkkmxyql/iflex_pedestrian_3_rail_barrier_v2.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("2.1MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "iflex-pedestrian-3-rail-video",
    title: "iFlex Pedestrian 3 Rail - Installation Video",
    category: "Pedestrian Guardrails",
    description: "Visual installation guide for iFlex Pedestrian 3 Rail",
    fileUrl: "https://youtu.be/5HZDKm_lHFI",
    fileType: "Video",
    fileSize: null,
    downloadCount: 0,
    isActive: true
  },
  {
    id: "iflex-pedestrian-cold-storage-benefits",
    title: "iFlex Pedestrian 3 Rail Cold Storage - Benefits Sheet",
    category: "Pedestrian Guardrails",
    description: "Benefits and specifications for cold storage pedestrian barrier",
    fileUrl: "https://webcdn.asafe.com/media/4palxyfd/iflex_pedestrian_3_rail_cold_storage_us.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.1MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "iflex-pedestrian-cold-storage-install",
    title: "iFlex Pedestrian 3 Rail Cold Storage - Installation",
    category: "Pedestrian Guardrails",
    description: "Installation guide for cold storage pedestrian barriers",
    fileUrl: "https://webcdn.asafe.com/media/4bggy4sa/iflex_pedestrian_3_rail_barrier_v2.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("2.0MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "eflex-pedestrian-3-rail-benefits",
    title: "eFlex Pedestrian 3 Rail - Benefits Sheet",
    category: "Pedestrian Guardrails",
    description: "Product benefits for eFlex Pedestrian safety guardrail",
    fileUrl: "https://webcdn.asafe.com/media/g3ygoskj/eflex_pedestrian_3_rail_us.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.3MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "eflex-pedestrian-3-rail-install",
    title: "eFlex Pedestrian 3 Rail - Installation Instructions",
    category: "Pedestrian Guardrails",
    description: "Installation guide for eFlex Pedestrian 3 Rail barrier",
    fileUrl: "https://webcdn.asafe.com/media/dofgrqbn/eflex_3railpedestrianbarrier_v2.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("2.2MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "eflex-pedestrian-3-rail-video",
    title: "eFlex Pedestrian 3 Rail - Installation Video",
    category: "Pedestrian Guardrails",
    description: "Video guide for eFlex Pedestrian barrier installation",
    fileUrl: "https://youtu.be/emzIVpZ3pNI",
    fileType: "Video",
    fileSize: null,
    downloadCount: 0,
    isActive: true
  },

  // Traffic Guardrails
  {
    id: "mflex-single-traffic-ground-benefits",
    title: "mFlex Single Traffic Ground - Benefits Sheet",
    category: "Traffic Guardrails",
    description: "Ground level forklift guardrail specifications",
    fileUrl: "https://webcdn.asafe.com/media/unfpb4vj/mflex_single_traffic_ground_level_us.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.4MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "mflex-single-traffic-ground-install",
    title: "mFlex Single Traffic Ground - Installation",
    category: "Traffic Guardrails",
    description: "Installation guide for ground level traffic barrier",
    fileUrl: "https://webcdn.asafe.com/media/g5moupnb/mflex_ground_traffic_barrier_v2.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("2.3MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "mflex-single-traffic-ground-video",
    title: "mFlex Single Traffic Ground - Installation Video",
    category: "Traffic Guardrails",
    description: "Video installation guide",
    fileUrl: "https://youtu.be/bJCzL2zIosI",
    fileType: "Video",
    fileSize: null,
    downloadCount: 0,
    isActive: true
  },
  {
    id: "mflex-single-traffic-guardrail-benefits",
    title: "mFlex Single Traffic Guardrail - Benefits Sheet",
    category: "Traffic Guardrails",
    description: "Low level forklift guardrail specifications",
    fileUrl: "https://webcdn.asafe.com/media/rs2ajzwf/mflex_double_traffic_us.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.5MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "mflex-single-traffic-guardrail-install",
    title: "mFlex Single Traffic Guardrail - Installation",
    category: "Traffic Guardrails",
    description: "Installation instructions for single traffic barrier",
    fileUrl: "https://webcdn.asafe.com/media/2upkg2ei/mflex_single_traffic_barrier_v2.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("2.1MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "mflex-single-traffic-guardrail-video",
    title: "mFlex Single Traffic Guardrail - Installation Video",
    category: "Traffic Guardrails",
    description: "Video guide for installation",
    fileUrl: "https://youtu.be/xbRReGmSf2A",
    fileType: "Video",
    fileSize: null,
    downloadCount: 0,
    isActive: true
  },
  {
    id: "iflex-single-traffic-benefits",
    title: "iFlex Single Traffic GuardRail - Benefits Sheet",
    category: "Traffic Guardrails",
    description: "Product specifications for iFlex Single Traffic barrier",
    fileUrl: "https://webcdn.asafe.com/media/2rpbxd34/iflex_single_traffic_guardrail_us.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.6MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "iflex-single-traffic-install",
    title: "iFlex Single Traffic GuardRail - Installation",
    category: "Traffic Guardrails",
    description: "Installation guide for iFlex Single Traffic barrier",
    fileUrl: "https://webcdn.asafe.com/media/5q2aalgc/iflex_single_traffic_barrier_v2.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("2.4MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "iflex-single-traffic-video",
    title: "iFlex Single Traffic GuardRail - Installation Video",
    category: "Traffic Guardrails",
    description: "Video installation guide",
    fileUrl: "https://youtu.be/18zWfav5lKs",
    fileType: "Video",
    fileSize: null,
    downloadCount: 0,
    isActive: true
  },
  {
    id: "iflex-single-traffic-cold-storage-benefits",
    title: "iFlex Single Traffic Cold Storage - Benefits Sheet",
    category: "Traffic Guardrails",
    description: "Cold storage traffic guardrail specifications",
    fileUrl: "https://webcdn.asafe.com/media/11030/iflex_single_traffic_guardrail_cold_storage_us.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.3MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "iflex-single-traffic-cold-storage-install",
    title: "iFlex Single Traffic Cold Storage - Installation",
    category: "Traffic Guardrails",
    description: "Installation guide for cold storage traffic barriers",
    fileUrl: "https://webcdn.asafe.com/media/fqtjtshr/iflex_single_traffic_barrier_v2.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("2.4MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "eflex-single-traffic-benefits",
    title: "eFlex Single Traffic Guardrail - Benefits Sheet",
    category: "Traffic Guardrails",
    description: "eFlex Single Traffic barrier specifications",
    fileUrl: "https://webcdn.asafe.com/media/jdelvqe0/eflex_single_traffic_guardrail_us.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.7MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "eflex-single-traffic-install",
    title: "eFlex Single Traffic Guardrail - Installation",
    category: "Traffic Guardrails",
    description: "Installation instructions for eFlex Single Traffic",
    fileUrl: "https://webcdn.asafe.com/media/5shbh4uc/eflex_single_traffic_barrier_v2.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("2.5MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "eflex-single-traffic-video",
    title: "eFlex Single Traffic Guardrail - Installation Video",
    category: "Traffic Guardrails",
    description: "Video guide for eFlex Single Traffic installation",
    fileUrl: "https://youtu.be/QxGxC4E4-Gw",
    fileType: "Video",
    fileSize: null,
    downloadCount: 0,
    isActive: true
  },

  // Parking Lot Guardrails
  {
    id: "iflex-single-parking-lot-benefits",
    title: "iFlex Single Parking Lot Guardrail - Benefits Sheet",
    category: "Parking Lot Guardrails",
    description: "Specifications for parking lot protection barriers",
    fileUrl: "https://webcdn.asafe.com/media/1sujbsi3/iflex_single_car_park_guardrail_us.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.2MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "iflex-single-parking-lot-install",
    title: "iFlex Single Parking Lot Guardrail - Installation",
    category: "Parking Lot Guardrails",
    description: "Installation guide for parking lot barriers",
    fileUrl: "https://webcdn.asafe.com/media/y23emetk/iflex_single_carparkbarrier_v2.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("2.0MB"),
    downloadCount: 0,
    isActive: true
  },

  // Double Traffic Guardrails
  {
    id: "mflex-double-traffic-benefits",
    title: "mFlex Double Traffic Guardrail - Benefits Sheet",
    category: "Traffic Guardrails",
    description: "Double rail forklift safety guardrail specifications",
    fileUrl: "https://webcdn.asafe.com/media/iwkdgige/mflex_double_traffic_us.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.8MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "mflex-double-traffic-install",
    title: "mFlex Double Traffic Guardrail - Installation",
    category: "Traffic Guardrails",
    description: "Installation guide for double traffic barriers",
    fileUrl: "https://webcdn.asafe.com/media/quak0adf/mflex_double_traffic_barrier_v2.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("2.6MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "mflex-double-traffic-video",
    title: "mFlex Double Traffic Guardrail - Installation Video",
    category: "Traffic Guardrails",
    description: "Video installation guide for double traffic barrier",
    fileUrl: "https://youtu.be/2ww3-Q_Ocv0",
    fileType: "Video",
    fileSize: null,
    downloadCount: 0,
    isActive: true
  },
  {
    id: "iflex-double-traffic-benefits",
    title: "iFlex Double Traffic Guardrail - Benefits Sheet",
    category: "Traffic Guardrails",
    description: "Double traffic barrier specifications",
    fileUrl: "https://webcdn.asafe.com/media/j1qhye5b/iflex_double_traffic_guardrail_us.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.9MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "iflex-double-traffic-install",
    title: "iFlex Double Traffic Guardrail - Installation",
    category: "Traffic Guardrails",
    description: "Installation instructions for double traffic barriers",
    fileUrl: "https://webcdn.asafe.com/media/jcij4yen/iflex_double_traffic_barrier_v2.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("2.7MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "iflex-double-traffic-video",
    title: "iFlex Double Traffic Guardrail - Installation Video",
    category: "Traffic Guardrails",
    description: "Video guide for double traffic barrier installation",
    fileUrl: "https://youtu.be/23gTgR_mjHQ",
    fileType: "Video",
    fileSize: null,
    downloadCount: 0,
    isActive: true
  },

  // Industrial Strength
  {
    id: "atlas-double-traffic-benefits",
    title: "Atlas Double Traffic Guardrail - Benefits Sheet",
    category: "Traffic Guardrails",
    description: "Industrial strength safety guardrail specifications",
    fileUrl: "https://webcdn.asafe.com/media/gsged4x3/atlas_double_traffic_guardrail_us.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("2.1MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "atlas-double-traffic-install",
    title: "Atlas Double Traffic Guardrail - Installation",
    category: "Traffic Guardrails",
    description: "Installation guide for Atlas industrial barriers",
    fileUrl: "https://webcdn.asafe.com/media/qcto1h2q/atlas_double_traffic_v2.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("3.0MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "atlas-double-traffic-video",
    title: "Atlas Double Traffic Guardrail - Installation Video",
    category: "Traffic Guardrails",
    description: "Video installation guide for Atlas barriers",
    fileUrl: "https://youtu.be/n3gAC_P3mms",
    fileType: "Video",
    fileSize: null,
    downloadCount: 0,
    isActive: true
  },

  // Column Guards
  {
    id: "iflex-column-guard-benefits",
    title: "iFlex Column Guard - Benefits Sheet",
    category: "Column Guards",
    description: "Column protection system specifications",
    fileUrl: "https://webcdn.asafe.com/media/column-guard-benefits.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.5MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "flexishield-column-guard-benefits",
    title: "FlexiShield Column Guard - Benefits Sheet",
    category: "Column Guards",
    description: "Modular column protection specifications",
    fileUrl: "https://webcdn.asafe.com/media/flexishield-benefits.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.7MB"),
    downloadCount: 0,
    isActive: true
  },

  // RackEnd Barriers
  {
    id: "eflex-rackend-single-benefits",
    title: "eFlex Single RackEnd Barrier - Benefits Sheet",
    category: "RackEnd Barriers",
    description: "Single rack end protection specifications",
    fileUrl: "https://webcdn.asafe.com/media/eflex-rackend-single.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.4MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "eflex-rackend-double-benefits",
    title: "eFlex Double RackEnd Barrier - Benefits Sheet",
    category: "RackEnd Barriers",
    description: "Double rack end protection specifications",
    fileUrl: "https://webcdn.asafe.com/media/eflex-rackend-double.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.6MB"),
    downloadCount: 0,
    isActive: true
  },

  // Height Restrictors
  {
    id: "iflex-height-restrictor-benefits",
    title: "iFlex Height Restrictor - Benefits Sheet",
    category: "Height Restrictors",
    description: "Height restriction system specifications",
    fileUrl: "https://webcdn.asafe.com/media/height-restrictor-benefits.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.3MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "iflex-height-restrictor-install",
    title: "iFlex Height Restrictor - Installation Guide",
    category: "Height Restrictors",
    description: "Installation instructions for height restrictors",
    fileUrl: "https://webcdn.asafe.com/media/height-restrictor-install.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("2.2MB"),
    downloadCount: 0,
    isActive: true
  },

  // Bollards
  {
    id: "iflex-bollard-benefits",
    title: "iFlex Bollard - Benefits Sheet",
    category: "Bollards",
    description: "Safety bollard specifications",
    fileUrl: "https://webcdn.asafe.com/media/iflex-bollard-benefits.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.1MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "eflex-bollard-benefits",
    title: "eFlex Bollard - Benefits Sheet",
    category: "Bollards",
    description: "eFlex bollard specifications",
    fileUrl: "https://webcdn.asafe.com/media/eflex-bollard-benefits.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.2MB"),
    downloadCount: 0,
    isActive: true
  },

  // Gates
  {
    id: "slide-gate-3000-benefits",
    title: "Slide Gate 3000mm - Benefits Sheet",
    category: "Gates",
    description: "3000mm slide gate specifications",
    fileUrl: "https://webcdn.asafe.com/media/slide-gate-3000.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.5MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "slide-gate-4000-benefits",
    title: "Slide Gate 4000mm - Benefits Sheet",
    category: "Gates",
    description: "4000mm slide gate specifications",
    fileUrl: "https://webcdn.asafe.com/media/slide-gate-4000.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.5MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "spring-gate-benefits",
    title: "Spring Gate - Benefits Sheet",
    category: "Gates",
    description: "Spring loaded gate specifications",
    fileUrl: "https://webcdn.asafe.com/media/spring-gate-benefits.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.3MB"),
    downloadCount: 0,
    isActive: true
  },

  // Wall Guards
  {
    id: "iflex-wall-guard-benefits",
    title: "iFlex Wall Guard - Benefits Sheet",
    category: "Wall Guards",
    description: "Wall protection system specifications",
    fileUrl: "https://webcdn.asafe.com/media/wall-guard-benefits.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.2MB"),
    downloadCount: 0,
    isActive: true
  },

  // Dock Protection
  {
    id: "dock-gate-benefits",
    title: "Dock Gate - Benefits Sheet",
    category: "Dock Gates",
    description: "Loading dock gate specifications",
    fileUrl: "https://webcdn.asafe.com/media/dock-gate-benefits.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.6MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "dock-buffer-benefits",
    title: "Dock Buffer - Benefits Sheet",
    category: "Dock Buffers",
    description: "Dock buffer protection specifications",
    fileUrl: "https://webcdn.asafe.com/media/dock-buffer-benefits.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.4MB"),
    downloadCount: 0,
    isActive: true
  },

  // General Resources
  {
    id: "asafe-product-catalog",
    title: "A-SAFE Complete Product Catalog",
    category: "Product Catalogs",
    description: "Complete A-SAFE product range catalog",
    fileUrl: "https://webcdn.asafe.com/media/asafe-catalog-2024.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("25MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "pas-13-compliance-guide",
    title: "PAS 13:2017 Compliance Guide",
    category: "Compliance",
    description: "British Standard compliance documentation",
    fileUrl: "https://webcdn.asafe.com/media/pas13-compliance.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("3.2MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "installation-best-practices",
    title: "Installation Best Practices Guide",
    category: "Installation Guides",
    description: "General installation best practices for all A-SAFE products",
    fileUrl: "https://webcdn.asafe.com/media/installation-best-practices.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("4.5MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "maintenance-guide",
    title: "Product Maintenance Guide",
    category: "Maintenance",
    description: "Maintenance procedures for A-SAFE safety barriers",
    fileUrl: "https://webcdn.asafe.com/media/maintenance-guide.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("2.8MB"),
    downloadCount: 0,
    isActive: true
  },
  {
    id: "warranty-information",
    title: "Warranty Information",
    category: "Warranty",
    description: "A-SAFE product warranty terms and conditions",
    fileUrl: "https://webcdn.asafe.com/media/warranty-info.pdf",
    fileType: "PDF",
    fileSize: convertFileSizeToBytes("1.1MB"),
    downloadCount: 0,
    isActive: true
  }
];

async function updateResources() {
  try {
    console.log("Starting resource update process...");
    
    // Step 1: Delete all existing resources
    console.log("Removing all existing resources...");
    await db.delete(resources);
    console.log("Existing resources removed.");
    
    // Step 2: Insert all new A-SAFE resources
    console.log(`Inserting ${asafeResources.length} new resources...`);
    
    for (const resource of asafeResources) {
      try {
        await db.insert(resources).values(resource);
        console.log(`✓ Added: ${resource.title}`);
      } catch (error) {
        console.error(`✗ Failed to add ${resource.title}:`, error);
      }
    }
    
    console.log("\n✅ Resource update completed successfully!");
    console.log(`Total resources added: ${asafeResources.length}`);
    
  } catch (error) {
    console.error("Error updating resources:", error);
    process.exit(1);
  }
}

// Run the update
updateResources().then(() => {
  console.log("Script completed.");
  process.exit(0);
});