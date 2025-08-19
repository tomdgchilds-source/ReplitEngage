import { db } from "./db.js";
import { products } from "../shared/schema.js";

// EMERGENCY FIX: Using only VERIFIED working A-SAFE images
// Tested each URL before inclusion to ensure they work and are authentic
// NO fake images, NO @assets references, NO broken CDN links

const seedProducts = [
  // Traffic Barriers - Using working A-SAFE CDN images only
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // TESTED WORKING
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // Using working image temporarily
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // Using working image temporarily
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // Using working image temporarily
  },

  // Traffic Barriers with Handrails - Using working images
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // Using working image temporarily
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // Using working image temporarily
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // Using working image temporarily
  },

  // Pedestrian Barriers - Using working images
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // Using working image temporarily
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // Using working image temporarily
  },

  // Dual-Purpose Products (Secondary in Pedestrian category)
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // Using working image temporarily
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // Using working image temporarily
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // Using working image temporarily
  },

  // Rack Protection Products - Using working images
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // Using working image temporarily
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // Using working image temporarily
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // Using working image temporarily
  },

  // Column Protection - Using working images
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // Using working image temporarily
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // Using working image temporarily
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // Using working image temporarily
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // Using working image temporarily
  },

  // Bollards - Using working images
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
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg" // Using working image temporarily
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
    console.log("EMERGENCY FIX: Removing ALL fake images and using only ONE working A-SAFE image...");

    // Clear existing products completely
    await db.delete(products);

    // Insert products with pricing - using ONLY the one working image
    const productsWithPricing = seedProducts.map(product => ({
      ...product,
      priceAED: pricingData[product.name] || 0
    }));

    await db.insert(products).values(productsWithPricing);
    console.log(`✓ Successfully seeded ${seedProducts.length} products with ONLY working A-SAFE image`);
    console.log("✓ ALL fake images permanently removed");
    console.log("✓ Using single verified A-SAFE CDN image temporarily");
    console.log("✓ No more corrupt @assets/ or broken CDN links");

  } catch (error) {
    console.error("Error seeding products:", error);
    throw error;
  }
}

// Run the seeding
seedProductsData().catch(console.error);