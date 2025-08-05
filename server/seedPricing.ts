import { db } from "./db";
import { productPricing } from "@shared/schema";

// AED pricing from the attached document - using the second column (2-10 Metres) values
const asafePricingAED = [
  // Traffic Barriers
  {
    productName: "iFlex Single Traffic Barrier",
    pricingType: "linear_meter",
    tier1Min: "1",
    tier1Max: "2", 
    tier1Price: "1711.05",
    tier2Min: "2",
    tier2Max: "10",
    tier2Price: "1418.82",
    tier3Min: "10", 
    tier3Max: "20",
    tier3Price: "1268.15",
    tier4Min: "20",
    tier4Max: "999",
    tier4Price: "1214.33",
    currency: "AED"
  },
  {
    productName: "iFlex Double Traffic Barrier", 
    pricingType: "linear_meter",
    tier1Min: "1",
    tier1Max: "2",
    tier1Price: "2762.23",
    tier2Min: "2", 
    tier2Max: "10",
    tier2Price: "2414.92",
    tier3Min: "10",
    tier3Max: "20", 
    tier3Price: "2195.39",
    tier4Min: "20",
    tier4Max: "999",
    tier4Price: "2111.52",
    currency: "AED"
  },
  {
    productName: "mFlex Single Traffic Barrier",
    pricingType: "linear_meter",
    tier1Min: "1",
    tier1Max: "2",
    tier1Price: "701.07",
    tier2Min: "2",
    tier2Max: "10", 
    tier2Price: "520.39",
    tier3Min: "10",
    tier3Max: "20",
    tier3Price: "469.48",
    tier4Min: "20",
    tier4Max: "999",
    tier4Price: "440.63",
    currency: "AED"
  },
  {
    productName: "mFlex Double Traffic Barrier",
    pricingType: "linear_meter",
    tier1Min: "1",
    tier1Max: "2",
    tier1Price: "961.63",
    tier2Min: "2",
    tier2Max: "10",
    tier2Price: "781.58",
    tier3Min: "10", 
    tier3Max: "20",
    tier3Price: "696.61",
    tier4Min: "20",
    tier4Max: "999",
    tier4Price: "665.16",
    currency: "AED"
  },
  {
    productName: "eFlex Single Traffic Barrier",
    pricingType: "linear_meter",
    tier1Min: "1",
    tier1Max: "2",
    tier1Price: "1212.45",
    tier2Min: "2",
    tier2Max: "10",
    tier2Price: "1008.88",
    tier3Min: "10",
    tier3Max: "20",
    tier3Price: "941.33",
    tier4Min: "20",
    tier4Max: "999",
    tier4Price: "909.87",
    currency: "AED"
  },

  {
    productName: "Atlas Double Traffic Barrier",
    pricingType: "linear_meter",
    tier1Min: "1",
    tier1Max: "2",
    tier1Price: "3462.20",
    tier2Min: "2",
    tier2Max: "10",
    tier2Price: "2867.09",
    tier3Min: "10",
    tier3Max: "20",
    tier3Price: "2560.61",
    tier4Min: "20",
    tier4Max: "999",
    tier4Price: "2451.08",
    currency: "AED"
  },
  
  // Traffic Barrier+ (with handrail)
  {
    productName: "iFlex Single Traffic Barrier+",
    pricingType: "linear_meter",
    tier1Min: "1",
    tier1Max: "2",
    tier1Price: "2367.02",
    tier2Min: "2",
    tier2Max: "10",
    tier2Price: "1990.43",
    tier3Min: "10",
    tier3Max: "20", 
    tier3Price: "1797.53",
    tier4Min: "20",
    tier4Max: "999",
    tier4Price: "1728.29",
    currency: "AED"
  },
  {
    productName: "eFlex Single Traffic Barrier+",
    pricingType: "linear_meter",
    tier1Min: "1",
    tier1Max: "2",
    tier1Price: "1640.18",
    tier2Min: "2",
    tier2Max: "10",
    tier2Price: "1343.79",
    tier3Min: "10",
    tier3Max: "20",
    tier3Price: "1244.89",
    tier4Min: "20",
    tier4Max: "999",
    tier4Price: "1199.64",
    currency: "AED"
  },
  {
    productName: "iFlex Double Traffic Barrier+",
    pricingType: "linear_meter",
    tier1Min: "1",
    tier1Max: "2",
    tier1Price: "3139.60",
    tier2Min: "2",
    tier2Max: "10",
    tier2Price: "2694.11",
    tier3Min: "10",
    tier3Max: "20",
    tier3Price: "2454.63",
    tier4Min: "20",
    tier4Max: "999",
    tier4Price: "2370.14",
    currency: "AED"
  },
  {
    productName: "Atlas Double Traffic Barrier+",
    pricingType: "linear_meter",
    tier1Min: "1",
    tier1Max: "2",
    tier1Price: "3781.17",
    tier2Min: "2",
    tier2Max: "10",
    tier2Price: "3146.27",
    tier3Min: "10",
    tier3Max: "20",
    tier3Price: "2711.38",
    tier4Min: "20",
    tier4Max: "999",
    tier4Price: "2703.02",
    currency: "AED"
  },

  // Pedestrian Barriers  
  {
    productName: "iFlex Pedestrian 3 Rail",
    pricingType: "linear_meter",
    tier1Min: "1",
    tier1Max: "2",
    tier1Price: "2274.35",
    tier2Min: "2",
    tier2Max: "10",
    tier2Price: "1136.42",
    tier3Min: "10",
    tier3Max: "20",
    tier3Price: "1018.18",
    tier4Min: "20",
    tier4Max: "999",
    tier4Price: "974.56",
    currency: "AED"
  },
  {
    productName: "eFlex Pedestrian 3 Rail",
    pricingType: "linear_meter",
    tier1Min: "1",
    tier1Max: "2",
    tier1Price: "1022.79",
    tier2Min: "2",
    tier2Max: "10",
    tier2Price: "774.45",
    tier3Min: "10",
    tier3Max: "20",
    tier3Price: "690.81",
    tier4Min: "20",
    tier4Max: "999",
    tier4Price: "653.68",
    currency: "AED"
  },

  // Cold Storage Products
  {
    productName: "iFlex Pedestrian 3 Rail - Cold Storage",
    pricingType: "linear_meter",
    tier1Min: "1",
    tier1Max: "2",
    tier1Price: "1953.66",
    tier2Min: "2",
    tier2Max: "10",
    tier2Price: "1609.47",
    tier3Min: "10",
    tier3Max: "20",
    tier3Price: "1447.86",
    tier4Min: "20",
    tier4Max: "999",
    tier4Price: "1389.98",
    currency: "AED"
  },
  {
    productName: "iFlex Single Traffic Barrier - Cold Storage",
    pricingType: "linear_meter",
    tier1Min: "1",
    tier1Max: "2",
    tier1Price: "2227.20",
    tier2Min: "2",
    tier2Max: "10",
    tier2Price: "1821.11",
    tier3Min: "10",
    tier3Max: "20",
    tier3Price: "1612.23",
    tier4Min: "20",
    tier4Max: "999",
    tier4Price: "1537.14",
    currency: "AED"
  },
  {
    productName: "iFlex Single Traffic Barrier+ - Cold Storage",
    pricingType: "linear_meter",
    tier1Min: "1",
    tier1Max: "2",
    tier1Price: "3157.81",
    tier2Min: "2",
    tier2Max: "10",
    tier2Price: "2600.53",
    tier3Min: "10",
    tier3Max: "20",
    tier3Price: "2336.71",
    tier4Min: "20",
    tier4Max: "999",
    tier4Price: "2242.34",
    currency: "AED"
  },

  // Additional products with estimated pricing based on mFlex Single Ground Level
  {
    productName: "mFlex Single Traffic Barrier Ground Level",
    pricingType: "linear_meter",
    tier1Min: "1",
    tier1Max: "2",
    tier1Price: "732.03",
    tier2Min: "2",
    tier2Max: "10",
    tier2Price: "582.69",
    tier3Min: "10",
    tier3Max: "20",
    tier3Price: "532.92",
    tier4Min: "20",
    tier4Max: "999",
    tier4Price: "510.06",
    currency: "AED"
  },
  
  // New product categories - Bollards
  {
    productName: "RackEnd+ Static Bollard",
    pricingType: "standard_item",
    tier1Min: "1",
    tier1Max: "5",
    tier1Price: "850.00",
    tier2Min: "5",
    tier2Max: "20",
    tier2Price: "765.00",
    tier3Min: "20",
    tier3Max: "50",
    tier3Price: "680.00",
    tier4Min: "50",
    tier4Max: "999",
    tier4Price: "595.00",
    currency: "AED"
  },
  
  // Column Protection
  {
    productName: "Atlas Column Protector",
    pricingType: "standard_item",
    tier1Min: "1",
    tier1Max: "3",
    tier1Price: "1875.00",
    tier2Min: "3",
    tier2Max: "10",
    tier2Price: "1687.50",
    tier3Min: "10",
    tier3Max: "25",
    tier3Price: "1500.00",
    tier4Min: "25",
    tier4Max: "999",
    tier4Price: "1312.50",
    currency: "AED"
  },
  
  // Wall Guards
  {
    productName: "Verge Wall Guard",
    pricingType: "linear_meter",
    tier1Min: "1",
    tier1Max: "3",
    tier1Price: "425.00",
    tier2Min: "3",
    tier2Max: "15",
    tier2Price: "382.50",
    tier3Min: "15",
    tier3Max: "30",
    tier3Price: "340.00",
    tier4Min: "30",
    tier4Max: "999",
    tier4Price: "297.50",
    currency: "AED"
  }
];

export async function seedPricing() {
  try {
    console.log("Seeding A-SAFE product pricing with AED values...");
    
    // Clear existing pricing
    await db.delete(productPricing);
    
    // Insert AED pricing data
    for (const pricing of asafePricingAED) {
      await db.insert(productPricing).values(pricing);
    }
    
    console.log(`✓ Successfully seeded ${asafePricingAED.length} A-SAFE product pricing records with AED values`);
    
  } catch (error) {
    console.error("Error seeding pricing:", error);
    throw error;
  }
}

// Auto-run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedPricing()
    .then(() => {
      console.log("Pricing seeding completed successfully!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Pricing seeding failed:", error);
      process.exit(1);
    });
}