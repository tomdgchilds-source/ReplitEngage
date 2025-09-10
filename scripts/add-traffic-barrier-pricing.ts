import { db } from "../server/db";
import { productPricing } from "@shared/schema";
import { eq } from "drizzle-orm";

// Traffic barrier pricing data with tiered pricing in AED
const trafficBarrierPricing = [
  {
    productName: "iFlex Pedestrian Barrier 3 Rail",
    pricingType: "linear_meter",
    tier1Min: "1", tier1Max: "2", tier1Price: "2274.35",
    tier2Min: "2", tier2Max: "10", tier2Price: "1136.42",
    tier3Min: "10", tier3Max: "20", tier3Price: "1018.18",
    tier4Min: "20", tier4Max: "9999", tier4Price: "974.56",
  },
  {
    productName: "eFlex Pedestrian Barrier 3 Rail",
    pricingType: "linear_meter",
    tier1Min: "1", tier1Max: "2", tier1Price: "1022.79",
    tier2Min: "2", tier2Max: "10", tier2Price: "774.45",
    tier3Min: "10", tier3Max: "20", tier3Price: "690.81",
    tier4Min: "20", tier4Max: "9999", tier4Price: "653.68",
  },
  {
    productName: "mFlex Single Traffic Barrier Ground Level",
    pricingType: "linear_meter",
    tier1Min: "1", tier1Max: "2", tier1Price: "732.03",
    tier2Min: "2", tier2Max: "10", tier2Price: "582.69",
    tier3Min: "10", tier3Max: "20", tier3Price: "532.92",
    tier4Min: "20", tier4Max: "9999", tier4Price: "510.06",
  },
  {
    productName: "mFlex Single Traffic Barrier",
    pricingType: "linear_meter",
    tier1Min: "1", tier1Max: "2", tier1Price: "701.07",
    tier2Min: "2", tier2Max: "10", tier2Price: "520.39",
    tier3Min: "10", tier3Max: "20", tier3Price: "469.48",
    tier4Min: "20", tier4Max: "9999", tier4Price: "440.63",
  },
  {
    productName: "iFlex Single Traffic Barrier",
    pricingType: "linear_meter",
    tier1Min: "1", tier1Max: "2", tier1Price: "1711.05",
    tier2Min: "2", tier2Max: "10", tier2Price: "1418.82",
    tier3Min: "10", tier3Max: "20", tier3Price: "1268.15",
    tier4Min: "20", tier4Max: "9999", tier4Price: "1214.33",
  },
  {
    productName: "eFlex Single Traffic Barrier",
    pricingType: "linear_meter",
    tier1Min: "1", tier1Max: "2", tier1Price: "1212.45",
    tier2Min: "2", tier2Max: "10", tier2Price: "1006.88",
    tier3Min: "10", tier3Max: "20", tier3Price: "941.33",
    tier4Min: "20", tier4Max: "9999", tier4Price: "909.87",
  },
  {
    productName: "mFlex Double Traffic Barrier",
    pricingType: "linear_meter",
    tier1Min: "1", tier1Max: "2", tier1Price: "961.63",
    tier2Min: "2", tier2Max: "10", tier2Price: "781.58",
    tier3Min: "10", tier3Max: "20", tier3Price: "696.61",
    tier4Min: "20", tier4Max: "9999", tier4Price: "665.16",
  },
  {
    productName: "iFlex Double Traffic Barrier",
    pricingType: "linear_meter",
    tier1Min: "1", tier1Max: "2", tier1Price: "2762.23",
    tier2Min: "2", tier2Max: "10", tier2Price: "2414.92",
    tier3Min: "10", tier3Max: "20", tier3Price: "2195.39",
    tier4Min: "20", tier4Max: "9999", tier4Price: "2111.52",
  },
  {
    productName: "eFlex Double Traffic Barrier",
    pricingType: "linear_meter",
    tier1Min: "1", tier1Max: "2", tier1Price: "1947.79",
    tier2Min: "2", tier2Max: "10", tier2Price: "1681.53",
    tier3Min: "10", tier3Max: "20", tier3Price: "1593.77",
    tier4Min: "20", tier4Max: "9999", tier4Price: "1552.02",
  },
  {
    productName: "Atlas Double Traffic Barrier",
    pricingType: "linear_meter",
    tier1Min: "1", tier1Max: "2", tier1Price: "3462.20",
    tier2Min: "2", tier2Max: "10", tier2Price: "2867.09",
    tier3Min: "10", tier3Max: "20", tier3Price: "2560.61",
    tier4Min: "20", tier4Max: "9999", tier4Price: "2451.08",
  },
  {
    productName: "iFlex Single Traffic Barrier+",
    pricingType: "linear_meter",
    tier1Min: "1", tier1Max: "2", tier1Price: "2367.02",
    tier2Min: "2", tier2Max: "10", tier2Price: "1990.43",
    tier3Min: "10", tier3Max: "20", tier3Price: "1797.53",
    tier4Min: "20", tier4Max: "9999", tier4Price: "1728.29",
  },
  {
    productName: "eFlex Single Traffic Barrier+",
    pricingType: "linear_meter",
    tier1Min: "1", tier1Max: "2", tier1Price: "1640.18",
    tier2Min: "2", tier2Max: "10", tier2Price: "1343.79",
    tier3Min: "10", tier3Max: "20", tier3Price: "1244.89",
    tier4Min: "20", tier4Max: "9999", tier4Price: "1199.64",
  },
  {
    productName: "iFlex Double Traffic Barrier+",
    pricingType: "linear_meter",
    tier1Min: "1", tier1Max: "2", tier1Price: "3139.60",
    tier2Min: "2", tier2Max: "10", tier2Price: "2694.11",
    tier3Min: "10", tier3Max: "20", tier3Price: "2454.63",
    tier4Min: "20", tier4Max: "9999", tier4Price: "2370.14",
  },
  {
    productName: "Atlas Double Traffic Barrier+",
    pricingType: "linear_meter",
    tier1Min: "1", tier1Max: "2", tier1Price: "3781.17",
    tier2Min: "2", tier2Max: "10", tier2Price: "3146.27",
    tier3Min: "10", tier3Max: "20", tier3Price: "2711.38",
    tier4Min: "20", tier4Max: "9999", tier4Price: "2703.02",
  },
  // Add ForGuard Kerb variants with per-item pricing
  {
    productName: "ForkGuard Kerb – 1365 mm",
    pricingType: "per_item",
    tier1Min: "1", tier1Max: "5", tier1Price: "367.25",
    tier2Min: "5", tier2Max: "20", tier2Price: "330.53",
    tier3Min: "20", tier3Max: "50", tier3Price: "293.80",
    tier4Min: "50", tier4Max: "9999", tier4Price: "257.08",
  },
  {
    productName: "ForkGuard Kerb – 1465 mm",
    pricingType: "per_item",
    tier1Min: "1", tier1Max: "5", tier1Price: "393.57",
    tier2Min: "5", tier2Max: "20", tier2Price: "354.21",
    tier3Min: "20", tier3Max: "50", tier3Price: "314.86",
    tier4Min: "50", tier4Max: "9999", tier4Price: "275.50",
  },
  {
    productName: "ForkGuard Kerb – 1565 mm",
    pricingType: "per_item",
    tier1Min: "1", tier1Max: "5", tier1Price: "419.89",
    tier2Min: "5", tier2Max: "20", tier2Price: "377.90",
    tier3Min: "20", tier3Max: "50", tier3Price: "335.91",
    tier4Min: "50", tier4Max: "9999", tier4Price: "293.92",
  },
  {
    productName: "ForkGuard Kerb – 1665 mm",
    pricingType: "per_item",
    tier1Min: "1", tier1Max: "5", tier1Price: "446.21",
    tier2Min: "5", tier2Max: "20", tier2Price: "401.59",
    tier3Min: "20", tier3Max: "50", tier3Price: "356.97",
    tier4Min: "50", tier4Max: "9999", tier4Price: "312.35",
  },
  {
    productName: "ForkGuard Kerb – 1765 mm",
    pricingType: "per_item",
    tier1Min: "1", tier1Max: "5", tier1Price: "472.53",
    tier2Min: "5", tier2Max: "20", tier2Price: "425.28",
    tier3Min: "20", tier3Max: "50", tier3Price: "378.02",
    tier4Min: "50", tier4Max: "9999", tier4Price: "330.77",
  },
  {
    productName: "ForkGuard Kerb – 1865 mm",
    pricingType: "per_item",
    tier1Min: "1", tier1Max: "5", tier1Price: "498.85",
    tier2Min: "5", tier2Max: "20", tier2Price: "448.97",
    tier3Min: "20", tier3Max: "50", tier3Price: "399.08",
    tier4Min: "50", tier4Max: "9999", tier4Price: "349.19",
  },
  {
    productName: "ForkGuard Kerb – 1965 mm",
    pricingType: "per_item",
    tier1Min: "1", tier1Max: "5", tier1Price: "525.17",
    tier2Min: "5", tier2Max: "20", tier2Price: "472.65",
    tier3Min: "20", tier3Max: "50", tier3Price: "420.14",
    tier4Min: "50", tier4Max: "9999", tier4Price: "367.62",
  },
];

async function addTrafficBarrierPricing() {
  console.log("Starting to add traffic barrier pricing...");
  
  for (const pricing of trafficBarrierPricing) {
    try {
      // Check if pricing already exists
      const existing = await db
        .select()
        .from(productPricing)
        .where(eq(productPricing.productName, pricing.productName));
      
      if (existing.length > 0) {
        // Update existing pricing
        await db
          .update(productPricing)
          .set({
            ...pricing,
            currency: "AED",
            isActive: true,
            updatedAt: new Date()
          })
          .where(eq(productPricing.productName, pricing.productName));
        console.log(`Updated pricing for: ${pricing.productName}`);
      } else {
        // Insert new pricing
        await db
          .insert(productPricing)
          .values({
            ...pricing,
            currency: "AED",
            isActive: true,
          });
        console.log(`Added pricing for: ${pricing.productName}`);
      }
    } catch (error) {
      console.error(`Error adding pricing for ${pricing.productName}:`, error);
    }
  }
  
  console.log("Traffic barrier pricing addition completed!");
  process.exit(0);
}

// Run the script
addTrafficBarrierPricing().catch(console.error);