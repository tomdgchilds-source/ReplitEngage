import { db } from './db';
import { vehicleTypes, applicationTypes, vehicleProductCompatibility, productApplicationCompatibility, products } from '@shared/schema';
import { eq } from 'drizzle-orm';

// Vehicle types with accurate weight specifications based on A-SAFE data sheets
const vehicleTypesSeed = [
  {
    name: 'Lightweight Counterbalance FLT',
    category: 'forklift',
    description: 'Small electric counterbalance forklifts for light duty operations',
    weightMin: 1500,  // 1.5 tons
    weightMax: 3000,  // 3 tons
    weightTypical: 2200, // 2.2 tons typical
    maxSpeed: 12,
    capacityMin: 1000,
    capacityMax: 2000,
    iconUrl: '/api/assets/vehicles/lightweight-flt.svg',
    applicationAreas: ['warehouse', 'light_industrial', 'retail'],
    industries: ['logistics', 'manufacturing', 'retail'],
    hexColor: '#4A90E2',
    sortOrder: 1
  },
  {
    name: 'Heavy Duty Counterbalance Truck',
    category: 'forklift',
    description: 'Large diesel or LPG counterbalance forklifts for heavy loads',
    weightMin: 4000,  // 4 tons
    weightMax: 8000,  // 8 tons
    weightTypical: 5500, // 5.5 tons typical
    maxSpeed: 18,
    capacityMin: 3000,
    capacityMax: 8000,
    iconUrl: '/api/assets/vehicles/heavy-duty-flt.svg',
    applicationAreas: ['outdoor_yard', 'heavy_industrial', 'ports'],
    industries: ['construction', 'shipping', 'heavy_manufacturing'],
    hexColor: '#FF6B6B',
    sortOrder: 2
  },
  {
    name: 'Engine Counterbalance Heavy Duty Forklift Truck',
    category: 'forklift',
    description: 'Engine-powered forklifts for outdoor and heavy-duty applications',
    weightMin: 6000,  // 6 tons
    weightMax: 12000, // 12 tons
    weightTypical: 8500, // 8.5 tons typical
    maxSpeed: 20,
    capacityMin: 5000,
    capacityMax: 15000,
    iconUrl: '/api/assets/vehicles/engine-heavy-flt.svg',
    applicationAreas: ['outdoor_yard', 'container_handling', 'steel_yard'],
    industries: ['ports', 'steel', 'timber'],
    hexColor: '#E67E22',
    sortOrder: 3
  },
  {
    name: 'Electric Pedestrian Truck',
    category: 'pedestrian',
    description: 'Walk-behind pallet trucks and stackers',
    weightMin: 200,   // 200 kg
    weightMax: 600,   // 600 kg
    weightTypical: 350, // 350 kg typical
    maxSpeed: 6,
    capacityMin: 1000,
    capacityMax: 2500,
    iconUrl: '/api/assets/vehicles/pedestrian-truck.svg',
    applicationAreas: ['retail_backroom', 'small_warehouse', 'loading_bay'],
    industries: ['retail', 'e-commerce', 'food_service'],
    hexColor: '#2ECC71',
    sortOrder: 4
  },
  {
    name: 'Horizontal Order Picker',
    category: 'order_picker',
    description: 'Low-level order picking vehicles for warehouse operations',
    weightMin: 800,   // 800 kg
    weightMax: 2000,  // 2 tons
    weightTypical: 1200, // 1.2 tons typical
    maxSpeed: 10,
    capacityMin: 1000,
    capacityMax: 2500,
    iconUrl: '/api/assets/vehicles/order-picker.svg',
    applicationAreas: ['picking_aisles', 'dispatch_area', 'packing_zone'],
    industries: ['e-commerce', 'distribution', '3PL'],
    hexColor: '#9B59B6',
    sortOrder: 5
  }
];

// Application types based on A-SAFE's product applications
const applicationTypesSeed = [
  {
    name: 'Cold Storage',
    category: 'environmental',
    description: 'Suitable for cold storage environments down to -30°C',
    iconUrl: '/api/assets/applications/cold-storage.svg',
    thumbnailUrl: '/api/assets/applications/cold-storage-thumb.jpg',
    hexColor: '#3498DB',
    sortOrder: 1
  },
  {
    name: 'Pedestrian Areas',
    category: 'traffic',
    description: 'Protection for pedestrian walkways and crossing points',
    iconUrl: '/api/assets/applications/pedestrians.svg',
    thumbnailUrl: '/api/assets/applications/pedestrians-thumb.jpg',
    hexColor: '#1ABC9C',
    sortOrder: 2
  },
  {
    name: 'Column Protection',
    category: 'structural',
    description: 'Protection for building columns and structural supports',
    iconUrl: '/api/assets/applications/column-protection.svg',
    thumbnailUrl: '/api/assets/applications/column-thumb.jpg',
    hexColor: '#E74C3C',
    sortOrder: 3
  },
  {
    name: 'Building & Equipment Protection',
    category: 'structural',
    description: 'Protection for building corners, equipment, and machinery',
    iconUrl: '/api/assets/applications/building-equipment.svg',
    thumbnailUrl: '/api/assets/applications/building-thumb.jpg',
    hexColor: '#F39C12',
    sortOrder: 4
  },
  {
    name: 'Industrial Door Protection',
    category: 'structural',
    description: 'Protection for industrial doors, shutters, and loading docks',
    iconUrl: '/api/assets/applications/door-protection.svg',
    thumbnailUrl: '/api/assets/applications/door-thumb.jpg',
    hexColor: '#8E44AD',
    sortOrder: 5
  },
  {
    name: 'Traffic Segregation',
    category: 'traffic',
    description: 'Barriers for separating vehicle and pedestrian traffic',
    iconUrl: '/api/assets/applications/traffic-segregation.svg',
    thumbnailUrl: '/api/assets/applications/traffic-thumb.jpg',
    hexColor: '#D35400',
    sortOrder: 6
  }
];

export async function seedVehicleAndApplicationTypes() {
  try {
    console.log('Starting vehicle and application types seeding...');
    
    // Seed vehicle types
    for (const vehicle of vehicleTypesSeed) {
      const existing = await db.select().from(vehicleTypes)
        .where(eq(vehicleTypes.name, vehicle.name))
        .limit(1);
      
      if (existing.length === 0) {
        await db.insert(vehicleTypes).values({
          name: vehicle.name,
          category: vehicle.category,
          description: vehicle.description,
          weightMin: vehicle.weightMin.toString(),
          weightMax: vehicle.weightMax.toString(),
          weightTypical: vehicle.weightTypical.toString(),
          maxSpeed: vehicle.maxSpeed,
          capacityMin: vehicle.capacityMin,
          capacityMax: vehicle.capacityMax,
          iconUrl: vehicle.iconUrl,
          applicationAreas: vehicle.applicationAreas,
          industries: vehicle.industries,
          hexColor: vehicle.hexColor,
          sortOrder: vehicle.sortOrder,
          isActive: true
        });
        console.log(`Created vehicle type: ${vehicle.name}`);
      }
    }
    
    // Seed application types
    for (const app of applicationTypesSeed) {
      const existing = await db.select().from(applicationTypes)
        .where(eq(applicationTypes.name, app.name))
        .limit(1);
      
      if (existing.length === 0) {
        await db.insert(applicationTypes).values({
          name: app.name,
          category: app.category,
          description: app.description,
          iconUrl: app.iconUrl,
          thumbnailUrl: app.thumbnailUrl,
          hexColor: app.hexColor,
          sortOrder: app.sortOrder,
          isActive: true
        });
        console.log(`Created application type: ${app.name}`);
      }
    }
    
    // Map products to vehicle types based on impact ratings
    const allProducts = await db.select().from(products);
    const allVehicleTypes = await db.select().from(vehicleTypes);
    
    for (const product of allProducts) {
      // Map products to suitable vehicle types based on impact rating
      if (product.impactRating) {
        for (const vehicleType of allVehicleTypes) {
          // Calculate compatibility based on impact rating vs typical vehicle weight
          const typicalWeight = parseFloat(vehicleType.weightTypical);
          const typicalSpeed = vehicleType.maxSpeed || 10;
          const estimatedImpact = (typicalWeight * typicalSpeed * typicalSpeed) / 2; // Simplified kinetic energy
          
          // Determine compatibility level
          let compatibilityLevel = 'not_recommended';
          if (product.impactRating >= estimatedImpact * 1.5) {
            compatibilityLevel = 'optimal';
          } else if (product.impactRating >= estimatedImpact) {
            compatibilityLevel = 'suitable';
          } else if (product.impactRating >= estimatedImpact * 0.7) {
            compatibilityLevel = 'acceptable';
          }
          
          if (compatibilityLevel !== 'not_recommended') {
            const existing = await db.select().from(vehicleProductCompatibility)
              .where(eq(vehicleProductCompatibility.productId, product.id))
              .where(eq(vehicleProductCompatibility.vehicleTypeId, vehicleType.id))
              .limit(1);
            
            if (existing.length === 0) {
              await db.insert(vehicleProductCompatibility).values({
                vehicleTypeId: vehicleType.id,
                productId: product.id,
                compatibilityLevel,
                recommendedSpeed: Math.min(typicalSpeed, 10), // Recommended safe speed
                safetyMargin: '20.00', // 20% safety margin
                isActive: true
              });
            }
          }
        }
      }
    }
    
    // Map products to application types based on categories
    const allApplicationTypes = await db.select().from(applicationTypes);
    
    for (const product of allProducts) {
      for (const appType of allApplicationTypes) {
        let isPrimary = false;
        let effectiveness = null;
        
        // Map based on product category and application type
        if (appType.name === 'Column Protection' && product.category?.includes('column')) {
          isPrimary = true;
          effectiveness = 'excellent';
        } else if (appType.name === 'Traffic Segregation' && product.category?.includes('traffic')) {
          isPrimary = true;
          effectiveness = 'excellent';
        } else if (appType.name === 'Pedestrian Areas' && product.category?.includes('pedestrian')) {
          isPrimary = true;
          effectiveness = 'excellent';
        } else if (appType.name === 'Industrial Door Protection' && 
                   (product.category?.includes('door') || product.category?.includes('bollard'))) {
          effectiveness = 'good';
        } else if (appType.name === 'Cold Storage' && 
                   product.description?.toLowerCase().includes('uv')) {
          effectiveness = 'good'; // UV stabilized products work in cold storage
        }
        
        if (effectiveness) {
          const existing = await db.select().from(productApplicationCompatibility)
            .where(eq(productApplicationCompatibility.productId, product.id))
            .where(eq(productApplicationCompatibility.applicationTypeId, appType.id))
            .limit(1);
          
          if (existing.length === 0) {
            await db.insert(productApplicationCompatibility).values({
              productId: product.id,
              applicationTypeId: appType.id,
              isPrimary,
              effectiveness,
              isActive: true
            });
          }
        }
      }
    }
    
    console.log('Vehicle and application types seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding vehicle and application types:', error);
    throw error;
  }
}

// Run the seed function if this file is executed directly
seedVehicleAndApplicationTypes()
  .then(() => {
    console.log('Seeding completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exit(1);
  });