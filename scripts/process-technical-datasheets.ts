import { db } from "../server/db";
import { products } from "../shared/schema";
import { eq, ilike, or, and } from "drizzle-orm";
import * as fs from "fs";
import * as path from "path";

interface PDFMapping {
  filename: string;
  productName: string;
  matchedProductId?: string;
  matchedProductName?: string;
  status: 'matched' | 'unmatched' | 'updated';
}

// Extract product name from PDF filename
function extractProductNameFromPDF(filename: string): string {
  // Remove file extension and timestamp
  let name = filename.replace(/_\d+\.pdf$/i, '');
  
  // Remove product codes like PRH-XXXX-A-SAFE-DATE
  name = name.replace(/_PRH-\d+-A-SAFE-[\d-]+/gi, '');
  
  // Convert specific patterns
  const nameTransformations: Record<string, string> = {
    'AlarmBar': 'Alarm Bar',
    'AtlasDoubleTrafficBarrier\\+': 'Atlas Double Traffic Barrier+',
    'AtlasDoubleTrafficBarrier': 'Atlas Double Traffic Barrier',
    'CarStop': 'CarStop',
    'CoachStop': 'CoachStop',
    'ColdStorageForkGuard': 'CS - ForkGuard',
    'ColdStorageSingleRackEnd': 'CS - Rack End Barrier',
    'DockBuffer': 'Dock Buffer',
    'eFlexDoubleRackEndBarrier': 'eFlex Double Rack End Barrier',
    'eFlexDoubleRackEndBarrierWithFG': 'eFlex Double Rack End Barrier with ForkGuard',
    'eFlexPedestrian3RailBarrier': 'eFlex Pedestrian Barrier 3 Rail',
    'eFlexSingleRackEndBarrier': 'eFlex Single Rack End Barrier',
    'eFlexSingleRackEndBarrierwithFG': 'eFlex Single Rack End Barrier with ForkGuard',
    'eFlexSingleTrafficBarrier\\+': 'eFlex Single Traffic Plus',
    'eFlexSingleTrafficBarrier': 'eFlex Single Traffic',
    'FlexiShieldCornerGuard': 'FlexiShield Corner Guard',
    'FlexiShieldColumnGuard': 'FlexiShield Column Guard',
    'ForkGuardKerb': 'ForkGuard Kerb',
    'ForkGuard': 'ForkGuard',
    'HDForkGuard': 'ForkGuard HD',
    'HDToppleBarrier': 'HD Topple Barrier',
    'iFlexBollard': 'iFlex Bollard 190 OD',
    'iFlexColdStorageBollard': 'CS - iFlex Bollard',
    'iFlexColdStorageHeightRestrictor': 'CS - Height Restrictor',
    'iFlexColdStoragePedestrian3Rail': 'CS - iFlex Pedestrian Barrier 3 Rail',
    'iFlexColdStorageRackGuard': 'CS - RackGuard',
    'iFlexColdStorageSingleTraffic\\+': 'CS - iFlex Single Traffic Plus',
    'iFlexColdStorageSingleTraffic': 'CS - iFlex Single Traffic',
    'iFlexDoubleTraffic\\+': 'iFlex Double Traffic Plus',
    'iFlexDoubleTraffic': 'iFlex Double Traffic',
    'iFlexHDBollard': 'iFlex Heavy Duty Bollard',
    'iFlexHeightRestrictor': 'Height Restrictor',
    'iFlexRailColumnGuard\\+': 'iFlex Rail Column Guard Plus',
    'iFlexRailColumnGuard': 'iFlex Rail Column Guard',
    'iFlexSingleCarParkBarrier': 'iFlex Single Car Park Barrier',
    'iFlexSingleRackEnd': 'iFlex Single Rack End Barrier',
    'iFlexSingleRackEndWithFG': 'iFlex Single Rack End Barrier with ForkGuard',
    'iFlexSingleTraffic\\+': 'iFlex Single Traffic Plus',
    'iFlexSingleTraffic': 'iFlex Single Traffic',
    'iFlexSingleTrafficHL': 'iFlex Single Traffic HL',
    'iFlexSlideGate': 'iFlex Slide Gate',
    'iFlexSwingGateLong': 'iFlex Swing Gate Long',
    'iFlexSwingGateShort': 'iFlex Swing Gate Short',
    'iFlexToppleBarrier': 'iFlex Topple Barrier',
    'iFlexPedestrian3Rail': 'iFlex Pedestrian Barrier 3 Rail',
    'mFlexDoubleTraffic': 'mFlex Double Traffic',
    'mFlexSingleTrafficGroundLevel': 'mFlex Single Traffic Ground Level',
    'mFlexSingleTraffic': 'mFlex Single Traffic',
    'MonoplexBollard130': 'Monoplex Bollard 130',
    'MonoplexBollard190': 'Monoplex Bollard 190',
    'RackGuard': 'RackGuard',
    'ReFlex': 'ReFlex Barrier',
    'RetractableBarrier': 'Retractable Barrier',
    'ToppleBarrier': 'Topple Barrier',
    'TrafficGate': 'Traffic Gate',
    'WheelStop': 'WheelStop'
  };
  
  // Apply transformations
  for (const [pattern, replacement] of Object.entries(nameTransformations)) {
    const regex = new RegExp(`^${pattern}`, 'i');
    if (regex.test(name)) {
      return replacement;
    }
  }
  
  // Default transformation: add spaces before capitals
  name = name.replace(/([a-z])([A-Z])/g, '$1 $2');
  return name.trim();
}

// Create fuzzy matching function
function findBestProductMatch(productName: string, allProducts: any[]): any {
  // Clean the product name for matching
  const cleanName = productName.toLowerCase().trim();
  
  // First try exact match
  let match = allProducts.find(p => 
    p.name.toLowerCase().trim() === cleanName
  );
  if (match) return match;
  
  // Try without special characters
  const nameNoSpecial = cleanName.replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ');
  match = allProducts.find(p => {
    const pNameClean = p.name.toLowerCase().replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ');
    return pNameClean === nameNoSpecial;
  });
  if (match) return match;
  
  // Try matching with product code if exists
  if (cleanName.includes('cs -')) {
    // Cold storage products
    const baseName = cleanName.replace('cs -', '').trim();
    match = allProducts.find(p => {
      const pLower = p.name.toLowerCase();
      return pLower.includes('cold storage') && pLower.includes(baseName);
    });
    if (match) return match;
  }
  
  // Try partial matching for complex names
  const words = cleanName.split(/\s+/).filter(w => w.length > 2);
  if (words.length > 1) {
    // Match products that contain all significant words
    match = allProducts.find(p => {
      const pLower = p.name.toLowerCase();
      return words.every(word => pLower.includes(word));
    });
    if (match) return match;
    
    // Match products that contain most significant words
    match = allProducts.find(p => {
      const pLower = p.name.toLowerCase();
      const matchCount = words.filter(word => pLower.includes(word)).length;
      return matchCount >= Math.ceil(words.length * 0.7); // 70% match
    });
    if (match) return match;
  }
  
  // Special handling for specific product types
  const specialMappings: Record<string, string[]> = {
    'dock buffer': ['dock', 'buffer'],
    'alarm bar': ['alarm'],
    'atlas': ['atlas'],
    'carstop': ['car', 'stop'],
    'coachstop': ['coach', 'stop'],
    'forkguard': ['fork', 'guard'],
    'height restrictor': ['height', 'restrictor'],
    'bollard': ['bollard'],
    'pedestrian': ['pedestrian'],
    'traffic': ['traffic'],
    'rack': ['rack'],
    'wheel': ['wheel', 'stop'],
    'gate': ['gate'],
    'topple': ['topple'],
    'retractable': ['retractable']
  };
  
  for (const [key, searchTerms] of Object.entries(specialMappings)) {
    if (cleanName.includes(key)) {
      match = allProducts.find(p => {
        const pLower = p.name.toLowerCase();
        return searchTerms.some(term => pLower.includes(term));
      });
      if (match) return match;
    }
  }
  
  return null;
}

async function processDatasheets() {
  console.log('Starting technical datasheet processing...\n');
  console.log('================================================\n');
  
  const results: PDFMapping[] = [];
  const attachedAssetsDir = path.join(process.cwd(), 'attached_assets');
  
  // Get all PDF files
  const files = fs.readdirSync(attachedAssetsDir).filter(f => f.endsWith('.pdf'));
  const technicalSheets = files.filter(f => {
    // Filter for technical datasheets (exclude guides and brand documents)
    const lowerName = f.toLowerCase();
    return !lowerName.includes('guide') && 
           !lowerName.includes('brand') && 
           !lowerName.includes('order_ord') &&
           (f.includes('PRH-') || f.includes('Monoplex') || f.includes('Retractable'));
  });
  
  console.log(`Found ${technicalSheets.length} technical datasheets to process\n`);
  
  // Get all products from database
  const allProducts = await db.select().from(products).where(eq(products.isActive, true));
  console.log(`Found ${allProducts.length} active products in database\n`);
  console.log('Processing PDFs...\n');
  console.log('------------------------------------------------\n');
  
  // Process each PDF
  let processedCount = 0;
  for (const pdfFile of technicalSheets.sort()) {
    processedCount++;
    const productName = extractProductNameFromPDF(pdfFile);
    const pdfPath = `/attached_assets/${pdfFile}`;
    
    console.log(`[${processedCount}/${technicalSheets.length}] Processing: ${pdfFile}`);
    console.log(`  → Extracted name: ${productName}`);
    
    // Try to find matching product
    const matchedProduct = findBestProductMatch(productName, allProducts);
    
    if (matchedProduct) {
      console.log(`  ✓ MATCHED to: ${matchedProduct.name} (ID: ${matchedProduct.id})`);
      
      // Update product with technical sheet URL
      await db.update(products)
        .set({ 
          technicalSheetUrl: pdfPath,
          updatedAt: new Date()
        })
        .where(eq(products.id, matchedProduct.id));
      
      results.push({
        filename: pdfFile,
        productName: productName,
        matchedProductId: matchedProduct.id,
        matchedProductName: matchedProduct.name,
        status: 'updated'
      });
    } else {
      console.log(`  ✗ NO MATCH FOUND`);
      results.push({
        filename: pdfFile,
        productName: productName,
        status: 'unmatched'
      });
    }
    console.log('');
  }
  
  // Generate summary report
  const matched = results.filter(r => r.status === 'updated');
  const unmatched = results.filter(r => r.status === 'unmatched');
  
  console.log('================================================');
  console.log('TECHNICAL DATASHEET PROCESSING COMPLETE');
  console.log('================================================\n');
  
  console.log(`📊 SUMMARY:`);
  console.log(`  Total PDFs processed: ${results.length}`);
  console.log(`  ✅ Successfully matched: ${matched.length}`);
  console.log(`  ❌ Unmatched PDFs: ${unmatched.length}\n`);
  
  if (matched.length > 0) {
    console.log('✅ MATCHED PRODUCTS (Updated with technical sheets):');
    console.log('------------------------------------------------');
    matched.forEach((m, idx) => {
      console.log(`${idx + 1}. ${m.matchedProductName}`);
      console.log(`   PDF: ${m.filename}`);
      console.log(`   ID: ${m.matchedProductId}\n`);
    });
  }
  
  if (unmatched.length > 0) {
    console.log('\n❌ UNMATCHED PDFs (Need new products or manual matching):');
    console.log('------------------------------------------------');
    unmatched.forEach((u, idx) => {
      console.log(`${idx + 1}. ${u.productName}`);
      console.log(`   File: ${u.filename}`);
    });
    
    console.log('\n📝 SUGGESTED ACTIONS:');
    console.log('------------------------------------------------');
    console.log('Consider creating the following products or manually matching them:\n');
    unmatched.forEach(u => {
      console.log(`• "${u.productName}"`);
      console.log(`  PDF: /attached_assets/${u.filename}`);
    });
  }
  
  // Save detailed report to file
  const reportPath = path.join(process.cwd(), 'technical-sheets-report.json');
  const report = {
    timestamp: new Date().toISOString(),
    summary: {
      total: results.length,
      matched: matched.length,
      unmatched: unmatched.length,
      matchRate: `${((matched.length / results.length) * 100).toFixed(1)}%`
    },
    matched: matched.map(m => ({
      pdf: m.filename,
      extractedName: m.productName,
      matchedTo: m.matchedProductName,
      productId: m.matchedProductId,
      url: `/attached_assets/${m.filename}`
    })),
    unmatched: unmatched.map(u => ({
      pdf: u.filename,
      extractedName: u.productName,
      suggestedUrl: `/attached_assets/${u.filename}`
    }))
  };
  
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  console.log(`\n📄 Detailed report saved to: ${reportPath}`);
}

// Run the script
processDatasheets()
  .then(() => {
    console.log('\n✅ Script completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error processing datasheets:', error);
    process.exit(1);
  });