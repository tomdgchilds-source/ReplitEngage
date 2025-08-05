import { db } from "./db";
import { productPricing } from "@shared/schema";
import { eq } from "drizzle-orm";

async function main() {
  try {
    console.log("Adding missing pricing data...");
    
    // Add pricing for new products that don't have pricing yet
    const newPricingData = [
      {
        productName: "iFlex Pedestrian Barrier 3 Rail Cold Storage",
        pricingType: "per_meter",
        currency: "AED",
        tier1Min: "0.2", tier1Max: "19.8", tier1Price: "2502.80",
        tier2Min: "20.0", tier2Max: "49.8", tier2Price: "2477.10",
        tier3Min: "50.0", tier3Max: "99.8", tier3Price: "2427.72",
        tier4Min: "100.0", tier4Max: "999.0", tier4Price: "2378.35"
      },
      {
        productName: "mFlex Single Traffic Ground",
        pricingType: "per_meter",
        currency: "AED",
        tier1Min: "0.2", tier1Max: "19.8", tier1Price: "645.98",
        tier2Min: "20.0", tier2Max: "49.8", tier2Price: "639.40",
        tier3Min: "50.0", tier3Max: "99.8", tier3Price: "626.26",
        tier4Min: "100.0", tier4Max: "999.0", tier4Price: "613.12"
      },
      {
        productName: "mFlex Single Traffic Guardrail",
        pricingType: "per_meter",
        currency: "AED",
        tier1Min: "0.2", tier1Max: "19.8", tier1Price: "701.07",
        tier2Min: "20.0", tier2Max: "49.8", tier2Price: "693.77",
        tier3Min: "50.0", tier3Max: "99.8", tier3Price: "679.18",
        tier4Min: "100.0", tier4Max: "999.0", tier4Price: "664.58"
      },
      {
        productName: "iFlex Single Traffic GuardRail",
        pricingType: "per_meter",
        currency: "AED",
        tier1Min: "0.2", tier1Max: "19.8", tier1Price: "1711.05",
        tier2Min: "20.0", tier2Max: "49.8", tier2Price: "1693.64",
        tier3Min: "50.0", tier3Max: "99.8", tier3Price: "1658.81",
        tier4Min: "100.0", tier4Max: "999.0", tier4Price: "1623.98"
      },
      {
        productName: "mFlex Double Traffic Guardrail",
        pricingType: "per_meter",
        currency: "AED",
        tier1Min: "0.2", tier1Max: "19.8", tier1Price: "1402.14",
        tier2Min: "20.0", tier2Max: "49.8", tier2Price: "1387.54",
        tier3Min: "50.0", tier3Max: "99.8", tier3Price: "1358.36",
        tier4Min: "100.0", tier4Max: "999.0", tier4Price: "1329.16"
      },
      {
        productName: "FlexiShield Column Guard",
        pricingType: "per_item",
        currency: "AED",
        tier1Min: "1", tier1Max: "9", tier1Price: "385.00",
        tier2Min: "10", tier2Max: "24", tier2Price: "375.00",
        tier3Min: "25", tier3Max: "49", tier3Price: "355.00",
        tier4Min: "50", tier4Max: "999", tier4Price: "335.00"
      },
      {
        productName: "FlexiShield Corner Guard",
        pricingType: "per_meter",
        currency: "AED",
        tier1Min: "0.2", tier1Max: "19.8", tier1Price: "185.00",
        tier2Min: "20.0", tier2Max: "49.8", tier2Price: "180.00",
        tier3Min: "50.0", tier3Max: "99.8", tier3Price: "170.00",
        tier4Min: "100.0", tier4Max: "999.0", tier4Price: "160.00"
      }
    ];

    for (const pricing of newPricingData) {
      const [existingPricing] = await db
        .select()
        .from(productPricing)
        .where(eq(productPricing.productName, pricing.productName));

      if (!existingPricing) {
        await db.insert(productPricing).values(pricing);
        console.log(`Added pricing for: ${pricing.productName}`);
      }
    }

    console.log("Pricing update completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error updating pricing:", error);
    process.exit(1);
  }
}

main().catch(console.error);