import { db } from "./db";
import { products } from "@shared/schema";
import { eq } from "drizzle-orm";

async function main() {
  await updateProductCatalog();
  process.exit(0);
}

// Complete A-SAFE product catalog based on https://www.asafe.com/ar-ae/all-products/
const asafeProducts = [
  // Pedestrian Barriers
  {
    name: "iFlex Pedestrian 3 Rail",
    category: "pedestrian-barriers",
    description: "Segregates and protects people. Defines walkways and provides impact protection from workplace vehicles.",
    impactRating: 11600,
    heightMax: 1100,
    imageUrl: "https://webcdn.asafe.com/media/4140/iflex-pedestrian-3-rail-barrier-circular-rails-_qu.jpg",
    applications: ["Pedestrian Protection", "Walkway Definition", "Workplace Safety"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Automotive"],
    features: ["Triple rail design", "Flexible polymer construction", "High visibility yellow", "Impact absorption"]
  },
  {
    name: "iFlex Pedestrian Barrier 3 Rail Cold Storage",
    category: "pedestrian-barriers",
    description: "Designed for sub-zero environments. Segregates people and provides impact protection from workplace vehicles.",
    impactRating: 11600,
    heightMax: 1100,
    imageUrl: "https://webcdn.asafe.com/media/7039/iflex_pedestrian_cold_storage_qutr_1156x556.jpg",
    applications: ["Cold Storage Protection", "Pedestrian Segregation", "Freeze Zone Safety"],
    industries: ["Cold storage", "Food and drink", "Packaging"],
    features: ["Cold storage rated", "Sub-zero performance", "Flexible polymer", "Impact absorption"]
  },
  {
    name: "eFlex Pedestrian 3 Rail",
    category: "pedestrian-barriers",
    description: "Segregates people from hazards. Defines walkways and safe areas and keeps people to specified routes.",
    impactRating: 2000,
    heightMax: 1100,
    imageUrl: "https://webcdn.asafe.com/media/2988/reflex-pedestian-3-rail-barrier-stadium-_qu.jpg",
    applications: ["Pedestrian Protection", "Route Definition", "Hazard Segregation"],
    industries: ["Manufacturing", "Warehousing & Distribution", "Health and hygiene"],
    features: ["Lightweight design", "Easy installation", "High visibility", "Maintenance-free"]
  },

  // Traffic Barriers - Single
  {
    name: "mFlex Single Traffic Ground",
    category: "traffic-barriers",
    description: "Provides near-ground level impact protection against hand operated equipment. Defines pallet loading zones.",
    impactRating: 2700,
    heightMax: 350,
    imageUrl: "https://webcdn.asafe.com/media/2977/mflex-single-traffic-barrier-micro-ground-level_qu.jpg",
    applications: ["Ground Level Protection", "Pallet Loading Zones", "Hand Equipment Safety"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Packaging"],
    features: ["Ground-level protection", "Hand equipment rated", "Compact design", "Zone definition"]
  },
  {
    name: "mFlex Single Traffic Guardrail",
    category: "traffic-barriers",
    description: "Provides low level impact protection against hand operated equipment. Creates a perimeter for storage areas.",
    impactRating: 5400,
    heightMax: 600,
    imageUrl: "https://webcdn.asafe.com/media/2976/mflex-single-traffic-barrier-micro-_qu.jpg",
    applications: ["Low Level Protection", "Storage Perimeter", "Equipment Segregation"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Packaging"],
    features: ["Low-level design", "Hand equipment protection", "Perimeter creation", "Flexible polymer"]
  },
  {
    name: "iFlex Single Traffic GuardRail",
    category: "traffic-barriers",
    description: "High-strength guardrail for segregating heavy vehicles with a low-medium impact height. High-traffic area protection for structures and equipment.",
    impactRating: 30200,
    heightMax: 1200,
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg",
    applications: ["Heavy Vehicle Segregation", "Asset Protection", "High Traffic Areas"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Automotive"],
    features: ["High-strength design", "Heavy vehicle rated", "Low-medium impact height", "Asset protection"]
  },
  {
    name: "iFlex Single Traffic Guardrail Cold Storage",
    category: "traffic-barriers",
    description: "Designed for sub-zero environments. High-strength guardrail for segregating heavy vehicles. Protects assets from impact damage.",
    impactRating: 30200,
    heightMax: 1200,
    imageUrl: "https://webcdn.asafe.com/media/7041/iflex_single_traffic_cold_storage_qutr_1156x556.jpg",
    applications: ["Cold Storage Protection", "Heavy Vehicle Control", "Asset Protection"],
    industries: ["Cold storage", "Food and drink", "Packaging"],
    features: ["Cold storage rated", "Sub-zero performance", "Heavy vehicle protection", "Asset safeguarding"]
  },
  {
    name: "eFlex Single Traffic Guardrail",
    category: "traffic-barriers",
    description: "Mid-strength guardrail for segregating vehicles with a low-medium impact height. Protects structures and equipment from impact damage.",
    impactRating: 20400,
    heightMax: 1200,
    imageUrl: "https://webcdn.asafe.com/media/2990/reflex-single-traffic-barrier_qu.jpg",
    applications: ["Vehicle Segregation", "Structure Protection", "Equipment Safety"],
    industries: ["Manufacturing", "Warehousing & Distribution", "Automotive"],
    features: ["Mid-strength design", "Vehicle segregation", "Structure protection", "Impact damage prevention"]
  },

  // Traffic Barriers - Single Plus (with handrail)
  {
    name: "iFlex Single Traffic Guardrail+",
    category: "traffic-barriers",
    description: "High-strength guardrail with handrail. Segregates heavy vehicles from people and assets. Impact protection in high-traffic areas.",
    impactRating: 30200,
    heightMax: 1500,
    imageUrl: "https://webcdn.asafe.com/media/2969/iflex-single-trafficplus-barrier_qu.jpg",
    applications: ["Heavy Vehicle Control", "Pedestrian Protection", "Asset Segregation"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Automotive"],
    features: ["Integrated handrail", "High-strength design", "Dual protection", "Heavy vehicle rated"]
  },
  {
    name: "iFlex Single Traffic Guardrail+ Cold Storage",
    category: "traffic-barriers",
    description: "Designed for sub-zero environments. High-strength guardrail with handrail. Protects people and assets from heavyweight vehicles.",
    impactRating: 30200,
    heightMax: 1500,
    imageUrl: "https://webcdn.asafe.com/media/7042/iflex_single_traffic_plus_cold_storage_qutr_1156x556.jpg",
    applications: ["Cold Storage Safety", "Heavy Vehicle Control", "Personnel Protection"],
    industries: ["Cold storage", "Food and drink", "Packaging"],
    features: ["Cold storage rated", "Integrated handrail", "Sub-zero performance", "Heavy vehicle protection"]
  },
  {
    name: "eFlex Single Traffic Guardrail+",
    category: "traffic-barriers",
    description: "Mid-strength guardrail with integrated handrail. Segregates vehicles from people and assets. Protects against impact damage.",
    impactRating: 20400,
    heightMax: 1500,
    imageUrl: "https://webcdn.asafe.com/media/2989/reflex-single-traffic-plus-barrier_qu.jpg",
    applications: ["Vehicle Segregation", "Pedestrian Safety", "Asset Protection"],
    industries: ["Manufacturing", "Warehousing & Distribution", "Automotive"],
    features: ["Integrated handrail", "Mid-strength design", "Dual protection", "Impact damage prevention"]
  },

  // Traffic Barriers - Double
  {
    name: "mFlex Double Traffic Guardrail",
    category: "traffic-barriers",
    description: "Protects against impacts from hand operated equipment and powered pallet trucks. Guides vehicles along traffic routes.",
    impactRating: 10800,
    heightMax: 600,
    imageUrl: "https://webcdn.asafe.com/media/2975/mflex-double-traffic-barrier-micro-_qu.jpg",
    applications: ["Equipment Protection", "Traffic Guidance", "Route Definition"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Packaging"],
    features: ["Double rail design", "Hand equipment rated", "Traffic guidance", "Route definition"]
  },
  {
    name: "iFlex Double Traffic Guardrail",
    category: "traffic-barriers",
    description: "Extreme-strength guardrail for segregating heavy vehicles with high impact zones. High-traffic area protection for structures and equipment.",
    impactRating: 41000,
    heightMax: 1200,
    imageUrl: "https://webcdn.asafe.com/media/4751/iflex-double-traffic-barrier_qu.jpg",
    applications: ["Heavy Vehicle Control", "High Impact Protection", "Asset Segregation"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Automotive"],
    features: ["Extreme-strength design", "High impact zones", "Heavy vehicle rated", "Maximum protection"]
  },
  {
    name: "iFlex Double Traffic Guardrail+",
    category: "traffic-barriers",
    description: "Extreme-strength guardrail with handrail. Segregates heavy vehicles with a high impact zone from people and assets. Impact protection in high-traffic areas.",
    impactRating: 41000,
    heightMax: 1500,
    imageUrl: "https://webcdn.asafe.com/media/2957/iflex-double-trafficplus-barrier_qu.jpg",
    applications: ["Maximum Vehicle Control", "Personnel Safety", "Asset Protection"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Automotive"],
    features: ["Extreme-strength design", "Integrated handrail", "Maximum impact protection", "Dual safety features"]
  },

  // Parking Lot Barriers
  {
    name: "iFlex Single Parking Lot Guardrail",
    category: "traffic-barriers",
    description: "Protection for busy parking lots. Protects ramps, walls and walkways against damage by cars, vans and motorbikes.",
    impactRating: 30200,
    heightMax: 1200,
    imageUrl: "https://webcdn.asafe.com/media/4189/iflex_singletraffic_highlevel_carparkgrey_qu.jpg",
    applications: ["Parking Lot Protection", "Ramp Safety", "Walkway Protection"],
    industries: ["Parking Lot", "New build", "Automotive"],
    features: ["Car impact rated", "Van protection", "Ramp safety", "Walkway protection"]
  },

  // Airport/Heavy Duty Barriers
  {
    name: "Atlas Double Traffic Guardrail",
    category: "traffic-barriers",
    description: "Extreme-strength, heavy-duty guardrail purpose-engineered for airports. Withstands repeat impacts from large and heavy airport vehicles.",
    impactRating: 50000,
    heightMax: 1200,
    imageUrl: "https://webcdn.asafe.com/media/2948/atlas-double-traffic-barrier_qu.jpg",
    applications: ["Airport Protection", "Heavy Vehicle Control", "Infrastructure Safety"],
    industries: ["Airports", "Heavy Industry", "Chemical and power"],
    features: ["Airport engineered", "Heavy vehicle rated", "Extreme impact resistance", "Repeat impact capability"]
  },
  {
    name: "Atlas Double Traffic Guardrail+",
    category: "traffic-barriers",
    description: "Extreme-strength, heavy-duty guardrail with handrail. Purpose-engineered for airports, it protects people and assets from large and heavy airport vehicles.",
    impactRating: 50000,
    heightMax: 1500,
    imageUrl: "https://webcdn.asafe.com/media/2947/atlas-double-trafficplus-barrier_qu.jpg",
    applications: ["Airport Safety", "Personnel Protection", "Asset Segregation"],
    industries: ["Airports", "Heavy Industry", "Chemical and power"],
    features: ["Airport engineered", "Integrated handrail", "Extreme impact protection", "Heavy vehicle rated"]
  },

  // Bollards
  {
    name: "RackEnd+ Static Bollard",
    category: "bollards",
    description: "Protects rack ends and vulnerable areas from forklift damage. Flexible polymer construction absorbs and deflects impacts.",
    impactRating: 8000,
    heightMax: 1200,
    imageUrl: "https://webcdn.asafe.com/media/3000/rackend-static-bollard_qu.jpg",
    applications: ["Rack Protection", "End Aisle Safety", "Forklift Control"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Packaging"],
    features: ["Rack end protection", "Flexible polymer", "Impact absorption", "Forklift rated"]
  },

  // Column Protection
  {
    name: "Atlas Column Protector",
    category: "column-protection",
    description: "Heavy-duty column protection for high-impact environments. Protects structural columns from vehicle impacts and collisions.",
    impactRating: 25000,
    heightMax: 1500,
    imageUrl: "https://webcdn.asafe.com/media/2949/atlas-column-protector_qu.jpg",
    applications: ["Column Protection", "Structural Safety", "Building Protection"],
    industries: ["Warehousing & Distribution", "Manufacturing", "New build"],
    features: ["Heavy-duty protection", "High-impact rated", "Structural safeguarding", "Vehicle collision protection"]
  },
  {
    name: "FlexiShield Column Guard",
    category: "column-protection",
    description: "Tight-fit column protection for square and rectangular columns. Protects vital building structures from light impacts and glancing blows.",
    impactRating: 1500,
    heightMax: 1500,
    imageUrl: "https://webcdn.asafe.com/media/2956/flexishield-column-guard-wraparound-_qu.jpg",
    applications: ["Light Impact Protection", "Building Structure Safety", "Column Wrapping"],
    industries: ["Manufacturing", "Warehousing & Distribution", "New build"],
    features: ["Tight-fit design", "Light impact protection", "Square/rectangular columns", "Building structure safety"]
  },
  {
    name: "iFlexRail Column Guard",
    category: "column-protection",
    description: "Mid-strength protection for all column shapes and sizes. Protects columns against vehicle impacts.",
    impactRating: 15000,
    heightMax: 1200,
    imageUrl: "https://webcdn.asafe.com/media/4768/iflexrail-column-guard-pedestrian-_qu.jpg",
    applications: ["Column Protection", "Vehicle Impact Safety", "Structural Defense"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Automotive"],
    features: ["All column shapes", "Mid-strength protection", "Vehicle impact rated", "Structural defense"]
  },
  {
    name: "iFlexRail Column Guard+",
    category: "column-protection",
    description: "High-strength protection for all column shapes and sizes. Protects columns against vehicle impacts in high traffic areas.",
    impactRating: 25000,
    heightMax: 1500,
    imageUrl: "https://webcdn.asafe.com/media/3617/iflexrail-column-guard-traffic-plus-_qu.jpg",
    applications: ["High-Strength Column Protection", "Heavy Traffic Areas", "Structural Safety"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Automotive"],
    features: ["High-strength design", "All column shapes", "High traffic rated", "Enhanced protection"]
  },

  // Wall Guards
  {
    name: "Verge Wall Guard",
    category: "wall-guards",
    description: "Protects walls and building structures from light vehicle impacts and trolley damage. Easy to install wall-mounted protection.",
    impactRating: 4000,
    heightMax: 400,
    imageUrl: "https://webcdn.asafe.com/media/3001/verge-wall-guard_qu.jpg",
    applications: ["Wall Protection", "Building Safety", "Light Impact Defense"],
    industries: ["Manufacturing", "Warehousing & Distribution", "Health and hygiene"],
    features: ["Wall-mounted design", "Light impact protection", "Easy installation", "Building structure safety"]
  },
  {
    name: "FlexiShield Corner Guard",
    category: "wall-guards",
    description: "Protects wall edges and door frames from frequent light bumps and scrapes.",
    impactRating: 1000,
    heightMax: 1500,
    imageUrl: "https://webcdn.asafe.com/media/5353/flexishieldcornerguard_qtr1156x556.jpg",
    applications: ["Corner Protection", "Door Frame Safety", "Light Impact Defense"],
    industries: ["Manufacturing", "Health and hygiene", "Food and drink"],
    features: ["Corner protection", "Door frame safety", "Light bump protection", "Easy installation"]
  }
];

export async function updateProductCatalog() {
  try {
    console.log("Starting product catalog update...");
    
    // First, deactivate all existing products
    await db.update(products).set({ isActive: false });
    console.log("Deactivated existing products");

    // Insert all authentic A-SAFE products
    for (const product of asafeProducts) {
      const [existingProduct] = await db
        .select()
        .from(products)
        .where(eq(products.name, product.name));

      if (existingProduct) {
        // Update existing product
        await db
          .update(products)
          .set({
            ...product,
            isActive: true,
            updatedAt: new Date()
          })
          .where(eq(products.name, product.name));
        console.log(`Updated product: ${product.name}`);
      } else {
        // Create new product
        await db.insert(products).values({
          ...product,
          isActive: true
        });
        console.log(`Created product: ${product.name}`);
      }
    }

    // Create dual-purpose products (traffic + pedestrian categories)
    const dualPurposeProducts = [
      "iFlex Single Traffic Guardrail+",
      "eFlex Single Traffic Guardrail+", 
      "iFlex Double Traffic Guardrail+"
    ];

    for (const productName of dualPurposeProducts) {
      const [originalProduct] = await db
        .select()
        .from(products)
        .where(eq(products.name, productName));

      if (originalProduct) {
        // Create pedestrian version
        await db.insert(products).values({
          ...originalProduct,
          id: undefined, // Let it generate new ID
          category: "pedestrian-barriers",
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        console.log(`Created dual-purpose pedestrian version: ${productName}`);
      }
    }

    console.log(`Product catalog update completed. ${asafeProducts.length} products processed.`);
    return { success: true, count: asafeProducts.length };
  } catch (error) {
    console.error("Error updating product catalog:", error);
    throw error;
  }
}

main().catch(console.error);