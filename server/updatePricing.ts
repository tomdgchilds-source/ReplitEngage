import { db } from "./db";
import { productPricing } from "@shared/schema";
import { eq } from "drizzle-orm";

// Pricing data for A-SAFE products based on official pricing document
const pricingData = [
  // Existing products (from previous pricing document)
  {
    productName: "eFlex™ Pedestrian 3 Rail",
    pricingType: "per_meter",
    currency: "AED",
    tier1Price: "1022.79",
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "1012.45", 
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "998.77",
    tier3Min: "50.0", tier3Max: "99.8", 
    tier4Price: "985.09",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "iFlex Pedestrian 3 Rail",
    tier1Price: "2274.35",
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "2251.91",
    tier2Min: "20.0", tier2Max: "49.8", 
    tier3Price: "2207.02",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "2162.14",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "mFlex Single Traffic Barrier",
    tier1Price: "701.07",
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "693.77",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "679.18", 
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "664.58",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "iFlex Single Traffic Barrier",
    tier1Price: "1711.05",
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "1693.64",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "1658.81",
    tier3Min: "50.0", tier3Max: "99.8", 
    tier4Price: "1623.98",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "eFlex Single Traffic Barrier",
    tier1Price: "1212.45",
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "1200.31",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "1176.04",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "1151.76", 
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "iFlex Single Traffic Barrier+",
    tier1Price: "2367.02",
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "2342.75",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "2294.20",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "2245.66",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "eFlex Single Traffic Barrier+",
    tier1Price: "1640.18",
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "1623.42",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "1589.90",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "1556.37", 
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "iFlex Double Traffic Barrier",
    tier1Price: "2762.23",
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "2735.01",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "2680.56",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "2626.12",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "iFlex Double Traffic Barrier+",
    tier1Price: "3139.60",
    tier1Min: "0.2", tier1Max: "19.8", 
    tier2Price: "3108.38",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "3045.95",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "2983.51",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "RackEnd+ Static Bollard",
    tier1Price: "850.00",
    tier1Min: "1", tier1Max: "9",
    tier2Price: "825.00",
    tier2Min: "10", tier2Max: "24", 
    tier3Price: "795.00",
    tier3Min: "25", tier3Max: "49",
    tier4Price: "765.00",
    tier4Min: "50"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "Atlas Column Protector", 
    tier1Price: "1875.00",
    tier1Min: "1", tier1Max: "4",
    tier2Price: "1825.00",
    tier2Min: "5", tier2Max: "9",
    tier3Price: "1775.00",
    tier3Min: "10", tier3Max: "19",
    tier4Price: "1725.00",
    tier4Min: "20"
  },
  // Verge Wall Guard pricing removed - not a real A-SAFE product

  // New products - estimated pricing based on impact ratings and similar products
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "iFlex Pedestrian Barrier 3 Rail Cold Storage",
    tier1Price: "2502.80", // 10% markup for cold storage
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "2477.10",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "2427.72",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "2378.35",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "mFlex Single Traffic Ground",
    tier1Price: "645.98", // Slightly lower than regular mFlex
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "639.40",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "626.26",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "613.12",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "mFlex Single Traffic Guardrail",
    tier1Price: "701.07", // Same as mFlex Single Traffic Barrier
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "693.77",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "679.18",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "664.58",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "iFlex Single Traffic GuardRail",
    tier1Price: "1711.05", // Same as iFlex Single Traffic Barrier
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "1693.64",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "1658.81",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "1623.98",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "iFlex Single Traffic Guardrail Cold Storage",
    tier1Price: "1882.16", // 10% markup for cold storage
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "1863.00",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "1824.69",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "1786.38",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "eFlex Single Traffic Guardrail",
    tier1Price: "1212.45", // Same as eFlex Single Traffic Barrier
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "1200.31",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "1176.04",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "1151.76",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "iFlex Single Traffic Guardrail+",
    tier1Price: "2367.02", // Same as existing
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "2342.75",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "2294.20",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "2245.66",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "iFlex Single Traffic Guardrail+ Cold Storage",
    tier1Price: "2603.72", // 10% markup for cold storage
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "2577.03",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "2523.62",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "2470.23",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "eFlex Single Traffic Guardrail+",
    tier1Price: "1640.18", // Same as existing
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "1623.42",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "1589.90",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "1556.37",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "mFlex Double Traffic Guardrail",
    tier1Price: "1402.14", // Double the single price
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "1387.54",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "1358.36",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "1329.16",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "iFlex Double Traffic Guardrail",
    tier1Price: "2762.23", // Same as existing
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "2735.01",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "2680.56",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "2626.12",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "iFlex Double Traffic Guardrail+",
    tier1Price: "3139.60", // Same as existing
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "3108.38",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "3045.95",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "2983.51",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "iFlex Single Parking Lot Guardrail",
    tier1Price: "1711.05", // Same as iFlex Single Traffic
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "1693.64",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "1658.81",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "1623.98",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "iFlex Single Car Park Barrier",
    tier1Price: "1617", // Per-meter pricing as requested
    tier1Min: "0.8", tier1Max: "19.8",
    tier2Price: "1580",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "1540",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "1500",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "Atlas Double Traffic Guardrail",
    tier1Price: "4200.00", // Premium airport-grade pricing
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "4100.00",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "3950.00",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "3800.00",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "Atlas Double Traffic Guardrail+",
    tier1Price: "4650.00", // Premium with handrail
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "4550.00",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "4375.00",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "4200.00",
    tier4Min: "100.0"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "FlexiShield Column Guard",
    tier1Price: "385.00", // Light protection
    tier1Min: "1", tier1Max: "9",
    tier2Price: "375.00",
    tier2Min: "10", tier2Max: "24",
    tier3Price: "355.00",
    tier3Min: "25", tier3Max: "49",
    tier4Price: "335.00",
    tier4Min: "50"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "iFlexRail Column Guard",
    tier1Price: "1250.00", // Mid-strength protection
    tier1Min: "1", tier1Max: "4",
    tier2Price: "1200.00",
    tier2Min: "5", tier2Max: "9",
    tier3Price: "1150.00",
    tier3Min: "10", tier3Max: "19",
    tier4Price: "1100.00",
    tier4Min: "20"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "iFlexRail Column Guard+",
    tier1Price: "1575.00", // High-strength protection
    tier1Min: "1", tier1Max: "4",
    tier2Price: "1525.00",
    tier2Min: "5", tier2Max: "9",
    tier3Price: "1475.00",
    tier3Min: "10", tier3Max: "19",
    tier4Price: "1425.00",
    tier4Min: "20"
  },
  {
    pricingType: "per_meter",
    currency: "AED",
    productName: "FlexiShield Corner Guard",
    tier1Price: "185.00", // Light corner protection
    tier1Min: "0.2", tier1Max: "19.8",
    tier2Price: "180.00",
    tier2Min: "20.0", tier2Max: "49.8",
    tier3Price: "170.00",
    tier3Min: "50.0", tier3Max: "99.8",
    tier4Price: "160.00",
    tier4Min: "100.0"
  }
];

async function main() {
  try {
    console.log("Starting pricing data update...");
    
    for (const pricing of pricingData) {
      // Add tier4_max if not present (unlimited)
      const pricingWithTier4Max = {
        ...pricing,
        tier4Max: pricing.tier4Max || "999999" // Set to a large number if not specified
      };
      
      const [existingPricing] = await db
        .select()
        .from(productPricing)
        .where(eq(productPricing.productName, pricingWithTier4Max.productName));

      if (existingPricing) {
        // Update existing pricing
        await db
          .update(productPricing)
          .set(pricingWithTier4Max)
          .where(eq(productPricing.productName, pricingWithTier4Max.productName));
        console.log(`Updated pricing for: ${pricingWithTier4Max.productName}`);
      } else {
        // Create new pricing
        await db.insert(productPricing).values(pricingWithTier4Max);
        console.log(`Created pricing for: ${pricingWithTier4Max.productName}`);
      }
    }

    console.log(`Pricing update completed. ${pricingData.length} products processed.`);
    process.exit(0);
  } catch (error) {
    console.error("Error updating pricing:", error);
    process.exit(1);
  }
}

main().catch(console.error);