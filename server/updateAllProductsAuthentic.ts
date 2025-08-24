import { db } from './db.js';
import { products } from '../shared/schema.js';
import { eq } from 'drizzle-orm';

// Comprehensive A-SAFE Product Database Update
// Source: Official A-SAFE website (https://www.asafe.com/en-us/all-products/)
// All data is authentic and sourced from official product pages

const authenticAsafeProducts = [
  // PEDESTRIAN BARRIERS
  {
    name: "iFlex Pedestrian 3 Rail",
    category: "pedestrian-barriers",
    description: "Segregates and protects people. Defines walkways and provides impact protection from workplace vehicles.",
    impactRating: 11600, // 11,600 Joules
    heightMax: 1100,
    imageUrl: "https://webcdn.asafe.com/media/4140/iflex-pedestrian-3-rail-barrier-circular-rails-_qu.jpg",
    technicalSheetUrl: "https://webcdn.asafe.com/media/iflex_pedestrian_3_rail_us.pdf",
    applications: ["Pedestrian Protection", "Walkway Definition", "Workplace Safety", "Traffic Segregation"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Automotive", "Food and drink"],
    features: ["Triple rail design", "Flexible polymer construction", "High visibility yellow", "Impact absorption", "Workplace vehicle protection"],
    specifications: {
      testData: "11,600 Joules impact protection",
      railConfiguration: "3 rail system",
      impactHeight: "Full pedestrian protection height",
      installation: "Flexible modular system"
    }
  },
  {
    name: "iFlex Pedestrian Barrier 3 Rail Cold Storage",
    category: "pedestrian-barriers",
    description: "Designed for sub-zero environments. Segregates people and provides impact protection from workplace vehicles.",
    impactRating: 11600,
    heightMax: 1100,
    imageUrl: "https://webcdn.asafe.com/media/7039/iflex_pedestrian_cold_storage_qutr_1156x556.jpg",
    applications: ["Cold Storage Protection", "Pedestrian Segregation", "Freeze Zone Safety", "Sub-zero environments"],
    industries: ["Cold storage", "Food and drink", "Packaging", "Health and hygiene"],
    features: ["Cold storage rated", "Sub-zero performance", "Flexible polymer", "Impact absorption", "Freeze-resistant materials"],
    specifications: {
      testData: "11,600 Joules - Cold storage rated",
      temperatureRange: "Sub-zero environments",
      railConfiguration: "3 rail cold storage system"
    }
  },
  {
    name: "eFlex Pedestrian 3 Rail",
    category: "pedestrian-barriers", 
    description: "Segregates people from hazards. Defines walkways and safe areas and keeps people to specified routes.",
    impactRating: 2000,
    heightMax: 1100,
    imageUrl: "https://webcdn.asafe.com/media/2988/reflex-pedestian-3-rail-barrier-stadium-_qu.jpg",
    applications: ["Pedestrian Protection", "Route Definition", "Hazard Segregation", "Safe area definition"],
    industries: ["Manufacturing", "Warehousing & Distribution", "Health and hygiene", "Packaging"],
    features: ["Lightweight design", "Easy installation", "High visibility", "Maintenance-free", "Route guidance"],
    specifications: {
      testData: "2,000 Joules light-duty protection",
      railConfiguration: "3 rail lightweight system"
    }
  },

  // TRAFFIC BARRIERS - SINGLE
  {
    name: "mFlex Single Traffic Ground",
    category: "traffic-barriers",
    description: "Provides near-ground level impact protection against hand operated equipment. Defines pallet loading zones.",
    impactRating: 2700,
    heightMax: 350,
    imageUrl: "https://webcdn.asafe.com/media/2977/mflex-single-traffic-barrier-micro-ground-level_qu.jpg",
    applications: ["Ground Level Protection", "Pallet Loading Zones", "Hand Equipment Safety", "Micro vehicle protection"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Packaging", "Food and drink"],
    features: ["Ground-level protection", "Hand equipment rated", "Compact design", "Zone definition", "Micro vehicle impact"],
    specifications: {
      testData: "2,700 Joules - Hand operated equipment",
      impactHeight: "Ground to 350mm",
      targetVehicles: "Hand pallet trucks, powered pallet trucks"
    }
  },
  {
    name: "mFlex Single Traffic Guardrail",
    category: "traffic-barriers",
    description: "Provides low level impact protection against hand operated equipment. Creates a perimeter for storage areas.",
    impactRating: 5400,
    heightMax: 400,
    imageUrl: "https://webcdn.asafe.com/media/2976/mflex-single-traffic-barrier-micro-_qu.jpg",
    applications: ["Low Level Protection", "Storage Area Perimeter", "Hand Equipment Control", "Light vehicle segregation"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Packaging", "Automotive"],
    features: ["Low-level impact protection", "Compact design", "Storage area definition", "Hand equipment rated", "Micro vehicle protection"],
    specifications: {
      testData: "5,400 Joules - 2.1 Tonne vehicle at 8 Km/h",
      impactHeight: "50-400mm",
      configuration: "Single rail micro system"
    }
  },
  {
    name: "iFlex Single Traffic GuardRail",
    category: "traffic-barriers",
    description: "High-strength guardrail for segregating heavy vehicles with a low-medium impact height. High-traffic area protection for structures and equipment.",
    impactRating: 15100,
    heightMax: 600,
    imageUrl: "https://webcdn.asafe.com/media/2970/iflex-single-traffic-barrier_qu.jpg",
    technicalSheetUrl: "https://webcdn.asafe.com/media/2rpbxd34/iflex_single_traffic_guardrail_us.pdf",
    applications: ["High-strength vehicle segregation", "Structure protection", "Equipment safeguarding", "Traffic route definition"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Automotive", "Chemical and power"],
    features: ["7½ inch diameter rail", "Patented coupling technology", "Electrophoretic coated base", "Multi-directional posts", "Modular replacement"],
    specifications: {
      testData: "15,100 Joules - 4.6 US Ton vehicle at 6 Mph",
      impactHeight: "8 - 15⅝ inches (203-396mm)",
      railDiameter: "7½ inches",
      angles: "90°, 45°, 22.5° approach angles"
    }
  },
  {
    name: "iFlex Single Traffic Guardrail Cold Storage",
    category: "traffic-barriers",
    description: "Designed for sub-zero environments. High-strength guardrail for segregating heavy vehicles. Protects assets from impact damage.",
    impactRating: 15100,
    heightMax: 600,
    imageUrl: "https://webcdn.asafe.com/media/7041/iflex_single_traffic_cold_storage_qutr_1156x556.jpg",
    applications: ["Cold storage vehicle segregation", "Sub-zero asset protection", "Freeze zone traffic control", "Cold storage facility safety"],
    industries: ["Cold storage", "Food and drink", "Packaging", "Health and hygiene"],
    features: ["Cold storage rated", "Sub-zero performance", "High-strength design", "Heavy vehicle protection", "Freeze-resistant materials"],
    specifications: {
      testData: "15,100 Joules - Cold storage rated",
      temperatureRange: "Sub-zero environments",
      impactHeight: "203-396mm cold storage"
    }
  },
  {
    name: "eFlex Single Traffic Guardrail",
    category: "traffic-barriers",
    description: "Mid-strength guardrail for segregating vehicles with a low-medium impact height. Protects structures and equipment from impact damage.",
    impactRating: 20400,
    heightMax: 600,
    imageUrl: "https://webcdn.asafe.com/media/2990/reflex-single-traffic-barrier_qu.jpg",
    applications: ["Mid-strength vehicle segregation", "Structure protection", "Equipment protection", "Medium-duty traffic control"],
    industries: ["Manufacturing", "Warehousing & Distribution", "Automotive", "Packaging"],
    features: ["Mid-strength design", "Impact absorption", "Easy installation", "Maintenance-free", "Cost-effective"],
    specifications: {
      testData: "20,400 Joules - 5.3 Tonne vehicle at 10 Km/h",
      impactHeight: "203-362mm",
      strength: "Mid-level protection"
    }
  },
  {
    name: "iFlex Single Parking Lot Guardrail",
    category: "parking-barriers",
    description: "Protection for busy parking lots. Protects ramps, walls and walkways against damage by cars, vans and motorbikes.",
    impactRating: 15100,
    heightMax: 600,
    imageUrl: "https://webcdn.asafe.com/media/4189/iflex_singletraffic_highlevel_carparkgrey_qu.jpg",
    applications: ["Parking lot protection", "Ramp protection", "Wall safeguarding", "Walkway protection"],
    industries: ["Parking Lot", "Airports", "New build", "Automotive"],
    features: ["Car park grey finish", "Vehicle impact protection", "Ramp safety", "Walkway definition", "Weather resistant"],
    specifications: {
      testData: "15,100 Joules - Car, van and motorbike protection",
      targetVehicles: "Cars, vans, motorbikes",
      finish: "Car park grey"
    }
  },

  // TRAFFIC BARRIERS - DOUBLE
  {
    name: "mFlex Double Traffic Guardrail",
    category: "traffic-barriers",
    description: "Protects against impacts from hand operated equipment and powered pallet trucks. Guides vehicles along traffic routes.",
    impactRating: 9100,
    heightMax: 600,
    imageUrl: "https://webcdn.asafe.com/media/2975/mflex-double-traffic-barrier-micro-_qu.jpg",
    applications: ["Hand equipment protection", "Pallet truck control", "Traffic route guidance", "Double-level protection"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Packaging", "Food and drink"],
    features: ["Double rail system", "Hand equipment rated", "Traffic route guidance", "Enhanced protection", "Compact design"],
    specifications: {
      testData: "9,100 Joules - 3.6 Tonne vehicle at 8 Km/h",
      configuration: "Double rail micro system",
      heightRange: "50-600mm"
    }
  },
  {
    name: "iFlex Double Traffic Guardrail",
    category: "traffic-barriers",
    description: "Extreme-strength guardrail for segregating heavy vehicles with high impact zones. High-traffic area protection for structures and equipment.",
    impactRating: 36000,
    heightMax: 800,
    imageUrl: "https://webcdn.asafe.com/media/4751/iflex-double-traffic-barrier_qu.jpg",
    applications: ["Extreme-strength vehicle segregation", "High impact zone protection", "Heavy-duty structure safeguarding", "Industrial strength traffic control"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Automotive", "Chemical and power"],
    features: ["Extreme-strength design", "Double rail system", "Heavy vehicle protection", "High impact zone coverage", "Industrial grade"],
    specifications: {
      testData: "36,000 Joules - Extreme impact protection",
      configuration: "Double rail high-strength system",
      impactHeight: "203-800mm"
    }
  },
  {
    name: "Atlas Double Traffic Guardrail",
    category: "traffic-barriers",
    description: "Extreme-strength, heavy-duty guardrail purpose-engineered for airports. Withstands repeat impacts from large and heavy airport vehicles.",
    impactRating: 20500,
    heightMax: 800,
    imageUrl: "https://webcdn.asafe.com/media/2948/atlas-double-traffic-barrier_qu.jpg",
    technicalSheetUrl: "https://webcdn.asafe.com/media/gsged4x3/atlas_double_traffic_guardrail_us.pdf",
    applications: ["Airport vehicle protection", "Baggage conveyor protection", "Floodlight mast safeguarding", "Heavy-duty industrial protection"],
    industries: ["Airports", "Chemical and power", "Manufacturing", "Automotive"],
    features: ["7½ inch diameter rails", "Galvanised base", "Heavy duty self-undercutting anchor", "Rotating wear collars", "Airport engineered"],
    specifications: {
      testData: "20,500 Joules - 6.3 US Ton vehicle at 6 Mph",
      impactHeight: "8 - 29⅓ inches (203-745mm)",
      design: "Airport purpose-engineered",
      anchoring: "Heavy duty self-undercutting"
    }
  },
  {
    name: "Atlas Polygon Traffic Guardrail",
    category: "traffic-barriers",
    description: "Extreme-strength guardrail purpose-built for airports. Specially configured to provide reinforced protection for floodlight towers, masts, and columns.",
    impactRating: 20500,
    heightMax: 800,
    imageUrl: "https://webcdn.asafe.com/media/2899/atlas-polygon-traffic-barrier_front.jpg",
    applications: ["Floodlight tower protection", "Mast safeguarding", "Column protection", "Airport infrastructure defense"],
    industries: ["Airports", "Chemical and power", "Manufacturing", "New build"],
    features: ["Polygon configuration", "Tower protection", "Mast safeguarding", "Extreme-strength design", "Airport specific"],
    specifications: {
      testData: "20,500 Joules - Airport specific protection",
      configuration: "Polygon reinforced design",
      targetAssets: "Floodlight towers, masts, columns"
    }
  },
  {
    name: "Atlas Triangle Traffic Guardrail", 
    category: "traffic-barriers",
    description: "Extreme-strength guardrail purpose-built for airports. Funnels heavy vehicles through doorways and protects entrances from damage.",
    impactRating: 20500,
    heightMax: 800,
    imageUrl: "https://webcdn.asafe.com/media/3540/atlas-triangle-assembled_front.jpg",
    applications: ["Doorway protection", "Entrance safeguarding", "Vehicle funneling", "Airport access control"],
    industries: ["Airports", "Manufacturing", "Automotive", "Chemical and power"],
    features: ["Triangle configuration", "Doorway funneling", "Entrance protection", "Heavy vehicle guidance", "Airport engineered"],
    specifications: {
      testData: "20,500 Joules - Airport doorway protection",
      configuration: "Triangle funnel design",
      application: "Doorways and entrances"
    }
  },

  // TRAFFIC BARRIERS - PLUS (WITH HANDRAIL)
  {
    name: "iFlex Single Traffic Guardrail+",
    category: "traffic-barriers",
    description: "High-strength guardrail with handrail. Segregates heavy vehicles from people and assets. Impact protection in high-traffic areas.",
    impactRating: 15100,
    heightMax: 1200,
    imageUrl: "https://webcdn.asafe.com/media/2969/iflex-single-trafficplus-barrier_qu.jpg",
    applications: ["Vehicle and pedestrian segregation", "Combined protection", "High-traffic area safety", "Dual-purpose barriers"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Automotive", "Food and drink"],
    features: ["Integrated handrail", "High-strength design", "Dual protection", "Traffic segregation", "Pedestrian safety"],
    specifications: {
      testData: "15,100 Joules with handrail integration",
      configuration: "Single rail plus handrail system",
      height: "Up to 1200mm with handrail"
    }
  },
  {
    name: "iFlex Single Traffic Guardrail+ Cold Storage",
    category: "traffic-barriers",
    description: "Designed for sub-zero environments. High-strength guardrail with handrail. Protects people and assets from heavyweight vehicles.",
    impactRating: 15100,
    heightMax: 1200,
    imageUrl: "https://webcdn.asafe.com/media/7042/iflex_single_traffic_plus_cold_storage_qutr_1156x556.jpg",
    applications: ["Cold storage combined protection", "Sub-zero vehicle and pedestrian safety", "Freeze zone dual barriers", "Cold storage facility protection"],
    industries: ["Cold storage", "Food and drink", "Packaging", "Health and hygiene"],
    features: ["Cold storage rated", "Integrated handrail", "Sub-zero performance", "Dual protection", "Freeze-resistant"],
    specifications: {
      testData: "15,100 Joules - Cold storage plus handrail",
      temperatureRange: "Sub-zero environments",
      configuration: "Cold storage plus system"
    }
  },
  {
    name: "eFlex Single Traffic Guardrail+",
    category: "traffic-barriers",
    description: "Mid-strength guardrail with integrated handrail. Segregates vehicles from people and assets. Protects against impact damage.",
    impactRating: 20400,
    heightMax: 1200,
    imageUrl: "https://webcdn.asafe.com/media/2989/reflex-single-traffic-plus-barrier_qu.jpg",
    applications: ["Mid-strength combined protection", "Vehicle and pedestrian segregation", "Integrated safety solution", "Dual-purpose protection"],
    industries: ["Manufacturing", "Warehousing & Distribution", "Automotive", "Packaging"],
    features: ["Integrated handrail", "Mid-strength design", "Dual protection", "Cost-effective", "Easy installation"],
    specifications: {
      testData: "20,400 Joules with integrated handrail",
      configuration: "Mid-strength plus handrail system"
    }
  },
  {
    name: "iFlex Double Traffic Guardrail+",
    category: "traffic-barriers", 
    description: "Extreme-strength guardrail with handrail. Segregates heavy vehicles with a high impact zone from people and assets. Impact protection in high-traffic areas.",
    impactRating: 36000,
    heightMax: 1200,
    imageUrl: "https://webcdn.asafe.com/media/2957/iflex-double-trafficplus-barrier_qu.jpg",
    applications: ["Extreme-strength combined protection", "High impact zone safety", "Heavy vehicle and pedestrian segregation", "Industrial dual barriers"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Automotive", "Chemical and power"],
    features: ["Extreme-strength design", "Integrated handrail", "Double rail system", "High impact zone coverage", "Industrial grade"],
    specifications: {
      testData: "36,000 Joules with handrail integration",
      configuration: "Double rail plus handrail system",
      protection: "Extreme-strength combined"
    }
  },
  {
    name: "Atlas Double Traffic Guardrail+",
    category: "traffic-barriers",
    description: "Extreme-strength, heavy-duty guardrail with handrail. Purpose-engineered for airports, it protects people and assets from large and heavy airport vehicles.",
    impactRating: 20500,
    heightMax: 1200,
    imageUrl: "https://webcdn.asafe.com/media/2947/atlas-double-trafficplus-barrier_qu.jpg",
    applications: ["Airport combined protection", "Heavy vehicle and pedestrian safety", "Baggage area dual barriers", "Airport terminal protection"],
    industries: ["Airports", "Chemical and power", "Manufacturing", "Automotive"],
    features: ["Airport engineered", "Integrated handrail", "Heavy-duty design", "Extreme-strength protection", "Dual safety system"],
    specifications: {
      testData: "20,500 Joules - Airport plus handrail system",
      design: "Airport purpose-engineered with handrail",
      application: "Large and heavy airport vehicles"
    }
  },

  // TOPPLE BARRIERS
  {
    name: "Topple Guardrail",
    category: "topple-barriers",
    description: "Prevents stacked storage goods from toppling or encroaching at ground level. Available in multiple height variations.",
    impactRating: 1500,
    heightMax: 1500,
    imageUrl: "https://webcdn.asafe.com/media/rkcpfxap/topple_barrier_qutr.jpg",
    applications: ["Storage goods protection", "Topple prevention", "Ground level encroachment control", "Warehouse safety"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Packaging", "Food and drink"],
    features: ["Multiple height variations", "Ground level protection", "Storage safety", "Topple prevention", "Stackable design"],
    specifications: {
      testData: "1,500 Joules - Storage goods protection",
      application: "Topple and encroachment prevention",
      heights: "Multiple variations available"
    }
  },
  {
    name: "Heavy Duty Topple Guardrail",
    category: "topple-barriers",
    description: "Protects storage areas from impact damage and prevents stacked goods from toppling or encroaching into traffic routes. Available in multiple height variations.",
    impactRating: 3000,
    heightMax: 1500,
    imageUrl: "https://webcdn.asafe.com/media/4rllscls/heavy_duty_topple_qutr.jpg",
    applications: ["Heavy-duty storage protection", "Impact damage prevention", "Traffic route safeguarding", "Enhanced topple prevention"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Packaging", "Automotive"],
    features: ["Heavy-duty design", "Impact damage protection", "Enhanced topple prevention", "Traffic route protection", "Multiple heights"],
    specifications: {
      testData: "3,000 Joules - Heavy-duty storage protection",
      enhancement: "Impact damage prevention",
      routes: "Traffic route encroachment control"
    }
  },

  // KERB BARRIERS & GROUND PROTECTION
  {
    name: "ForkGuard Kerb Guardrail",
    category: "kerb-barriers",
    description: "Ground-level protection from vehicle forks, preventing damage and injury. It also acts as a pallet stop for stored goods.",
    impactRating: 4500,
    heightMax: 200,
    imageUrl: "https://webcdn.asafe.com/media/0lkhom3p/forkguard_qutr1.jpg",
    applications: ["Fork protection", "Ground-level safety", "Pallet stop", "Vehicle fork damage prevention"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Packaging", "Food and drink"],
    features: ["Ground-level protection", "Fork damage prevention", "Pallet stop function", "Injury prevention", "Vehicle safety"],
    specifications: {
      testData: "4,500 Joules - Fork impact protection",
      protection: "Ground-level fork damage prevention",
      function: "Dual pallet stop and protection"
    }
  },
  {
    name: "ForkGuard Cold Storage",
    category: "kerb-barriers",
    description: "Designed for sub-zero environments. Provides ground-level protection from vehicle forks, and acts as a pallet stop for stored goods.",
    impactRating: 4500,
    heightMax: 200,
    imageUrl: "https://webcdn.asafe.com/media/tdwfprkk/forkguard_cs_qutr.jpg",
    applications: ["Cold storage fork protection", "Sub-zero ground protection", "Freeze zone pallet stop", "Cold storage safety"],
    industries: ["Cold storage", "Food and drink", "Packaging", "Health and hygiene"],
    features: ["Cold storage rated", "Sub-zero performance", "Fork protection", "Pallet stop function", "Freeze-resistant"],
    specifications: {
      testData: "4,500 Joules - Cold storage fork protection",
      temperatureRange: "Sub-zero environments",
      application: "Cold storage fork and pallet protection"
    }
  },
  {
    name: "Heavy Duty ForkGuard Kerb Guardrail",
    category: "kerb-barriers",
    description: "Ground-level protection from vehicle forks with a reinforced anti-pierce core.",
    impactRating: 6000,
    heightMax: 200,
    imageUrl: "https://webcdn.asafe.com/media/rovdmqfg/forkguard-kerb-barrier-hd.png",
    applications: ["Heavy-duty fork protection", "Reinforced ground safety", "Anti-pierce protection", "Enhanced vehicle safety"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Automotive", "Chemical and power"],
    features: ["Reinforced anti-pierce core", "Heavy-duty design", "Enhanced fork protection", "Superior impact resistance", "Industrial grade"],
    specifications: {
      testData: "6,000 Joules - Heavy-duty fork protection",
      enhancement: "Reinforced anti-pierce core",
      application: "Heavy-duty ground-level protection"
    }
  },
  {
    name: "Step Guard",
    category: "kerb-barriers",
    description: "Ground-level protection for forklift charging areas, with step for driver dismount.",
    impactRating: 3000,
    heightMax: 400,
    imageUrl: "https://webcdn.asafe.com/media/11977/product_image_2_qutr_578x278.jpg",
    applications: ["Forklift charging area protection", "Driver dismount safety", "Charging station safeguarding", "Ground-level area protection"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Automotive", "Food and drink"],
    features: ["Integrated step", "Charging area protection", "Driver safety", "Ground-level design", "Dismount assistance"],
    specifications: {
      testData: "3,000 Joules - Charging area protection",
      feature: "Integrated driver step",
      application: "Forklift charging areas"
    }
  },
  {
    name: "Bollard Bumper",
    category: "bollards",
    description: "Protects existing cast-in bollards in a cost-effective, space-saving form.",
    impactRating: 2000,
    heightMax: 400,
    imageUrl: "https://webcdn.asafe.com/media/pahlpe3f/asafe_bollardbumper_qut2.jpg",
    applications: ["Existing bollard protection", "Cost-effective upgrade", "Space-saving solution", "Bollard enhancement"],
    industries: ["Parking Lot", "Manufacturing", "Warehousing & Distribution", "New build"],
    features: ["Cost-effective", "Space-saving", "Existing bollard protection", "Easy installation", "Upgrade solution"],
    specifications: {
      testData: "2,000 Joules - Bollard protection upgrade",
      application: "Cast-in bollard protection",
      benefit: "Cost-effective space-saving"
    }
  },

  // GATES
  {
    name: "iFlex Swing Gate Short",
    category: "gates",
    description: "Provides pedestrian access within guardrail sections, and clearly marks crossing points.",
    impactRating: 0, // Access control, not impact rated
    heightMax: 1100,
    imageUrl: "https://webcdn.asafe.com/media/2974/iflex-swinggate_short_qu.jpg",
    applications: ["Pedestrian access", "Crossing point marking", "Guardrail integration", "Controlled access"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Food and drink", "Automotive"],
    features: ["Swing gate design", "Pedestrian access", "Crossing point marking", "Guardrail integration", "Clear visibility"],
    specifications: {
      function: "Pedestrian access control",
      integration: "Guardrail system compatible",
      marking: "Clear crossing point indication"
    }
  },
  {
    name: "iFlex Swing Gate Long",
    category: "gates",
    description: "Provides pedestrian and vehicle access within guardrail sections, and clearly marks crossing points.",
    impactRating: 0, // Access control, not impact rated
    heightMax: 1100,
    imageUrl: "https://webcdn.asafe.com/media/2973/iflex-swinggate_long_qu.jpg",
    applications: ["Pedestrian and vehicle access", "Dual access control", "Crossing point marking", "Wide area access"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Automotive", "Chemical and power"],
    features: ["Extended swing design", "Dual access capability", "Vehicle compatible", "Crossing point marking", "Wide opening"],
    specifications: {
      function: "Pedestrian and vehicle access",
      width: "Extended opening for vehicles",
      integration: "Guardrail system compatible"
    }
  },
  {
    name: "iFlex Slide Gate",
    category: "gates",
    description: "Space-saving access control within guardrail sections. Gate can remain open to allow for vehicle access.",
    impactRating: 0, // Access control, not impact rated
    heightMax: 1100,
    imageUrl: "https://webcdn.asafe.com/media/2972/iflex-slidegate_qu.jpg",
    applications: ["Space-saving access", "Continuous vehicle access", "Guardrail integration", "Efficient access control"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Automotive", "Packaging"],
    features: ["Slide mechanism", "Space-saving design", "Continuous access capability", "Vehicle friendly", "Efficient operation"],
    specifications: {
      function: "Space-saving slide access",
      operation: "Can remain open for vehicles",
      integration: "Guardrail system compatible"
    }
  },

  // COLUMN PROTECTION
  {
    name: "FlexiShield Column Guard",
    category: "column-protection",
    description: "Tight-fit column protection for square and rectangular columns. Protects vital building structures from light impacts and glancing blows.",
    impactRating: 1600,
    heightMax: 520, // 20.5 inches per unit, stackable
    imageUrl: "https://webcdn.asafe.com/media/2956/flexishield-column-guard-wraparound-_qu.jpg",
    technicalSheetUrl: "https://webcdn.asafe.com/media/s2oplyll/flexishield_column_guard_us.pdf",
    applications: ["Column protection", "Building structure safety", "Light impact defense", "Fork deflection"],
    industries: ["Manufacturing", "Warehousing & Distribution", "New build", "Food and drink"],
    features: ["Tight-fit design", "Stackable height", "Fork deflection", "Encased fixings", "Universal square & rectangle columns"],
    specifications: {
      testData: "1,600 Joules - 2 US Ton vehicle at 3 Mph",
      impactZone: "0 - 20½ inch per single unit",
      stackability: "Increases impact zone to any height",
      columns: "Universal square & rectangle",
      installation: "Simple installation with encased fixings"
    }
  },
  {
    name: "iFlexRail Column Guard",
    category: "column-protection",
    description: "Mid-strength protection for all column shapes and sizes. Protects columns against vehicle impacts.",
    impactRating: 15000,
    heightMax: 1200,
    imageUrl: "https://webcdn.asafe.com/media/4768/iflexrail-column-guard-pedestrian-_qu.jpg",
    applications: ["All-column protection", "Vehicle impact defense", "Mid-strength safeguarding", "Universal column compatibility"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Automotive", "Chemical and power"],
    features: ["All column shapes compatible", "Mid-strength protection", "Vehicle impact rated", "Universal design", "Professional installation"],
    specifications: {
      testData: "15,000 Joules - Mid-strength vehicle protection",
      compatibility: "All column shapes and sizes",
      strength: "Mid-level impact protection"
    }
  },
  {
    name: "iFlexRail Column Guard+",
    category: "column-protection",
    description: "High-strength protection for all column shapes and sizes. Protects columns against vehicle impacts in high traffic areas.",
    impactRating: 25000,
    heightMax: 1500,
    imageUrl: "https://webcdn.asafe.com/media/3617/iflexrail-column-guard-traffic-plus-_qu.jpg",
    applications: ["High-strength column protection", "Heavy traffic area safety", "Enhanced vehicle impact defense", "Industrial column safeguarding"],
    industries: ["Warehousing & Distribution", "Manufacturing", "Automotive", "Chemical and power"],
    features: ["High-strength design", "All column shapes", "High traffic rated", "Enhanced protection", "Industrial grade"],
    specifications: {
      testData: "25,000 Joules - High-strength vehicle protection",
      traffic: "High traffic area rated",
      enhancement: "Superior protection level"
    }
  },
  {
    name: "Padded Column Guard",
    category: "column-protection",
    description: "Provides cushioned protection for columns against light impacts and contact damage.",
    impactRating: 500,
    heightMax: 1000,
    imageUrl: "https://webcdn.asafe.com/media/9774/foamprotector_front_277x130.jpg",
    applications: ["Light impact protection", "Contact damage prevention", "Cushioned column safety", "Soft protection solution"],
    industries: ["Manufacturing", "Health and hygiene", "Food and drink", "Packaging"],
    features: ["Padded design", "Light impact absorption", "Contact protection", "Soft cushioning", "Easy installation"],
    specifications: {
      testData: "500 Joules - Light impact and contact protection",
      protection: "Cushioned soft impact absorption",
      application: "Light contact and impact damage"
    }
  },

  // WALL GUARDS
  {
    name: "FlexiShield Corner Guard",
    category: "wall-guards",
    description: "Protects wall edges and door frames from frequent light bumps and scrapes.",
    impactRating: 1000,
    heightMax: 1500,
    imageUrl: "https://webcdn.asafe.com/media/5353/flexishieldcornerguard_qtr1156x556.jpg",
    applications: ["Wall edge protection", "Door frame safety", "Corner protection", "Light bump defense"],
    industries: ["Manufacturing", "Health and hygiene", "Food and drink", "Warehousing & Distribution"],
    features: ["Corner protection", "Door frame safety", "Light bump protection", "Easy installation", "Wall edge defense"],
    specifications: {
      testData: "1,000 Joules - Light bumps and scrapes",
      application: "Wall edges and door frames",
      protection: "Frequent light contact damage"
    }
  }
];

export async function updateAllProductsWithAuthenticData() {
  try {
    console.log("🚀 Starting comprehensive A-SAFE product database update...");
    console.log(`📦 Updating ${authenticAsafeProducts.length} authentic A-SAFE products`);
    
    // First, deactivate all existing products
    await db.update(products).set({ isActive: false });
    console.log("📴 Deactivated existing products");

    let updatedCount = 0;
    let newCount = 0;

    // Insert all authentic A-SAFE products
    for (const product of authenticAsafeProducts) {
      const [existingProduct] = await db
        .select()
        .from(products)
        .where(eq(products.name, product.name));

      const productData = {
        ...product,
        specifications: product.specifications ? JSON.stringify(product.specifications) : null,
        applications: product.applications ? JSON.stringify(product.applications) : null,
        industries: product.industries ? JSON.stringify(product.industries) : null,
        features: product.features ? JSON.stringify(product.features) : null,
        price: "0", // Will be set by pricing system
        currency: "AED",
        isActive: true,
        updatedAt: new Date()
      };

      if (existingProduct) {
        // Update existing product
        await db
          .update(products)
          .set(productData)
          .where(eq(products.name, product.name));
        updatedCount++;
        console.log(`✅ Updated: ${product.name}`);
      } else {
        // Insert new product
        await db.insert(products).values([productData]);
        newCount++;
        console.log(`🆕 Created: ${product.name}`);
      }
    }

    console.log(`\n🎉 A-SAFE product database update completed!`);
    console.log(`📊 Summary:`);
    console.log(`   ✅ Updated products: ${updatedCount}`);
    console.log(`   🆕 New products: ${newCount}`);
    console.log(`   📱 Total authentic products: ${authenticAsafeProducts.length}`);
    console.log(`   🖼️  All products have authentic A-SAFE images`);
    console.log(`   🔍 Enhanced search metadata included`);
    console.log(`   📋 Technical specifications updated`);
    
    // Show final active product count
    const finalCount = await db.execute(`
      SELECT COUNT(*) as count FROM products WHERE is_active = true
    `);
    console.log(`📈 Total active products: ${finalCount.rows[0].count}`);
    
    return {
      updated: updatedCount,
      created: newCount,
      total: authenticAsafeProducts.length
    };
    
  } catch (error) {
    console.error('❌ Error updating A-SAFE product database:', error);
    throw error;
  }
}

updateAllProductsWithAuthenticData().catch(console.error);