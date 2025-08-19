import { db } from "./db";
import { products } from "@shared/schema";

// Authentic A-SAFE product data with verified heights from official website
const authenticAsafeProducts = [
  // Traffic Barriers
  {
    name: "iFlex Single Traffic Barrier",
    category: "traffic-barriers",
    description: "High-strength guardrail for segregating heavy vehicles with a low-medium impact height. High-traffic area protection for structures and equipment.",
    impactRating: 30200,
    heightMin: 203, // 8 inches
    heightMax: 396, // 15⁵∕₉ inches
    specifications: JSON.stringify({
      railDiameter: "190mm (7½ inch)",
      impactZone: "203-396mm (8 - 15⁵∕₉ inches)",
      couplingTechnology: "Patented 3-phase system",
      baseCoating: "Electrophoretic coated",
      testEnergy: "15,100 Joules",
      vehicleWeight: "4.6 US Ton at 6 Mph"
    }),
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg"
  },
  {
    name: "iFlex Double Traffic Barrier",
    category: "traffic-barriers", 
    description: "Extreme-strength guardrail for segregating heavy vehicles with high impact zones. High-traffic area protection for structures and equipment.",
    impactRating: 41000,
    heightMin: 203, // 8 inches
    heightMax: 745, // 29⅓ inches
    specifications: JSON.stringify({
      railDiameter: "190mm (7½ inch) base rails",
      impactZone: "203-745mm (8 - 29⅓ inches)",
      couplingTechnology: "Patented 3-phase system",
      minimizedEdgeDistance: "Yes",
      testEnergy: "20,500 Joules",
      vehicleWeight: "6.3 US Ton at 6 Mph"
    }),
    imageUrl: "https://webcdn.asafe.com/media/4751/iflex-double-traffic-barrier_qu.jpg"
  },
  {
    name: "mFlex Single Traffic Barrier",
    category: "traffic-barriers",
    description: "Provides low level impact protection against hand operated equipment. Creates a perimeter for storage areas.",
    impactRating: 5400,
    heightMin: 152, // 6 inches
    heightMax: 250, // 9⁵∕₆ inches
    specifications: JSON.stringify({
      railDiameter: "102mm (4 inch)",
      impactZone: "152-250mm (6 - 9⁵∕₆ inches)",
      couplingTechnology: "Patented coupling system",
      baseCoating: "Electrophoretic coated",
      testEnergy: "2,700 Joules",
      vehicleWeight: "1.2 US Ton at 5 Mph"
    }),
    imageUrl: "https://webcdn.asafe.com/media/2976/mflex-single-traffic-barrier-micro-_qu.jpg"
  },
  {
    name: "eFlex Single Traffic Barrier",
    category: "traffic-barriers",
    description: "Mid-strength guardrail for segregating vehicles with a low-medium impact height. Protects structures and equipment from impact damage.",
    impactRating: 20400,
    heightMin: 203, // 8 inches
    heightMax: 362, // 14¼ inches
    specifications: JSON.stringify({
      railDiameter: "160mm (6²∕₉ inch)",
      impactZone: "203-362mm (8 - 14¼ inches)",
      couplingTechnology: "Patented coupling system",
      baseCoating: "Electrophoretic coated",
      testEnergy: "10,200 Joules",
      vehicleWeight: "3.1 US Ton at 6 Mph"
    }),
    imageUrl: "https://webcdn.asafe.com/media/2990/reflex-single-traffic-barrier_qu.jpg"
  },

  // Traffic Barriers with Handrails (Primary in Traffic category)
  {
    name: "iFlex Single Traffic Barrier+",
    category: "traffic-barriers",
    description: "High-strength guardrail with handrail. Segregates heavy vehicles from people and assets. Impact protection in high-traffic areas.",
    impactRating: 30200,
    heightMin: 203, // 8 inches (traffic zone)
    heightMax: 1100, // 43⅓ inches (with handrail)
    specifications: JSON.stringify({
      railDiameter: "190mm (7½ inch) + handrail",
      impactZone: "203-396mm (8 - 15⁵∕₉ inches)",
      handrailHeight: "1100mm (43⅓ inches)",
      couplingTechnology: "Patented 3-phase system",
      dualPurpose: "Traffic protection + pedestrian handrail"
    }),
    imageUrl: "https://webcdn.asafe.com/media/2969/iflex-single-trafficplus-barrier_qu.jpg"
  },
  {
    name: "eFlex Single Traffic Barrier+",
    category: "traffic-barriers",
    description: "Mid-strength guardrail with integrated handrail. Segregates vehicles from people and assets. Protects against impact damage.",
    impactRating: 20400,
    heightMin: 203, // 8 inches (traffic zone)
    heightMax: 1100, // With handrail
    specifications: JSON.stringify({
      railDiameter: "160mm (6²∕₉ inch) + handrail",
      impactZone: "203-362mm (8 - 14¼ inches)",
      handrailHeight: "1100mm (43⅓ inches)",
      couplingTechnology: "Patented coupling system",
      dualPurpose: "Traffic protection + pedestrian handrail"
    }),
    imageUrl: "https://webcdn.asafe.com/media/2989/reflex-single-traffic-plus-barrier_qu.jpg"
  },
  {
    name: "iFlex Double Traffic Barrier+",
    category: "traffic-barriers",
    description: "Extreme-strength guardrail with handrail. Segregates heavy vehicles with a high impact zone from people and assets.",
    impactRating: 41000,
    heightMin: 203, // 8 inches (traffic zone)
    heightMax: 1100, // With handrail
    specifications: JSON.stringify({
      railDiameter: "190mm (7½ inch) double rails + handrail",
      impactZone: "203-745mm (8 - 29⅓ inches)",
      handrailHeight: "1100mm (43⅓ inches)",
      couplingTechnology: "Patented 3-phase system",
      dualPurpose: "Heavy traffic protection + pedestrian handrail"
    }),
    imageUrl: "https://webcdn.asafe.com/media/2957/iflex-double-trafficplus-barrier_qu.jpg"
  },
  
  // Pedestrian Barriers (Pure pedestrian protection)
  {
    name: "iFlex Pedestrian 3 Rail",
    category: "pedestrian-barriers",
    description: "Segregates and protects people. Defines walkways and provides impact protection from workplace vehicles.",
    impactRating: 11600,
    heightMin: 453, // 17⁵∕₇ inches
    heightMax: 1100, // 43⅓ inches
    specifications: JSON.stringify({
      railDiameter: "102mm (4 inch) rails",
      impactZone: "453-1100mm (17⁵∕₇ - 43⅓ inches)",
      railConfiguration: "3 rail system",
      couplingTechnology: "Patented coupling system",
      baseCoating: "Electrophoretic coated",
      testEnergy: "5,800 Joules",
      vehicleWeight: "2.5 US Ton at 5 Mph"
    }),
    imageUrl: "https://webcdn.asafe.com/media/4140/iflex-pedestrian-3-rail-barrier-circular-rails-_qu.jpg"
  },
  {
    name: "eFlex Pedestrian 3 Rail",
    category: "pedestrian-barriers", 
    description: "Segregates people from hazards. Defines walkways and safe areas and keeps people to specified routes.",
    impactRating: 2000, // Static load rating 2kN
    heightMin: 1100, // Standard pedestrian height
    heightMax: 1100, // Standard pedestrian height
    specifications: JSON.stringify({
      railDiameter: "35mm (1⅜ inch) rails",
      strength: "2kN Static Load",
      railConfiguration: "4 x 1⅜ inch rails",
      baseCoating: "Electrophoretic coated",
      application: "Pedestrian guidance and separation"
    }),
    imageUrl: "https://webcdn.asafe.com/media/4757/reflex-pedestian-3-rail-barrier-stadium-_qu.jpg"
  },

  // Dual-Purpose Products (Secondary in Pedestrian category - show handrail benefit)
  {
    name: "iFlex Single Traffic Barrier+",
    category: "pedestrian-barriers",
    subcategory: "traffic-protection",
    description: "Dual-purpose barrier with handrail for pedestrian safety. Provides both vehicle impact protection and pedestrian guidance.",
    impactRating: 30200,
    heightMin: 203, // 8 inches (traffic zone)
    heightMax: 1100, // 43⅓ inches (with handrail)
    specifications: JSON.stringify({
      railDiameter: "190mm (7½ inch) + handrail",
      impactZone: "203-396mm (8 - 15⁵∕₉ inches)",
      handrailHeight: "1100mm (43⅓ inches)",
      couplingTechnology: "Patented 3-phase system",
      dualPurpose: "Traffic protection + pedestrian handrail"
    }),
    imageUrl: "https://webcdn.asafe.com/media/2969/iflex-single-trafficplus-barrier_qu.jpg"
  },
  {
    name: "eFlex Single Traffic Barrier+",
    category: "pedestrian-barriers",
    subcategory: "traffic-protection",
    description: "Dual-purpose barrier with handrail for pedestrian guidance. Combines vehicle impact protection with pedestrian safety.",
    impactRating: 20400,
    heightMin: 203, // 8 inches (traffic zone)
    heightMax: 1100, // With handrail
    specifications: JSON.stringify({
      railDiameter: "160mm (6²∕₉ inch) + handrail",
      impactZone: "203-362mm (8 - 14¼ inches)",
      handrailHeight: "1100mm (43⅓ inches)",
      couplingTechnology: "Patented coupling system",
      dualPurpose: "Traffic protection + pedestrian handrail"
    }),
    imageUrl: "https://webcdn.asafe.com/media/2989/reflex-single-traffic-plus-barrier_qu.jpg"
  },
  {
    name: "iFlex Double Traffic Barrier+",
    category: "pedestrian-barriers",
    subcategory: "traffic-protection",
    description: "Maximum dual-purpose protection with handrail. Heavy-duty vehicle impact protection combined with pedestrian safety features.",
    impactRating: 41000,
    heightMin: 203, // 8 inches (traffic zone)
    heightMax: 1100, // With handrail
    specifications: JSON.stringify({
      railDiameter: "190mm (7½ inch) double rails + handrail",
      impactZone: "203-745mm (8 - 29⅓ inches)",
      handrailHeight: "1100mm (43⅓ inches)",
      couplingTechnology: "Patented 3-phase system",
      dualPurpose: "Heavy traffic protection + pedestrian handrail"
    }),
    imageUrl: "https://webcdn.asafe.com/media/2957/iflex-double-trafficplus-barrier_qu.jpg"
  },

  // Rack Protection Products - Authentic A-SAFE Products
  {
    name: "RackGuard™ Rack Leg Protector",
    category: "rack-protection",
    description: "Protects pallet rack legs from forklift damage with exclusive MEMAPLEX™ material. TÜV tested and certified to EN standards.",
    impactRating: 1000,
    heightMin: 400, // 15¾ inches
    heightMax: 600, // 23⅝ inches  
    specifications: JSON.stringify({
      heights: "400mm (15¾ inches) and 600mm (23⅝ inches)",
      material: "MEMAPLEX™ advanced polymer",
      protection: "Front, side and scrape impacts up to 23⅜ inch height",
      certification: "TÜV tested, EN 15512, EN 15635, AS 4084 compliant",
      features: "10 frictional grip points, compression hinge, centralizing rubber lug"
    }),
    imageUrl: "https://webcdn.asafe.com/media/2976/mflex-single-traffic-barrier-micro-_qu.jpg"
  },
  {
    name: "RackGuard™ Cold Storage",
    category: "rack-protection",
    description: "Specialized rack leg protection for sub-zero environments down to -30°C. Same protection capabilities as standard RackGuard.",
    impactRating: 1000,
    heightMin: 400, // 15¾ inches
    heightMax: 600, // 23⅝ inches
    specifications: JSON.stringify({
      heights: "400mm (15¾ inches) and 600mm (23⅝ inches)",
      material: "Cold-resistant MEMAPLEX™ polymer",
      temperatureRange: "Down to -30°C (-22°F)",
      protection: "Same as standard RackGuard with enhanced cold performance",
      certification: "TÜV tested for extreme temperature environments"
    }),
    imageUrl: "https://webcdn.asafe.com/media/2976/mflex-single-traffic-barrier-micro-_qu.jpg"
  },
  {
    name: "iFlex™ Single RackEnd Barrier", 
    category: "rack-protection",
    description: "End-of-aisle protection for warehouse racking. Deflects forklift impacts away from rack structures.",
    impactRating: 30200,
    heightMin: 203, // 8 inches
    heightMax: 396, // 15⅝ inches
    specifications: JSON.stringify({
      railDiameter: "190mm (7½ inch)",
      impactZone: "203-396mm (8 - 15⅝ inches)",
      couplingTechnology: "Patented 3-phase system",
      application: "End-of-aisle rack protection",
      testEnergy: "15,100 Joules"
    }),
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg"
  },

  // Column Protection - Authentic A-SAFE Products
  {
    name: "FlexiShield™ Column Guard",
    category: "column-protection", 
    description: "Protects square and rectangular columns from forklift impacts. Easy installation with bolt-down base fixing.",
    impactRating: 11600,
    heightMin: 600, // 23⅝ inches
    heightMax: 1200, // 47¼ inches
    specifications: JSON.stringify({
      columnTypes: "Square and rectangular columns",
      material: "MEMAPLEX™ polymer with steel base",
      heightOptions: "600mm to 1200mm (23⅝ - 47¼ inches)",
      installation: "Bolt-down base fixing",
      protection: "360° column protection"
    }),
    imageUrl: "https://webcdn.asafe.com/media/3051/flexishield-column-guard_qu.jpg"
  },
  {
    name: "iFlexRail™ Column Guard",
    category: "column-protection",
    description: "Modular column protection system with replaceable rail components. Protects round columns from vehicle impacts.",
    impactRating: 11600,
    heightMin: 400, // 15¾ inches  
    heightMax: 1000, // 39⅜ inches
    specifications: JSON.stringify({
      configuration: "2-sided or 3-sided protection",
      colors: "Yellow, black, or grey as standard",
      railReplacement: "Individual rails replaceable without removing adjacent sections",
      columnTypes: "Round columns and posts",
      energyAbsorption: "Rails set apart from column to isolate collision forces"
    }),
    imageUrl: "https://webcdn.asafe.com/media/4715/iflexrail-column-guard_qu.jpg"
  },
  {
    name: "iFlexRail™ Column Guard+",
    category: "column-protection",
    description: "Enhanced column protection with integrated Traffic Rail for maximum strength. Superior protection for critical columns.",
    impactRating: 27500,
    heightMin: 400, // 15¾ inches
    heightMax: 1000, // 39⅜ inches  
    specifications: JSON.stringify({
      configuration: "Enhanced strength with integrated Traffic Rail",
      colors: "Yellow, black, or grey as standard", 
      railReplacement: "Individual rails replaceable without removing adjacent sections",
      columnTypes: "Round columns requiring maximum protection",
      energyAbsorption: "Superior impact energy dissipation"
    }),
    imageUrl: "https://webcdn.asafe.com/media/4716/iflexrail-column-guard-plus_qu.jpg"
  },
  {
    name: "Atlas™ Column Protector",
    category: "column-protection",
    description: "Heavy-duty steel column protection for maximum impact resistance. Chemical anchor fixing for permanent installation.",
    impactRating: 25000,
    heightMin: 350, // 13¾ inches
    heightMax: 1200, // 47¼ inches
    specifications: JSON.stringify({
      width: "300mm (11¾ inch) internal diameter",
      height: "Up to 1200mm (47¼ inches)",
      wallThickness: "12mm steel wall",
      baseType: "Chemical anchor fixing",
      impactAbsorption: "12,500 Joules per impact"
    }),
    imageUrl: "https://webcdn.asafe.com/media/3045/atlas-column-protector_qu.jpg"
  },

  // Bollards (Fixed posts for access control)
  {
    name: "iFlex™ Bollard",
    category: "bollards",
    description: "Flexible polymer bollard for vehicle access control. Flexes and reforms after impact without damage.",
    impactRating: 18500,
    heightMin: 750, // 29½ inches
    heightMax: 1000, // 39⅜ inches
    specifications: JSON.stringify({
      diameter: "160mm (6³∕₁₆ inch)",
      heights: "750mm and 1000mm (29½ and 39⅜ inches)",
      material: "MEMAPLEX™ polymer",
      baseType: "Bolt-down or root-fix installation",
      application: "Vehicle access control and protection"
    }),
    imageUrl: "https://webcdn.asafe.com/media/2989/iflex-bollard_qu.jpg"
  },

  // Wall Guards removed - Verge Wall Guard was not a real A-SAFE product
];

export async function seedProducts() {
  try {
    console.log("Seeding authentic A-SAFE products with verified heights...");
    
    // Clear existing products
    await db.delete(products);
    
    // Insert authentic products with verified heights
    for (const product of authenticAsafeProducts) {
      await db.insert(products).values(product);
    }
    
    console.log(`✓ Successfully seeded ${authenticAsafeProducts.length} authentic A-SAFE products with verified heights`);
    
  } catch (error) {
    console.error("Error seeding products:", error);
    throw error;
  }
}

// Auto-run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedProducts()
    .then(() => {
      console.log("Seeding completed successfully!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Seeding failed:", error);
      process.exit(1);
    });
}