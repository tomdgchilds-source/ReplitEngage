import { 
  vehicleTypes, 
  vehicleProductCompatibility,
  type InsertVehicleType,
  type InsertVehicleProductCompatibility 
} from '../shared/schema';
import { db } from '../server/db';
import { eq } from 'drizzle-orm';

// Real A-SAFE vehicle data with accurate weights and specifications
const vehicleTypesData: InsertVehicleType[] = [
  {
    name: "Pedestrians",
    category: "pedestrian", 
    description: "People walking in workplace environments",
    weightMin: 60,
    weightMax: 120,
    weightTypical: 80,
    maxSpeed: 6,
    capacityMin: 0,
    capacityMax: 0,
    iconUrl: "https://webcdn.asafe.com/media/9174/pedestrians.jpg?width=585&height=256&v=1d69d643d491b20",
    hexColor: "#4CAF50",
    applicationAreas: ["warehouses", "manufacturing", "retail", "offices", "hospitals"],
    industries: ["all"],
    sortOrder: 1
  },
  {
    name: "Manual Pallet Truck",
    category: "manual",
    description: "Hand-operated pallet trucks for light cargo movement",
    weightMin: 70,
    weightMax: 150,
    weightTypical: 110,
    maxSpeed: 5,
    capacityMin: 1500,
    capacityMax: 2500,
    iconUrl: "https://webcdn.asafe.com/media/9173/manual-pallet-truck.jpg?width=585&height=256&v=1d6ca3a3e892ea0",
    hexColor: "#FF9800",
    applicationAreas: ["warehouses", "retail", "light_manufacturing"],
    industries: ["logistics", "retail", "manufacturing"],
    sortOrder: 2
  },
  {
    name: "Electric Pedestrian Truck",
    category: "pedestrian",
    description: "Battery-powered pedestrian-operated material handling equipment",
    weightMin: 200,
    weightMax: 600,
    weightTypical: 400,
    maxSpeed: 6,
    capacityMin: 1000,
    capacityMax: 2000,
    iconUrl: "https://webcdn.asafe.com/media/9181/electric-pedestrian-truck.jpg?width=585&height=256&v=1d6ca3a1e016490",
    hexColor: "#2196F3",
    applicationAreas: ["warehouses", "distribution_centers", "retail"],
    industries: ["logistics", "retail", "e-commerce"],
    sortOrder: 3
  },
  {
    name: "Electric Pedestrian Stacker",
    category: "pedestrian",
    description: "Electric stacker trucks operated by walking personnel",
    weightMin: 700,
    weightMax: 1200,
    weightTypical: 950,
    maxSpeed: 6,
    capacityMin: 1000,
    capacityMax: 1600,
    iconUrl: "https://webcdn.asafe.com/media/9180/electric-pedestrian-stacker.jpg?width=585&height=256&v=1d6ca3a7b09ebd0",
    hexColor: "#3F51B5",
    applicationAreas: ["warehouses", "storage_facilities"],
    industries: ["logistics", "warehousing"],
    sortOrder: 4
  },
  {
    name: "Frame Roll Container",
    category: "trolley",
    description: "Wheeled containers for transporting goods",
    weightMin: 50,
    weightMax: 200,
    weightTypical: 125,
    maxSpeed: 5,
    capacityMin: 500,
    capacityMax: 1000,
    iconUrl: "https://webcdn.asafe.com/media/9642/frame-roll-container.jpg?width=585&height=256&v=1d6d31426cec4e0",
    hexColor: "#607D8B",
    applicationAreas: ["retail", "warehouses", "distribution"],
    industries: ["retail", "logistics"],
    sortOrder: 5
  },
  {
    name: "Horizontal Order Picker",
    category: "forklift",
    description: "Specialized forklift for picking items at various heights",
    weightMin: 1500,
    weightMax: 2500,
    weightTypical: 2000,
    maxSpeed: 12,
    capacityMin: 1000,
    capacityMax: 2500,
    iconUrl: "https://webcdn.asafe.com/media/9171/horizontal-order-picker.jpg?width=585&height=256&v=1d6ca3a89db4190",
    hexColor: "#FF5722",
    applicationAreas: ["warehouses", "distribution_centers"],
    industries: ["logistics", "warehousing", "e-commerce"],
    sortOrder: 6
  },
  {
    name: "Lightweight Counterbalance Forklift",
    category: "forklift",
    description: "Standard counterbalance forklifts for general material handling",
    weightMin: 2000,
    weightMax: 3500,
    weightTypical: 2700,
    maxSpeed: 15,
    capacityMin: 1500,
    capacityMax: 3000,
    iconUrl: "https://webcdn.asafe.com/media/9172/lightweight-counterbalance-forklift-truck.jpg?width=585&height=256&v=1d69d643cee02d0",
    hexColor: "#FFC107",
    applicationAreas: ["warehouses", "manufacturing", "distribution"],
    industries: ["logistics", "manufacturing", "automotive"],
    sortOrder: 7
  },
  {
    name: "Heavy-Duty Counterbalance Forklift",
    category: "forklift",
    description: "High-capacity counterbalance forklifts for heavy materials",
    weightMin: 4000,
    weightMax: 8000,
    weightTypical: 6000,
    maxSpeed: 12,
    capacityMin: 3000,
    capacityMax: 7000,
    iconUrl: "https://webcdn.asafe.com/media/9168/heavy-duty-counterbalance-forklift-truck.jpg?width=585&height=256&v=1d69d643c0a3280",
    hexColor: "#795548",
    applicationAreas: ["heavy_manufacturing", "steel_mills", "ports"],
    industries: ["heavy_industry", "steel", "construction"],
    sortOrder: 8
  },
  {
    name: "Electric High Reach Truck",
    category: "forklift",
    description: "High-reach forklifts for tall warehouse operations",
    weightMin: 2500,
    weightMax: 4500,
    weightTypical: 3500,
    maxSpeed: 10,
    capacityMin: 1000,
    capacityMax: 2500,
    iconUrl: "https://webcdn.asafe.com/media/9179/electric-high-reach-truck.jpg?width=585&height=256&v=1d69d643e8fa4e0",
    hexColor: "#9C27B0",
    applicationAreas: ["high_bay_warehouses", "distribution_centers"],
    industries: ["logistics", "warehousing"],
    sortOrder: 9
  },
  {
    name: "Electric Tow Tractor",
    category: "tractor",
    description: "Electric tow tractors for pulling trailers and carts",
    weightMin: 1800,
    weightMax: 4000,
    weightTypical: 2900,
    maxSpeed: 25,
    capacityMin: 5000,
    capacityMax: 20000,
    iconUrl: "https://webcdn.asafe.com/media/9182/electric-tow-tractor.jpg?width=585&height=256&v=1d69d643eff7db0",
    hexColor: "#00BCD4",
    applicationAreas: ["airports", "large_facilities", "ports"],
    industries: ["aviation", "logistics", "manufacturing"],
    sortOrder: 10
  },
  {
    name: "Car",
    category: "vehicle",
    description: "Standard passenger vehicles",
    weightMin: 1000,
    weightMax: 2000,
    weightTypical: 1500,
    maxSpeed: 30,
    capacityMin: 0,
    capacityMax: 0,
    iconUrl: "https://webcdn.asafe.com/media/9178/car.jpg?width=585&height=256&v=1d69d643e64eb60",
    hexColor: "#757575",
    applicationAreas: ["parking_lots", "mixed_facilities"],
    industries: ["automotive", "retail", "commercial"],
    sortOrder: 11
  },
  {
    name: "Mini Van",
    category: "vehicle", 
    description: "Small commercial vans and delivery vehicles",
    weightMin: 1500,
    weightMax: 3000,
    weightTypical: 2250,
    maxSpeed: 30,
    capacityMin: 0,
    capacityMax: 0,
    iconUrl: "https://webcdn.asafe.com/media/9644/mini-van.jpg?width=585&height=256&v=1d6d3142901d180",
    hexColor: "#8BC34A",
    applicationAreas: ["mixed_facilities", "delivery_areas"],
    industries: ["logistics", "retail", "services"],
    sortOrder: 12
  },
  {
    name: "HGV Large Truck",
    category: "truck",
    description: "Heavy goods vehicles and large trucks",
    weightMin: 7500,
    weightMax: 44000,
    weightTypical: 25000,
    maxSpeed: 25,
    capacityMin: 0,
    capacityMax: 0,
    iconUrl: "https://webcdn.asafe.com/media/9614/2000-bollard.jpg?width=585&height=256&v=1d6ca38f79429b0",
    hexColor: "#F44336",
    applicationAreas: ["loading_docks", "industrial_yards"],
    industries: ["logistics", "heavy_industry", "construction"],
    sortOrder: 13
  },
  // Airport-specific vehicles
  {
    name: "Charlatte Airport Baggage Truck",
    category: "airport",
    description: "Specialized baggage handling trucks for airports",
    weightMin: 8000,
    weightMax: 15000,
    weightTypical: 12000,
    maxSpeed: 20,
    capacityMin: 5000,
    capacityMax: 10000,
    iconUrl: "https://webcdn.asafe.com/media/9608/charlatte-airport-baggage-truck.jpg?width=585&height=256&v=1d6ca34ff6a3930",
    hexColor: "#E91E63",
    applicationAreas: ["airports", "baggage_handling"],
    industries: ["aviation"],
    sortOrder: 14
  },
  {
    name: "Linde Airport Baggage Truck",
    category: "airport",
    description: "High-capacity baggage trucks for major airports",
    weightMin: 10000,
    weightMax: 18000,
    weightTypical: 14000,
    maxSpeed: 18,
    capacityMin: 6000,
    capacityMax: 12000,
    iconUrl: "https://webcdn.asafe.com/media/9609/linde-airport-baggage-truck.jpg?width=585&height=256&v=1d6ca366cca99b0",
    hexColor: "#673AB7",
    applicationAreas: ["airports", "baggage_handling"],
    industries: ["aviation"],
    sortOrder: 15
  },
  {
    name: "Push Back Tug",
    category: "airport",
    description: "Aircraft pushback tractors and ground support equipment",
    weightMin: 15000,
    weightMax: 50000,
    weightTypical: 32000,
    maxSpeed: 15,
    capacityMin: 50000,
    capacityMax: 400000,
    iconUrl: "https://webcdn.asafe.com/media/9611/push-back-tug.jpg?width=585&height=256&v=1d6ca3783979610",
    hexColor: "#009688",
    applicationAreas: ["airports", "aircraft_handling"],
    industries: ["aviation"],
    sortOrder: 16
  },
  {
    name: "Unit Load Device",
    category: "airport",
    description: "Containerized cargo units for aircraft loading",
    weightMin: 5000,
    weightMax: 20000,
    weightTypical: 12500,
    maxSpeed: 15,
    capacityMin: 3000,
    capacityMax: 7000,
    iconUrl: "https://webcdn.asafe.com/media/9610/unit-load-device.jpg?width=585&height=256&v=1d6ca36d677d2b0",
    hexColor: "#FF6F00",
    applicationAreas: ["airports", "cargo_handling"],
    industries: ["aviation", "cargo"],
    sortOrder: 17
  }
];

export async function populateVehicleTypes() {
  console.log('🚛 Starting vehicle types population...');
  
  try {
    // Check if vehicle types already exist
    const existingVehicles = await db.select().from(vehicleTypes);
    
    if (existingVehicles.length > 0) {
      console.log(`Found ${existingVehicles.length} existing vehicle types. Skipping population.`);
      return;
    }
    
    // Insert all vehicle types
    console.log(`Inserting ${vehicleTypesData.length} vehicle types...`);
    
    for (const vehicleData of vehicleTypesData) {
      const [insertedVehicle] = await db.insert(vehicleTypes).values(vehicleData).returning();
      console.log(`✅ Created vehicle type: ${insertedVehicle.name}`);
    }
    
    console.log('🎯 Vehicle types population completed successfully!');
    
  } catch (error) {
    console.error('❌ Error populating vehicle types:', error);
    throw error;
  }
}

// Run the population if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  populateVehicleTypes()
    .then(() => {
      console.log('✨ All done!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Population failed:', error);
      process.exit(1);
    });
}