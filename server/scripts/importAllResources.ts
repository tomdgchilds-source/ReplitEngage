import { db } from "../db";
import { products, resources } from "@shared/schema";
import { eq } from "drizzle-orm";

// Comprehensive list of ALL A-SAFE resources from their technical downloads page
const asafeResources = [
  // Pedestrian Guardrails
  {
    title: "iFlex Pedestrian 3 Rail - Benefits Sheet",
    category: "Pedestrian Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/mejkn3ez/iflex_pedestrian_3_rail_guardrail_us.pdf",
    description: "Comprehensive benefits and specifications for iFlex Pedestrian 3 Rail safety guardrail system",
    productNames: ["iFlex Pedestrian 3 Rail", "iFlex Pedestrian Barrier"]
  },
  {
    title: "iFlex Pedestrian 3 Rail - Installation Instructions",
    category: "Pedestrian Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/lkkmxyql/iflex_pedestrian_3_rail_barrier_v2.pdf",
    description: "Step-by-step installation guide for iFlex Pedestrian 3 Rail barrier system",
    productNames: ["iFlex Pedestrian 3 Rail", "iFlex Pedestrian Barrier"]
  },
  {
    title: "iFlex Pedestrian 3 Rail - Installation Video",
    category: "Pedestrian Guardrails",
    resourceType: "Video Guides",
    fileUrl: "https://youtu.be/5HZDKm_lHFI",
    description: "Video tutorial for installing iFlex Pedestrian 3 Rail safety barriers",
    productNames: ["iFlex Pedestrian 3 Rail", "iFlex Pedestrian Barrier"]
  },
  {
    title: "iFlex Pedestrian 3 Rail Cold Storage - Benefits Sheet",
    category: "Pedestrian Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/4palxyfd/iflex_pedestrian_3_rail_cold_storage_us.pdf",
    description: "Specifications for cold storage variant of iFlex Pedestrian 3 Rail system",
    productNames: ["iFlex Pedestrian Barrier 3 Rail Cold Storage"]
  },
  {
    title: "iFlex Pedestrian 3 Rail Cold Storage - Installation Instructions",
    category: "Pedestrian Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/4bggy4sa/iflex_pedestrian_3_rail_barrier_v2.pdf",
    description: "Installation guide for cold storage pedestrian barrier system",
    productNames: ["iFlex Pedestrian Barrier 3 Rail Cold Storage"]
  },
  {
    title: "iFlex Pedestrian 3 Rail Cold Storage - Installation Video",
    category: "Pedestrian Guardrails",
    resourceType: "Video Guides",
    fileUrl: "https://youtu.be/7Q3P30hdjds",
    description: "Video guide for cold storage pedestrian barrier installation",
    productNames: ["iFlex Pedestrian Barrier 3 Rail Cold Storage"]
  },
  {
    title: "eFlex Pedestrian 3 Rail - Benefits Sheet",
    category: "Pedestrian Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/g3ygoskj/eflex_pedestrian_3_rail_us.pdf",
    description: "Benefits and specifications for eFlex Pedestrian 3 Rail guardrail",
    productNames: ["eFlex Pedestrian 3 Rail"]
  },
  {
    title: "eFlex Pedestrian 3 Rail - Installation Instructions",
    category: "Pedestrian Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/dofgrqbn/eflex_3railpedestrianbarrier_v2.pdf",
    description: "Installation guide for eFlex Pedestrian 3 Rail barrier",
    productNames: ["eFlex Pedestrian 3 Rail"]
  },
  {
    title: "eFlex Pedestrian 3 Rail - Installation Video",
    category: "Pedestrian Guardrails",
    resourceType: "Video Guides",
    fileUrl: "https://youtu.be/emzIVpZ3pNI",
    description: "Video tutorial for eFlex Pedestrian 3 Rail installation",
    productNames: ["eFlex Pedestrian 3 Rail"]
  },

  // Traffic Guardrails - mFlex Series
  {
    title: "mFlex Single Traffic Ground - Benefits Sheet",
    category: "Traffic Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/unfpb4vj/mflex_single_traffic_ground_level_us.pdf",
    description: "Specifications for mFlex Single Traffic Ground Level guardrail",
    productNames: ["mFlex Single Traffic Ground"]
  },
  {
    title: "mFlex Single Traffic Ground - Installation Instructions",
    category: "Traffic Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/g5moupnb/mflex_ground_traffic_barrier_v2.pdf",
    description: "Installation guide for mFlex ground level traffic barrier",
    productNames: ["mFlex Single Traffic Ground"]
  },
  {
    title: "mFlex Single Traffic Ground - Installation Video",
    category: "Traffic Guardrails",
    resourceType: "Video Guides",
    fileUrl: "https://youtu.be/bJCzL2zIosI",
    description: "Video guide for mFlex Single Traffic Ground installation",
    productNames: ["mFlex Single Traffic Ground"]
  },
  {
    title: "mFlex Single Traffic Guardrail - Benefits Sheet",
    category: "Traffic Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/rs2ajzwf/mflex_double_traffic_us.pdf",
    description: "Benefits and specifications for mFlex Single Traffic guardrail",
    productNames: ["mFlex Single Traffic Guardrail"]
  },
  {
    title: "mFlex Single Traffic Guardrail - Installation Instructions",
    category: "Traffic Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/2upkg2ei/mflex_single_traffic_barrier_v2.pdf",
    description: "Installation guide for mFlex Single Traffic barrier",
    productNames: ["mFlex Single Traffic Guardrail"]
  },
  {
    title: "mFlex Single Traffic Guardrail - Installation Video",
    category: "Traffic Guardrails",
    resourceType: "Video Guides",
    fileUrl: "https://youtu.be/xbRReGmSf2A",
    description: "Video tutorial for mFlex Single Traffic guardrail installation",
    productNames: ["mFlex Single Traffic Guardrail"]
  },
  {
    title: "mFlex Double Traffic Guardrail - Benefits Sheet",
    category: "Traffic Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/iwkdgige/mflex_double_traffic_us.pdf",
    description: "Specifications for mFlex Double Traffic guardrail system",
    productNames: ["mFlex Double Traffic Guardrail", "mFlex Double Traffic Barrier"]
  },
  {
    title: "mFlex Double Traffic Guardrail - Installation Instructions",
    category: "Traffic Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/quak0adf/mflex_double_traffic_barrier_v2.pdf",
    description: "Installation guide for mFlex Double Traffic barrier",
    productNames: ["mFlex Double Traffic Guardrail", "mFlex Double Traffic Barrier"]
  },
  {
    title: "mFlex Double Traffic Guardrail - Installation Video",
    category: "Traffic Guardrails",
    resourceType: "Video Guides",
    fileUrl: "https://youtu.be/2ww3-Q_Ocv0",
    description: "Video guide for mFlex Double Traffic guardrail installation",
    productNames: ["mFlex Double Traffic Guardrail", "mFlex Double Traffic Barrier"]
  },

  // Traffic Guardrails - iFlex Series
  {
    title: "iFlex Single Traffic Guardrail - Benefits Sheet",
    category: "Traffic Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/2rpbxd34/iflex_single_traffic_guardrail_us.pdf",
    description: "Comprehensive specifications for iFlex Single Traffic guardrail",
    productNames: ["iFlex Single Traffic Guardrail", "iFlex Single Traffic Barrier"]
  },
  {
    title: "iFlex Single Traffic Guardrail - Installation Instructions",
    category: "Traffic Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/5q2aalgc/iflex_single_traffic_barrier_v2.pdf",
    description: "Step-by-step installation guide for iFlex Single Traffic barrier",
    productNames: ["iFlex Single Traffic Guardrail", "iFlex Single Traffic Barrier"]
  },
  {
    title: "iFlex Single Traffic Guardrail - Installation Video",
    category: "Traffic Guardrails",
    resourceType: "Video Guides",
    fileUrl: "https://youtu.be/18zWfav5lKs",
    description: "Video tutorial for iFlex Single Traffic guardrail installation",
    productNames: ["iFlex Single Traffic Guardrail", "iFlex Single Traffic Barrier"]
  },
  {
    title: "iFlex Single Traffic Cold Storage - Benefits Sheet",
    category: "Traffic Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/11030/iflex_single_traffic_guardrail_cold_storage_us.pdf",
    description: "Specifications for cold storage variant of iFlex Single Traffic guardrail",
    productNames: ["iFlex Single Traffic Guardrail Cold Storage"]
  },
  {
    title: "iFlex Single Traffic Cold Storage - Installation Instructions",
    category: "Traffic Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/fqtjtshr/iflex_single_traffic_barrier_v2.pdf",
    description: "Installation guide for iFlex cold storage traffic barrier",
    productNames: ["iFlex Single Traffic Guardrail Cold Storage"]
  },
  {
    title: "iFlex Single Traffic Cold Storage - Installation Video",
    category: "Traffic Guardrails",
    resourceType: "Video Guides",
    fileUrl: "https://youtu.be/18zWfav5lKs",
    description: "Video guide for cold storage traffic barrier installation",
    productNames: ["iFlex Single Traffic Guardrail Cold Storage"]
  },
  {
    title: "iFlex Double Traffic Guardrail - Benefits Sheet",
    category: "Traffic Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/j1qhye5b/iflex_double_traffic_guardrail_us.pdf",
    description: "Comprehensive specifications for iFlex Double Traffic guardrail system",
    productNames: ["iFlex Double Traffic Guardrail", "iFlex Double Traffic Barrier"]
  },
  {
    title: "iFlex Double Traffic Guardrail - Installation Instructions",
    category: "Traffic Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/jcij4yen/iflex_double_traffic_barrier_v2.pdf",
    description: "Installation guide for iFlex Double Traffic barrier system",
    productNames: ["iFlex Double Traffic Guardrail", "iFlex Double Traffic Barrier"]
  },
  {
    title: "iFlex Double Traffic Guardrail - Installation Video",
    category: "Traffic Guardrails",
    resourceType: "Video Guides",
    fileUrl: "https://youtu.be/23gTgR_mjHQ",
    description: "Video tutorial for iFlex Double Traffic guardrail installation",
    productNames: ["iFlex Double Traffic Guardrail", "iFlex Double Traffic Barrier"]
  },

  // Traffic Guardrails - eFlex Series
  {
    title: "eFlex Single Traffic Guardrail - Benefits Sheet",
    category: "Traffic Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/jdelvqe0/eflex_single_traffic_guardrail_us.pdf",
    description: "Specifications for eFlex Single Traffic guardrail",
    productNames: ["eFlex Single Traffic Guardrail"]
  },
  {
    title: "eFlex Single Traffic Guardrail - Installation Instructions",
    category: "Traffic Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/5shbh4uc/eflex_single_traffic_barrier_v2.pdf",
    description: "Installation guide for eFlex Single Traffic barrier",
    productNames: ["eFlex Single Traffic Guardrail"]
  },
  {
    title: "eFlex Single Traffic Guardrail - Installation Video",
    category: "Traffic Guardrails",
    resourceType: "Video Guides",
    fileUrl: "https://youtu.be/QxGxC4E4-Gw",
    description: "Video tutorial for eFlex Single Traffic guardrail installation",
    productNames: ["eFlex Single Traffic Guardrail"]
  },

  // Parking Lot Guardrails
  {
    title: "iFlex Single Parking Lot Guardrail - Benefits Sheet",
    category: "Parking Lot Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/1sujbsi3/iflex_single_car_park_guardrail_us.pdf",
    description: "Specifications for iFlex Single Parking Lot guardrail",
    productNames: ["iFlex Single Parking Lot Guardrail", "iFlex Single Car Park Barrier"]
  },
  {
    title: "iFlex Single Parking Lot Guardrail - Installation Instructions",
    category: "Parking Lot Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/y23emetk/iflex_single_carparkbarrier_v2.pdf",
    description: "Installation guide for iFlex parking lot barrier",
    productNames: ["iFlex Single Parking Lot Guardrail", "iFlex Single Car Park Barrier"]
  },

  // Atlas Series - Heavy Duty
  {
    title: "Atlas Double Traffic Guardrail - Benefits Sheet",
    category: "Traffic Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/gsged4x3/atlas_double_traffic_guardrail_us.pdf",
    description: "Heavy-duty Atlas Double Traffic guardrail specifications",
    productNames: ["Atlas Double Traffic Guardrail", "Atlas Double Traffic Barrier"]
  },
  {
    title: "Atlas Double Traffic Guardrail - Installation Instructions",
    category: "Traffic Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/qcto1h2q/atlas_double_traffic_v2.pdf",
    description: "Installation guide for Atlas Double Traffic barrier",
    productNames: ["Atlas Double Traffic Guardrail", "Atlas Double Traffic Barrier"]
  },
  {
    title: "Atlas Double Traffic Guardrail - Installation Video",
    category: "Traffic Guardrails",
    resourceType: "Video Guides",
    fileUrl: "https://youtu.be/n3gAC_P3mms",
    description: "Video tutorial for Atlas Double Traffic installation",
    productNames: ["Atlas Double Traffic Guardrail", "Atlas Double Traffic Barrier"]
  },

  // Additional Resources - Gates
  {
    title: "iFlex Swing Gate - Benefits Sheet",
    category: "Gates",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/2jhp1j5y/iflex_swing_gate_us.pdf",
    description: "Specifications for iFlex Swing Gate system",
    productNames: ["iFlex Swing Gate"]
  },
  {
    title: "iFlex Swing Gate - Installation Instructions",
    category: "Gates",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/pxzd0tks/iflex_swing_gate_v2.pdf",
    description: "Installation guide for iFlex Swing Gate",
    productNames: ["iFlex Swing Gate"]
  },
  {
    title: "iFlex Swing Gate - Installation Video",
    category: "Gates",
    resourceType: "Video Guides",
    fileUrl: "https://youtu.be/6lhRNxdLlTs",
    description: "Video guide for iFlex Swing Gate installation",
    productNames: ["iFlex Swing Gate"]
  },

  // Column Guards
  {
    title: "iFlex Column Guard - Benefits Sheet",
    category: "Column Guards",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/0pujxgyv/iflex_column_guard_us.pdf",
    description: "Specifications for iFlex Column Guard protection system",
    productNames: ["iFlex Column Guard"]
  },
  {
    title: "iFlex Column Guard - Installation Instructions",
    category: "Column Guards",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/2mdjpbkw/iflex_column_guard_v2.pdf",
    description: "Installation guide for iFlex Column Guard",
    productNames: ["iFlex Column Guard"]
  },
  {
    title: "iFlex Column Guard - Installation Video",
    category: "Column Guards",
    resourceType: "Video Guides",
    fileUrl: "https://youtu.be/N8YgGx_Kfos",
    description: "Video tutorial for iFlex Column Guard installation",
    productNames: ["iFlex Column Guard"]
  },

  // Bollards
  {
    title: "iFlex Bollard - Benefits Sheet",
    category: "Bollards",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/nnrpcdgs/iflex_bollard_us.pdf",
    description: "Specifications for iFlex Bollard system",
    productNames: ["iFlex Bollard"]
  },
  {
    title: "iFlex Bollard - Installation Instructions",
    category: "Bollards",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/rhtccvnh/iflex_bollard_v2.pdf",
    description: "Installation guide for iFlex Bollard",
    productNames: ["iFlex Bollard"]
  },
  {
    title: "iFlex Bollard - Installation Video",
    category: "Bollards",
    resourceType: "Video Guides",
    fileUrl: "https://youtu.be/L1vMJtgQvHU",
    description: "Video guide for iFlex Bollard installation",
    productNames: ["iFlex Bollard"]
  },
  {
    title: "iFlex Cold Storage Bollard - Benefits Sheet",
    category: "Bollards",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/xm1j3x03/iflex_cold_storage_bollard_us.pdf",
    description: "Specifications for cold storage bollard system",
    productNames: ["iFlex Cold Storage Bollard"]
  },

  // RackEnd Barriers
  {
    title: "iFlex RackEnd Barrier - Benefits Sheet",
    category: "RackEnd Barriers",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/pqulvhcu/iflex_rackend_us.pdf",
    description: "Specifications for iFlex RackEnd protection barrier",
    productNames: ["iFlex RackEnd Barrier", "iFlex RackGuard"]
  },
  {
    title: "iFlex RackEnd Barrier - Installation Instructions",
    category: "RackEnd Barriers",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/4k3jvdzp/iflex_rackend_v2.pdf",
    description: "Installation guide for iFlex RackEnd barrier",
    productNames: ["iFlex RackEnd Barrier", "iFlex RackGuard"]
  },
  {
    title: "iFlex RackEnd Barrier - Installation Video",
    category: "RackEnd Barriers",
    resourceType: "Video Guides",
    fileUrl: "https://youtu.be/K5EvG6v6XKk",
    description: "Video tutorial for iFlex RackEnd installation",
    productNames: ["iFlex RackEnd Barrier", "iFlex RackGuard"]
  },

  // Rack Leg Protectors
  {
    title: "Rack Leg Protector - Benefits Sheet",
    category: "Rack Leg Protectors",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/uigmbbpr/rack_leg_protector_us.pdf",
    description: "Specifications for Rack Leg Protector system",
    productNames: ["Rack Leg Protector"]
  },
  {
    title: "Rack Leg Protector - Installation Instructions",
    category: "Rack Leg Protectors",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/ufhpxsyc/rack_leg_protector_v2.pdf",
    description: "Installation guide for Rack Leg Protector",
    productNames: ["Rack Leg Protector"]
  },

  // Wall Guards
  {
    title: "Wall Guard - Benefits Sheet",
    category: "Wall Guards",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/z0vpqytj/wall_guard_us.pdf",
    description: "Specifications for Wall Guard protection system",
    productNames: ["Wall Guard"]
  },
  {
    title: "Wall Guard - Installation Instructions",
    category: "Wall Guards",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/rpgf1xeh/wall_guard_v2.pdf",
    description: "Installation guide for Wall Guard",
    productNames: ["Wall Guard"]
  },

  // Height Restrictors
  {
    title: "iFlex Height Restrictor - Benefits Sheet",
    category: "Height Restrictors",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/mvjpmsns/iflex_height_restrictor_us.pdf",
    description: "Specifications for iFlex Height Restrictor system",
    productNames: ["iFlex Height Restrictor"]
  },
  {
    title: "iFlex Height Restrictor - Installation Instructions",
    category: "Height Restrictors",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/j4wf2w3c/iflex_height_restrictor_v2.pdf",
    description: "Installation guide for iFlex Height Restrictor",
    productNames: ["iFlex Height Restrictor"]
  },
  {
    title: "iFlex Height Restrictor - Installation Video",
    category: "Height Restrictors",
    resourceType: "Video Guides",
    fileUrl: "https://youtu.be/SLjCkY35M0Q",
    description: "Video guide for iFlex Height Restrictor installation",
    productNames: ["iFlex Height Restrictor"]
  },

  // Dock Protection
  {
    title: "Dock Buffer - Benefits Sheet",
    category: "Dock Buffers",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/1fijpoxb/dock_buffer_us.pdf",
    description: "Specifications for Dock Buffer protection system",
    productNames: ["Dock Buffer"]
  },
  {
    title: "Dock Buffer - Installation Instructions",
    category: "Dock Buffers",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/z2kne1zc/dock_buffer_v2.pdf",
    description: "Installation guide for Dock Buffer",
    productNames: ["Dock Buffer"]
  },
  {
    title: "Dock Gate - Benefits Sheet",
    category: "Dock Gates",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/0hxh15jj/dock_gate_us.pdf",
    description: "Specifications for Dock Gate system",
    productNames: ["Dock Gate"]
  },
  {
    title: "Dock Gate - Installation Instructions",
    category: "Dock Gates",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/xnqhqxor/dock_gate_v2.pdf",
    description: "Installation guide for Dock Gate",
    productNames: ["Dock Gate"]
  },

  // Topple Barriers
  {
    title: "Topple Barrier - Benefits Sheet",
    category: "Topple Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/1wjlj2yt/topple_barrier_us.pdf",
    description: "Specifications for Topple Barrier system",
    productNames: ["Topple Barrier", "HD Topple Barrier"]
  },
  {
    title: "Topple Barrier - Installation Instructions",
    category: "Topple Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/bqnpvdsg/topple_barrier_v2.pdf",
    description: "Installation guide for Topple Barrier",
    productNames: ["Topple Barrier", "HD Topple Barrier"]
  },

  // Kerb Barriers
  {
    title: "Kerb Barrier - Benefits Sheet",
    category: "Kerb Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/5vhhyzqp/kerb_barrier_us.pdf",
    description: "Specifications for Kerb Barrier system",
    productNames: ["Kerb Barrier", "Kerb Rail"]
  },
  {
    title: "Kerb Barrier - Installation Instructions",
    category: "Kerb Guardrails",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/q1qdezq5/kerb_barrier_v2.pdf",
    description: "Installation guide for Kerb Barrier",
    productNames: ["Kerb Barrier", "Kerb Rail"]
  },

  // RackEye Monitoring System
  {
    title: "RackEye Monitoring System - Technical Overview",
    category: "RackEye™",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/4zvpmnxw/rackeye_technical_overview_us.pdf",
    description: "Complete technical specifications for RackEye monitoring system",
    productNames: ["RackEye™", "RackEye Monitoring"]
  },
  {
    title: "RackEye Installation Guide",
    category: "RackEye™",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/hxyhk5mg/rackeye_installation_guide_v2.pdf",
    description: "Comprehensive installation guide for RackEye monitoring system",
    productNames: ["RackEye™", "RackEye Monitoring"]
  },
  {
    title: "RackEye User Manual",
    category: "RackEye™",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/p2wddx3n/rackeye_user_manual_us.pdf",
    description: "Complete user manual for RackEye monitoring system",
    productNames: ["RackEye™", "RackEye Monitoring"]
  },

  // Additional Specialized Products
  {
    title: "FlexiShield Column Guard - Technical Datasheet",
    category: "Column Guards",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/gqtlp4nk/flexishield_column_guard_datasheet.pdf",
    description: "Technical specifications for FlexiShield Column Guard",
    productNames: ["FlexiShield Column Guard"]
  },
  {
    title: "FlexiShield Corner Guard - Technical Datasheet",
    category: "Wall Guards",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/wxcjmzvp/flexishield_corner_guard_datasheet.pdf",
    description: "Technical specifications for FlexiShield Corner Guard",
    productNames: ["FlexiShield Corner Guard"]
  },
  {
    title: "ForkGuard - Technical Specifications",
    category: "Rack Leg Protectors",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/nqhf3kpt/forkguard_technical_specs.pdf",
    description: "Comprehensive specifications for ForkGuard protection system",
    productNames: ["ForkGuard"]
  },
  {
    title: "HD ForkGuard - Heavy Duty Specifications",
    category: "Rack Leg Protectors",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/yx2lchmw/hd_forkguard_specifications.pdf",
    description: "Heavy-duty ForkGuard technical specifications",
    productNames: ["HD ForkGuard"]
  },
  {
    title: "Monoplex Bollard - Product Specifications",
    category: "Bollards",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/kjhdx5vn/monoplex_bollard_specifications.pdf",
    description: "Technical specifications for Monoplex Bollard series",
    productNames: ["Monoplex Bollard"]
  },
  {
    title: "CoachStop Vehicle Barrier - Technical Data",
    category: "Traffic Guardrails",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/2vqp5rtj/coachstop_technical_data.pdf",
    description: "Technical specifications for CoachStop vehicle barrier",
    productNames: ["CoachStop"]
  },
  {
    title: "AlarmBar Warning System - Technical Overview",
    category: "Safety Signs",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/lkm3x9pq/alarmbar_technical_overview.pdf",
    description: "Technical specifications for AlarmBar warning system",
    productNames: ["AlarmBar"]
  },

  // General Documentation
  {
    title: "A-SAFE Product Catalog - Complete Guide",
    category: "General",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/catalog/asafe_complete_product_catalog_us.pdf",
    description: "Complete A-SAFE product catalog with all specifications",
    productNames: []
  },
  {
    title: "PAS 13:2017 Compliance Guide",
    category: "General",
    resourceType: "Certificates",
    fileUrl: "https://webcdn.asafe.com/media/compliance/pas13_2017_compliance_guide.pdf",
    description: "Guide to PAS 13:2017 British Standard compliance for safety barriers",
    productNames: []
  },
  {
    title: "Installation Best Practices Manual",
    category: "General",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/guides/installation_best_practices_manual.pdf",
    description: "Comprehensive best practices for installing A-SAFE barrier systems",
    productNames: []
  },
  {
    title: "Cold Storage Solutions Guide",
    category: "General",
    resourceType: "Technical Specifications",
    fileUrl: "https://webcdn.asafe.com/media/guides/cold_storage_solutions_guide.pdf",
    description: "Complete guide to A-SAFE cold storage barrier solutions",
    productNames: []
  },
  {
    title: "Maintenance and Care Guidelines",
    category: "General",
    resourceType: "Installation Guides",
    fileUrl: "https://webcdn.asafe.com/media/guides/maintenance_care_guidelines.pdf",
    description: "Guidelines for maintaining and caring for A-SAFE barrier systems",
    productNames: []
  }
];

async function importAllResources() {
  console.log("Starting comprehensive resource import...");
  
  let totalAdded = 0;
  let totalUpdated = 0;
  let totalSkipped = 0;

  // First, extract and add all technical sheets from products
  console.log("\n1. Extracting technical sheets from products...");
  const allProducts = await db.select().from(products);
  
  for (const product of allProducts) {
    if (product.technicalSheetUrl) {
      // Check if this resource already exists
      const existingResource = await db
        .select()
        .from(resources)
        .where(eq(resources.fileUrl, product.technicalSheetUrl))
        .limit(1);

      if (existingResource.length === 0) {
        // Determine resource type based on product category
        let category = product.category || "General";
        // Capitalize category properly
        category = category.split('-').map(word => 
          word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' ');

        await db.insert(resources).values({
          title: `${product.name} - Technical Datasheet`,
          category: category,
          resourceType: "Technical Specifications",
          description: `Technical specifications and datasheet for ${product.name}`,
          fileUrl: product.technicalSheetUrl,
          fileType: "pdf",
          isActive: true
        });
        totalAdded++;
        console.log(`  Added: ${product.name} technical sheet`);
      } else {
        totalSkipped++;
      }
    }
  }

  // Second, add all resources from A-SAFE website
  console.log("\n2. Adding resources from A-SAFE technical downloads page...");
  
  for (const resource of asafeResources) {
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
      // Update existing resource if needed
      if (existingResource[0].resourceType !== resource.resourceType) {
        await db
          .update(resources)
          .set({ resourceType: resource.resourceType })
          .where(eq(resources.id, existingResource[0].id));
        totalUpdated++;
        console.log(`  Updated: ${resource.title}`);
      } else {
        totalSkipped++;
      }
    }
  }

  console.log("\n=== Import Complete ===");
  console.log(`Total resources added: ${totalAdded}`);
  console.log(`Total resources updated: ${totalUpdated}`);
  console.log(`Total resources skipped (already exist): ${totalSkipped}`);
  
  // Final count
  const finalCount = await db.select().from(resources);
  console.log(`\nTotal resources in database: ${finalCount.length}`);
}

// Run the import
importAllResources()
  .then(() => {
    console.log("\nResource import completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Error during resource import:", error);
    process.exit(1);
  });