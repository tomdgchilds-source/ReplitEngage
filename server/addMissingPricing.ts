import { db } from "./db";
import { productPricing } from "@shared/schema";
import { eq } from "drizzle-orm";

// Pricing data for the 7 products currently missing pricing
const missingPricingData = [
  {
    productName: "eFlex™ Pedestrian 3 Rail",
    pricingType: "per_meter",
    currency: "AED",
    tier1Price: "1022.79",
    tier1Min: "0.2", 
    tier1Max: "19.8",
    tier2Price: "1012.45", 
    tier2Min: "20.0", 
    tier2Max: "49.8",
    tier3Price: "998.77",
    tier3Min: "50.0", 
    tier3Max: "99.8", 
    tier4Price: "985.09",
    tier4Min: "100.0",
    tier4Max: "999.0"
  },
  {
    productName: "eFlex™ Single Traffic Guardrail",
    pricingType: "per_meter",
    currency: "AED",
    tier1Price: "1212.45",
    tier1Min: "0.2", 
    tier1Max: "19.8",
    tier2Price: "1200.31",
    tier2Min: "20.0", 
    tier2Max: "49.8",
    tier3Price: "1176.04",
    tier3Min: "50.0", 
    tier3Max: "99.8",
    tier4Price: "1151.76",
    tier4Min: "100.0",
    tier4Max: "999.0"
  },
  {
    productName: "iFlex™ Double Traffic Guardrail",
    pricingType: "per_meter",
    currency: "AED",
    tier1Price: "2762.23",
    tier1Min: "0.2", 
    tier1Max: "19.8",
    tier2Price: "2735.01",
    tier2Min: "20.0", 
    tier2Max: "49.8",
    tier3Price: "2680.56",
    tier3Min: "50.0", 
    tier3Max: "99.8",
    tier4Price: "2626.12",
    tier4Min: "100.0",
    tier4Max: "999.0"
  },
  {
    productName: "iFlex™ Single Traffic Guardrail",
    pricingType: "per_meter",
    currency: "AED",
    tier1Price: "1711.05",
    tier1Min: "0.2", 
    tier1Max: "19.8",
    tier2Price: "1693.64",
    tier2Min: "20.0", 
    tier2Max: "49.8",
    tier3Price: "1658.81",
    tier3Min: "50.0", 
    tier3Max: "99.8",
    tier4Price: "1623.98",
    tier4Min: "100.0",
    tier4Max: "999.0"
  },
  {
    productName: "mFlex™ Double Traffic Guardrail",
    pricingType: "per_meter",
    currency: "AED",
    tier1Price: "1402.14",
    tier1Min: "0.2", 
    tier1Max: "19.8",
    tier2Price: "1387.54",
    tier2Min: "20.0", 
    tier2Max: "49.8",
    tier3Price: "1358.36",
    tier3Min: "50.0", 
    tier3Max: "99.8",
    tier4Price: "1329.16",
    tier4Min: "100.0",
    tier4Max: "999.0"
  },
  {
    productName: "mFlex™ Single Traffic Ground Level",
    pricingType: "per_meter",
    currency: "AED",
    tier1Price: "645.98",
    tier1Min: "0.2", 
    tier1Max: "19.8",
    tier2Price: "639.40",
    tier2Min: "20.0", 
    tier2Max: "49.8",
    tier3Price: "626.26",
    tier3Min: "50.0", 
    tier3Max: "99.8",
    tier4Price: "613.12",
    tier4Min: "100.0",
    tier4Max: "999.0"
  },
  {
    productName: "mFlex™ Single Traffic Guardrail",
    pricingType: "per_meter",
    currency: "AED",
    tier1Price: "701.07",
    tier1Min: "0.2", 
    tier1Max: "19.8",
    tier2Price: "693.77",
    tier2Min: "20.0", 
    tier2Max: "49.8",
    tier3Price: "679.18",
    tier3Min: "50.0", 
    tier3Max: "99.8",
    tier4Price: "664.58",
    tier4Min: "100.0",
    tier4Max: "999.0"
  }
];

async function main() {
  try {
    console.log("Adding missing pricing data for 7 products...");
    
    for (const pricing of missingPricingData) {
      const [existingPricing] = await db
        .select()
        .from(productPricing)
        .where(eq(productPricing.productName, pricing.productName));

      if (!existingPricing) {
        await db.insert(productPricing).values(pricing);
        console.log(`✅ Added pricing for: ${pricing.productName}`);
      } else {
        console.log(`⏭️  Pricing already exists for: ${pricing.productName}`);
      }
    }

    console.log(`\n🎉 Pricing update completed! ${missingPricingData.length} products processed.`);
    process.exit(0);
  } catch (error) {
    console.error("❌ Error adding pricing:", error);
    process.exit(1);
  }
}

main().catch(console.error);