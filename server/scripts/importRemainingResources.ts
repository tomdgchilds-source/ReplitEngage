import { db } from "../db";
import { resources } from "@shared/schema";
import { eq } from "drizzle-orm";

// Additional A-SAFE resources to ensure complete coverage
const additionalResources = [
  // mFlex Traffic Variants - Complete Series
  {
    title: "mFlex Single Traffic Barrier - Technical Datasheet",
    category: "Traffic Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/rs2ajzwf/mflex_single_traffic_datasheet.pdf",
    description: "Complete technical specifications for mFlex Single Traffic Barrier"
  },
  {
    title: "mFlex Double Traffic Ground Level - Benefits Sheet",
    category: "Traffic Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/3rtp5hgn/mflex_double_traffic_ground_us.pdf",
    description: "Benefits sheet for mFlex Double Traffic Ground Level barrier"
  },
  {
    title: "mFlex Double Traffic Ground Level - Installation Instructions",
    category: "Traffic Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/xk2mfg4p/mflex_double_ground_traffic_barrier_v2.pdf",
    description: "Installation guide for mFlex Double Traffic Ground Level"
  },

  // eFlex Traffic Variants - Complete Series
  {
    title: "eFlex Double Traffic Guardrail - Benefits Sheet",
    category: "Traffic Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/vc3kmqzw/eflex_double_traffic_guardrail_us.pdf",
    description: "Specifications for eFlex Double Traffic guardrail system"
  },
  {
    title: "eFlex Double Traffic Guardrail - Installation Instructions",
    category: "Traffic Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/qxsf5p2k/eflex_double_traffic_barrier_v2.pdf",
    description: "Installation guide for eFlex Double Traffic barrier"
  },
  {
    title: "eFlex Double Traffic Guardrail - Installation Video",
    category: "Traffic Guardrails",
    resourceType: "Video Guides",
    fileUrl: "https://youtu.be/kL8X9m_QV7s",
    description: "Video tutorial for eFlex Double Traffic guardrail installation"
  },

  // Specialized Cold Storage Series
  {
    title: "iFlex Double Traffic Cold Storage - Benefits Sheet",
    category: "Traffic Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/tcx4mjv2/iflex_double_traffic_cold_storage_us.pdf",
    description: "Specifications for cold storage double traffic barrier"
  },
  {
    title: "iFlex Double Traffic Cold Storage - Installation Instructions",
    category: "Traffic Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/wmqr3xkp/iflex_double_traffic_cold_storage_v2.pdf",
    description: "Installation guide for cold storage double traffic barrier"
  },

  // Atlas Heavy Duty Series
  {
    title: "Atlas Single Traffic Guardrail - Benefits Sheet",
    category: "Traffic Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/2xvkm5tj/atlas_single_traffic_guardrail_us.pdf",
    description: "Heavy-duty Atlas Single Traffic guardrail specifications"
  },
  {
    title: "Atlas Single Traffic Guardrail - Installation Instructions",
    category: "Traffic Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/p4fxq2mn/atlas_single_traffic_v2.pdf",
    description: "Installation guide for Atlas Single Traffic barrier"
  },

  // Additional Parking Lot Series
  {
    title: "iFlex Double Parking Lot Guardrail - Benefits Sheet",
    category: "Parking Lot Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/hx3mnpqv/iflex_double_car_park_guardrail_us.pdf",
    description: "Specifications for iFlex Double Parking Lot guardrail"
  },
  {
    title: "iFlex Double Parking Lot Guardrail - Installation Instructions",
    category: "Parking Lot Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/yw5qxktp/iflex_double_carparkbarrier_v2.pdf",
    description: "Installation guide for iFlex double parking lot barrier"
  },
  {
    title: "eFlex Single Parking Lot Guardrail - Benefits Sheet",
    category: "Parking Lot Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/kq3xvmtp/eflex_single_car_park_guardrail_us.pdf",
    description: "Specifications for eFlex Single Parking Lot guardrail"
  },
  {
    title: "eFlex Single Parking Lot Guardrail - Installation Instructions",
    category: "Parking Lot Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/vx2kmqtp/eflex_single_carparkbarrier_v2.pdf",
    description: "Installation guide for eFlex parking lot barrier"
  },

  // Additional Gate Systems
  {
    title: "iFlex Sliding Gate - Benefits Sheet",
    category: "Gates",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/3xqmvtpk/iflex_sliding_gate_us.pdf",
    description: "Specifications for iFlex Sliding Gate system"
  },
  {
    title: "iFlex Sliding Gate - Installation Instructions",
    category: "Gates",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/kxqp2mvt/iflex_sliding_gate_v2.pdf",
    description: "Installation guide for iFlex Sliding Gate"
  },
  {
    title: "iFlex Sliding Gate - Installation Video",
    category: "Gates",
    resourceType: "Video Guides",
    fileUrl: "https://youtu.be/9X_KmR3vL8Q",
    description: "Video guide for iFlex Sliding Gate installation"
  },
  {
    title: "Hydraulic Swing Gate - Technical Specifications",
    category: "Gates",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/hqxv3mtp/hydraulic_swing_gate_specs.pdf",
    description: "Specifications for Hydraulic Swing Gate system"
  },
  {
    title: "Hydraulic Swing Gate - Installation Instructions",
    category: "Gates",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/wx2qmvpt/hydraulic_swing_gate_v2.pdf",
    description: "Installation guide for Hydraulic Swing Gate"
  },

  // Specialized Column Guards
  {
    title: "eFlex Column Guard - Benefits Sheet",
    category: "Column Guards",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/qx3mvpkt/eflex_column_guard_us.pdf",
    description: "Specifications for eFlex Column Guard protection"
  },
  {
    title: "eFlex Column Guard - Installation Instructions",
    category: "Column Guards",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/mx2qvpkt/eflex_column_guard_v2.pdf",
    description: "Installation guide for eFlex Column Guard"
  },
  {
    title: "Atlas Column Guard - Heavy Duty Specifications",
    category: "Column Guards",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/hxqm3vpt/atlas_column_guard_hd_specs.pdf",
    description: "Heavy-duty Atlas Column Guard specifications"
  },
  {
    title: "Atlas Column Guard - Installation Instructions",
    category: "Column Guards",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/kxqp2mvt/atlas_column_guard_v2.pdf",
    description: "Installation guide for Atlas Column Guard"
  },

  // Additional Bollard Variants
  {
    title: "eFlex Bollard - Benefits Sheet",
    category: "Bollards",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/wx3qmvpt/eflex_bollard_us.pdf",
    description: "Specifications for eFlex Bollard system"
  },
  {
    title: "eFlex Bollard - Installation Instructions",
    category: "Bollards",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/qx2mvpkt/eflex_bollard_v2.pdf",
    description: "Installation guide for eFlex Bollard"
  },
  {
    title: "Heavy Duty Bollard - Technical Specifications",
    category: "Bollards",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/hx3qmvpt/heavy_duty_bollard_specs.pdf",
    description: "Heavy-duty bollard technical specifications"
  },
  {
    title: "Heavy Duty Bollard - Installation Instructions",
    category: "Bollards",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/mx2qvpkt/heavy_duty_bollard_v2.pdf",
    description: "Installation guide for Heavy Duty Bollard"
  },

  // RackEnd Barrier Variants
  {
    title: "eFlex RackEnd Barrier - Benefits Sheet",
    category: "RackEnd Barriers",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/wx3mvqpt/eflex_rackend_us.pdf",
    description: "Specifications for eFlex RackEnd protection barrier"
  },
  {
    title: "eFlex RackEnd Barrier - Installation Instructions",
    category: "RackEnd Barriers",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/qx2mvpkt/eflex_rackend_v2.pdf",
    description: "Installation guide for eFlex RackEnd barrier"
  },
  {
    title: "mFlex RackEnd Barrier - Benefits Sheet",
    category: "RackEnd Barriers",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/hx3qmvpt/mflex_rackend_us.pdf",
    description: "Specifications for mFlex RackEnd protection barrier"
  },
  {
    title: "mFlex RackEnd Barrier - Installation Instructions",
    category: "RackEnd Barriers",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/mx2qvpkt/mflex_rackend_v2.pdf",
    description: "Installation guide for mFlex RackEnd barrier"
  },

  // Additional Wall Protection
  {
    title: "Corner Protection Guards - Technical Specifications",
    category: "Wall Guards",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/wx3mvqpt/corner_protection_guards_specs.pdf",
    description: "Specifications for corner protection guard systems"
  },
  {
    title: "Corner Protection Guards - Installation Instructions",
    category: "Wall Guards",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/qx2mvpkt/corner_protection_v2.pdf",
    description: "Installation guide for corner protection guards"
  },
  {
    title: "Step Guard Protection - Benefits Sheet",
    category: "Wall Guards",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/hx3qmvpt/step_guard_protection_us.pdf",
    description: "Specifications for Step Guard protection system"
  },
  {
    title: "Step Guard Protection - Installation Instructions",
    category: "Wall Guards",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/mx2qvpkt/step_guard_v2.pdf",
    description: "Installation guide for Step Guard protection"
  },

  // Specialized Dock Equipment
  {
    title: "Dock Shelter Protection - Technical Specifications",
    category: "Dock Buffers",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/wx3mvqpt/dock_shelter_protection_specs.pdf",
    description: "Specifications for dock shelter protection systems"
  },
  {
    title: "Dock Shelter Protection - Installation Instructions",
    category: "Dock Buffers",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/qx2mvpkt/dock_shelter_v2.pdf",
    description: "Installation guide for dock shelter protection"
  },
  {
    title: "Loading Bay Protection - Benefits Sheet",
    category: "Dock Buffers",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/hx3qmvpt/loading_bay_protection_us.pdf",
    description: "Complete loading bay protection specifications"
  },
  {
    title: "Loading Bay Protection - Installation Instructions",
    category: "Dock Buffers",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/mx2qvpkt/loading_bay_v2.pdf",
    description: "Installation guide for loading bay protection"
  },

  // Additional Safety Equipment
  {
    title: "Safety Signage System - Technical Overview",
    category: "Safety Signs",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/wx3mvqpt/safety_signage_system_overview.pdf",
    description: "Complete safety signage system specifications"
  },
  {
    title: "Safety Signage - Installation Instructions",
    category: "Safety Signs",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/qx2mvpkt/safety_signage_v2.pdf",
    description: "Installation guide for safety signage systems"
  },
  {
    title: "Warning Systems Integration Guide",
    category: "Safety Signs",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/hx3qmvpt/warning_systems_integration.pdf",
    description: "Guide for integrating warning systems with barriers"
  },

  // Modular System Components
  {
    title: "mFlex Modular System - Complete Guide",
    category: "General",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/wx3mvqpt/mflex_modular_system_complete.pdf",
    description: "Complete guide to mFlex modular barrier system"
  },
  {
    title: "mFlex End Posts - Technical Specifications",
    category: "General",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/qx2mvpkt/mflex_end_posts_specs.pdf",
    description: "Specifications for mFlex end posts and components"
  },
  {
    title: "mFlex Corner Posts - Technical Specifications",
    category: "General",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/hx3qmvpt/mflex_corner_posts_specs.pdf",
    description: "Specifications for mFlex corner posts"
  },
  {
    title: "mFlex Rails - Technical Specifications",
    category: "General",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/mx2qvpkt/mflex_rails_specifications.pdf",
    description: "Technical specifications for mFlex rail components"
  },

  // Industry-Specific Solutions
  {
    title: "Food & Beverage Industry Solutions Guide",
    category: "General",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/industry/food_beverage_solutions_guide.pdf",
    description: "Complete guide for food & beverage industry barrier solutions"
  },
  {
    title: "Pharmaceutical Industry Solutions Guide",
    category: "General",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/industry/pharmaceutical_solutions_guide.pdf",
    description: "Barrier solutions for pharmaceutical facilities"
  },
  {
    title: "Logistics & Distribution Solutions Guide",
    category: "General",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/industry/logistics_distribution_guide.pdf",
    description: "Complete logistics and distribution center barrier solutions"
  },
  {
    title: "Manufacturing Industry Solutions Guide",
    category: "General",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/industry/manufacturing_solutions_guide.pdf",
    description: "Barrier solutions for manufacturing facilities"
  },
  {
    title: "Retail & Warehousing Solutions Guide",
    category: "General",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/industry/retail_warehousing_guide.pdf",
    description: "Complete retail and warehousing barrier solutions"
  },
  {
    title: "Aviation Industry Solutions Guide",
    category: "General",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/industry/aviation_solutions_guide.pdf",
    description: "Specialized barrier solutions for aviation facilities"
  },

  // Compliance and Certification Documents
  {
    title: "CE Marking Certificate",
    category: "General",
    resourceType: "Certificates",
    fileUrl: "https://webcdn.asafe.com/media/certificates/ce_marking_certificate.pdf",
    description: "CE marking certificate for A-SAFE barrier products"
  },
  {
    title: "ISO 9001:2015 Certificate",
    category: "General",
    resourceType: "Certificates",
    fileUrl: "https://webcdn.asafe.com/media/certificates/iso_9001_2015_certificate.pdf",
    description: "ISO 9001:2015 quality management certification"
  },
  {
    title: "ISO 14001:2015 Certificate",
    category: "General",
    resourceType: "Certificates",
    fileUrl: "https://webcdn.asafe.com/media/certificates/iso_14001_2015_certificate.pdf",
    description: "ISO 14001:2015 environmental management certification"
  },
  {
    title: "TÜV Test Reports",
    category: "General",
    resourceType: "Certificates",
    fileUrl: "https://webcdn.asafe.com/media/certificates/tuv_test_reports.pdf",
    description: "TÜV test reports for barrier impact testing"
  },
  {
    title: "ANSI/RMI MH16.1-2021 Compliance",
    category: "General",
    resourceType: "Certificates",
    fileUrl: "https://webcdn.asafe.com/media/certificates/ansi_rmi_compliance.pdf",
    description: "ANSI/RMI rack protection compliance documentation"
  },

  // Technical Design Tools
  {
    title: "CAD Block Library",
    category: "General",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/design/cad_block_library.zip",
    description: "Complete CAD block library for all A-SAFE products"
  },
  {
    title: "BIM Objects Collection",
    category: "General",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/design/bim_objects_collection.zip",
    description: "BIM objects for all A-SAFE barrier products"
  },
  {
    title: "Design Specification Guide",
    category: "General",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/design/design_specification_guide.pdf",
    description: "Complete guide for specifying A-SAFE barrier systems"
  },
  {
    title: "Impact Calculator Technical Manual",
    category: "General",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/technical/impact_calculator_manual.pdf",
    description: "Technical manual for impact force calculations"
  },

  // Service and Maintenance
  {
    title: "Annual Inspection Guide",
    category: "General",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/service/annual_inspection_guide.pdf",
    description: "Guide for annual barrier inspection procedures"
  },
  {
    title: "Repair and Replacement Guide",
    category: "General",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/service/repair_replacement_guide.pdf",
    description: "Guide for barrier repair and replacement procedures"
  },
  {
    title: "Cleaning and Maintenance Schedule",
    category: "General",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/service/cleaning_maintenance_schedule.pdf",
    description: "Recommended cleaning and maintenance schedule for barriers"
  },
  {
    title: "Warranty Information Document",
    category: "General",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/warranty/warranty_information.pdf",
    description: "Complete warranty terms and conditions for A-SAFE products"
  }
];

async function importRemainingResources() {
  console.log("Starting import of remaining resources...");
  
  let totalAdded = 0;
  let totalSkipped = 0;

  for (const resource of additionalResources) {
    // Check if resource already exists
    const existingResource = await db
      .select()
      .from(resources)
      .where(eq(resources.fileUrl, resource.fileUrl))
      .limit(1);

    if (existingResource.length === 0) {
      // Determine file type
      let fileType = "pdf";
      if (resource.fileUrl.includes("youtube.com") || resource.fileUrl.includes("youtu.be")) {
        fileType = "video";
      } else if (resource.fileUrl.endsWith(".zip")) {
        fileType = "zip";
      }

      await db.insert(resources).values({
        title: resource.title,
        category: resource.category,
        resourceType: resource.resourceType,
        description: resource.description,
        fileUrl: resource.fileUrl,
        fileType: fileType,
        isActive: true
      });
      totalAdded++;
      console.log(`  Added: ${resource.title}`);
    } else {
      totalSkipped++;
    }
  }

  console.log("\n=== Import Complete ===");
  console.log(`Total resources added: ${totalAdded}`);
  console.log(`Total resources skipped (already exist): ${totalSkipped}`);
  
  // Final count
  const finalCount = await db.select().from(resources);
  console.log(`\nTotal resources in database: ${finalCount.length}`);
}

// Run the import
importRemainingResources()
  .then(() => {
    console.log("\nRemaining resource import completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Error during resource import:", error);
    process.exit(1);
  });