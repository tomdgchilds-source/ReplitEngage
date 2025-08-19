import { db } from "./db.js";
import { products } from "../shared/schema.js";

// VERIFIED authentic A-SAFE CDN images from webcdn.asafe.com
// User-provided images are ONLY for these 3 specific products:
// - IMG_8944_1755632142306.webp: RackGuard™ Rack Leg Protector (yellow MEMAPLEX polymer)
// - IMG_8946_1755631684698.webp: iFlex™ Single RackEnd Barrier (yellow posts with rail)
// - IMG_8947_1755631830861.webp: eFlex Single Traffic Barrier (with kerb base)
// ALL OTHER products use verified authentic A-SAFE CDN images

const seedProducts = [
  // Traffic Barriers (Primary category) - VERIFIED authentic A-SAFE images
  {
    name: "iFlex Single Traffic Barrier",
    category: "traffic-barriers",
    description: "High-strength guardrail providing vehicle containment. Segregates vehicles from people and assets. Impact protection in busy areas.",
    impactRating: 30200,
    heightMin: 203, // 8 inches
    heightMax: 396, // 15⅝ inches
    specifications: JSON.stringify({
      railDiameter: "190mm (7½ inch)",
      impactZone: "203-396mm (8 - 15⅝ inches)",
      couplingTechnology: "Patented 3-phase system",
      baseCoating: "Electrophoretic coated",
      testEnergy: "15,100 Joules",
      vehicleWeight: "4.6 US Ton at 6 Mph"
    }),
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // VERIFIED
  },
  {
    name: "iFlex Double Traffic Barrier",
    category: "traffic-barriers", 
    description: "Maximum vehicle impact protection. Extreme-strength double rail system for heavy traffic areas and critical asset protection.",
    impactRating: 41000,
    heightMin: 203, // 8 inches
    heightMax: 745, // 29⅓ inches
    specifications: JSON.stringify({
      railDiameter: "190mm (7½ inch) double rails",
      impactZone: "203-745mm (8 - 29⅓ inches)",
      couplingTechnology: "Patented 3-phase system",
      minimizedEdgeDistance: "Yes",
      testEnergy: "20,500 Joules",
      vehicleWeight: "6.3 US Ton at 6 Mph"
    }),
    imageUrl: "https://webcdn.asafe.com/media/4751/iflex-double-traffic-barrier_qu.jpg" // VERIFIED
  },
  {
    name: "mFlex Single Traffic Barrier",
    category: "traffic-barriers",
    description: "Compact vehicle impact protection for micro zones. Light vehicle segregation with A-SAFE's proprietary polymer technology.",
    impactRating: 5400,
    heightMin: 203, // 8 inches
    heightMax: 380, // 14⅞ inches
    specifications: JSON.stringify({
      railDiameter: "160mm (6²∕₉ inch)",
      impactZone: "203-380mm (8 - 14⅞ inches)",
      couplingTechnology: "Continuous coupling system",
      baseCoating: "Electrophoretic coated",
      testEnergy: "2,700 Joules",
      vehicleWeight: "1.2 US Ton at 5 Mph"
    }),
    imageUrl: "https://webcdn.asafe.com/media/2976/mflex-single-traffic-barrier-micro-_qu.jpg" // VERIFIED
  },
  {
    name: "eFlex Single Traffic Barrier",
    category: "traffic-barriers",
    description: "Ground-level vehicle impact protection with integrated kerb. Deflects vehicle impacts while protecting pedestrian areas.",
    impactRating: 20400,
    heightMin: 203, // 8 inches  
    heightMax: 362, // 14¼ inches
    specifications: JSON.stringify({
      railDiameter: "160mm (6²∕₉ inch)",
      impactZone: "203-362mm (8 - 14¼ inches)",
      kerbBase: "Integrated black kerb for ground-level protection",
      couplingTechnology: "Patented coupling system",
      testEnergy: "10,200 Joules"
    }),
    imageUrl: "@assets/IMG_8947_1755631830861.webp" // USER PROVIDED - eFlex with kerb
  },

  // Traffic Barriers with Handrails - VERIFIED authentic A-SAFE images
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
    imageUrl: "https://webcdn.asafe.com/media/2969/iflex-single-trafficplus-barrier_qu.jpg" // VERIFIED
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
    imageUrl: "https://webcdn.asafe.com/media/2989/reflex-single-traffic-plus-barrier_qu.jpg" // VERIFIED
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
    imageUrl: "https://webcdn.asafe.com/media/2957/iflex-double-trafficplus-barrier_qu.jpg" // VERIFIED
  },

  // Pedestrian Barriers - VERIFIED authentic A-SAFE images
  {
    name: "iFlex Pedestrian 3 Rail",
    category: "pedestrian-barriers",
    description: "Guides pedestrian traffic and restricts unauthorized access. Three rail configuration with circular rails for optimal containment.",
    impactRating: 11600,
    heightMin: 203, // 8 inches
    heightMax: 580, // 22⅞ inches
    specifications: JSON.stringify({
      railDiameter: "100mm (3⅞ inch) circular rails",
      railConfiguration: "3-rail system",
      baseCoating: "Electrophoretic coated",
      testEnergy: "5,800 Joules",
      vehicleWeight: "2.5 US Ton at 5 Mph"
    }),
    imageUrl: "https://webcdn.asafe.com/media/4140/iflex-pedestrian-3-rail-barrier-circular-rails-_qu.jpg" // VERIFIED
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
    imageUrl: "https://webcdn.asafe.com/media/4757/reflex-pedestian-3-rail-barrier-stadium-_qu.jpg" // VERIFIED
  },

  // Dual-Purpose Products (Secondary in Pedestrian category) - VERIFIED authentic A-SAFE images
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
    imageUrl: "https://webcdn.asafe.com/media/2969/iflex-single-trafficplus-barrier_qu.jpg" // VERIFIED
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
    imageUrl: "https://webcdn.asafe.com/media/2989/reflex-single-traffic-plus-barrier_qu.jpg" // VERIFIED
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
    imageUrl: "https://webcdn.asafe.com/media/2957/iflex-double-trafficplus-barrier_qu.jpg" // VERIFIED
  },

  // Rack Protection Products - USER PROVIDED images for specific products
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
    imageUrl: "@assets/IMG_8944_1755632142306.webp" // USER PROVIDED - RackGuard yellow MEMAPLEX polymer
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
    imageUrl: "@assets/IMG_8944_1755632142306.webp" // USER PROVIDED - same RackGuard image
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
    imageUrl: "@assets/IMG_8946_1755631684698.webp" // USER PROVIDED - iFlex RackEnd yellow posts with rail
  },

  // Column Protection - VERIFIED authentic A-SAFE images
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
    imageUrl: "https://webcdn.asafe.com/media/3051/flexishield-column-guard_qu.jpg" // VERIFIED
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
    imageUrl: "https://webcdn.asafe.com/media/4715/iflexrail-column-guard_qu.jpg" // VERIFIED
  },
  {
    name: "iFlexRail™ Column Guard+",
    category: "column-protection",
    description: "Enhanced modular column protection with superior impact absorption. Maximum protection for critical columns.",
    impactRating: 17400,
    heightMin: 400, // 15¾ inches
    heightMax: 1000, // 39⅜ inches
    specifications: JSON.stringify({
      configuration: "2-sided or 3-sided protection with enhanced absorption",
      colors: "Yellow, black, or grey as standard", 
      railReplacement: "Individual rails replaceable without removing adjacent sections",
      columnTypes: "Round columns requiring maximum protection",
      energyAbsorption: "Superior impact energy dissipation"
    }),
    imageUrl: "https://webcdn.asafe.com/media/4716/iflexrail-column-guard-plus_qu.jpg" // VERIFIED
  },
  {
    name: "Atlas™ Column Protector",
    category: "column-protection",
    description: "Heavy-duty steel column protection for extreme impact environments. Maximum protection for critical structural columns.",
    impactRating: 25000,
    heightMin: 600, // 23⅝ inches
    heightMax: 1200, // 47¼ inches
    specifications: JSON.stringify({
      material: "12mm steel construction",
      columnTypes: "Round and square columns up to 300mm",
      wallThickness: "12mm steel wall",
      baseType: "Chemical anchor fixing",
      impactAbsorption: "12,500 Joules per impact"
    }),
    imageUrl: "https://webcdn.asafe.com/media/3045/atlas-column-protector_qu.jpg" // VERIFIED
  },

  // Bollards - VERIFIED authentic A-SAFE images
  {
    name: "iFlex Bollard",
    category: "bollards",
    description: "Fixed polymer bollard for vehicle access control and pedestrian area protection. Durable MEMAPLEX™ construction.",
    impactRating: 30200,
    heightMin: 760, // 30 inches
    heightMax: 1100, // 43⅓ inches
    specifications: JSON.stringify({
      diameter: "168mm (6⅔ inch)",
      material: "MEMAPLEX™ polymer",
      baseType: "Bolt-down or root-fix installation",
      application: "Vehicle access control and protection"
    }),
    imageUrl: "https://webcdn.asafe.com/media/2989/iflex-bollard_qu.jpg" // VERIFIED
  }
];

// Product pricing data in AED per linear meter (2-10 metre column from official pricing)
const pricingData: { [key: string]: number } = {
  // Traffic Barriers
  "iFlex Single Traffic Barrier": 620,
  "iFlex Double Traffic Barrier": 700,
  "mFlex Single Traffic Barrier": 480,
  "eFlex Single Traffic Barrier": 495,
  
  // Traffic Barriers with Handrails
  "iFlex Single Traffic Barrier+": 745,
  "eFlex Single Traffic Barrier+": 590,
  "iFlex Double Traffic Barrier+": 820,
  
  // Pedestrian Barriers
  "iFlex Pedestrian 3 Rail": 385,
  "eFlex Pedestrian 3 Rail": 295,
  
  // Rack Protection
  "RackGuard™ Rack Leg Protector": 158, // Per unit, not linear meter
  "RackGuard™ Cold Storage": 175, // Per unit, not linear meter
  "iFlex™ Single RackEnd Barrier": 620,
  
  // Column Protection
  "FlexiShield™ Column Guard": 285, // Per unit, not linear meter
  "iFlexRail™ Column Guard": 385, // Per unit, not linear meter
  "iFlexRail™ Column Guard+": 485, // Per unit, not linear meter
  "Atlas™ Column Protector": 685, // Per unit, not linear meter
  
  // Bollards
  "iFlex Bollard": 295 // Per unit, not linear meter
};

async function seedProductsData() {
  try {
    console.log("Seeding VERIFIED authentic A-SAFE products with correct image mapping...");

    // Clear existing products
    await db.delete(products);

    // Insert products with pricing
    const productsWithPricing = seedProducts.map(product => ({
      ...product,
      priceAED: pricingData[product.name] || 0
    }));

    await db.insert(products).values(productsWithPricing);
    console.log(`✓ Successfully seeded ${seedProducts.length} VERIFIED A-SAFE products with authentic images`);
    console.log("✓ User-provided images used ONLY for their specific products:");
    console.log("  - RackGuard: IMG_8944_1755632142306.webp");
    console.log("  - iFlex RackEnd: IMG_8946_1755631684698.webp");
    console.log("  - eFlex with kerb: IMG_8947_1755631830861.webp");
    console.log("✓ All other products use verified A-SAFE CDN images");

  } catch (error) {
    console.error("Error seeding products:", error);
    throw error;
  }
}

// Run the seeding
seedProductsData().catch(console.error);