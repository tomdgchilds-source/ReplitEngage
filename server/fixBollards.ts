import { db } from './db.js';
import { products } from '../shared/schema.js';
import { eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

async function fixBollards() {
  console.log('🔧 Fixing bollard data with authentic A-SAFE specifications...');
  
  // Delete existing incorrect bollards
  await db.delete(products).where(eq(products.category, 'bollards'));
  console.log('✅ Removed incorrect bollard data');
  
  // Add authentic A-SAFE bollards with correct specifications
  const authenticBollards = [
    {
      id: uuidv4(),
      name: 'Atlas Bollard',
      description: 'Heavy-duty steel bollard designed for high-impact vehicle protection. Engineered to withstand significant impacts while protecting pedestrian areas.',
      price: '1850.00',
      currency: 'AED',
      category: 'bollards',
      industry: 'warehousing',
      impactRating: 36000, // 36kJ authentic rating
      heightMax: 1200, // 1200mm height
      imageUrl: '/public-objects/bollards/atlas-bollard.jpg', // Using consistent naming
      features: [
        'Heavy-duty galvanized steel construction',
        'High visibility yellow powder coating',
        'Impact tested to 36kJ',
        'Pedestrian-friendly rounded design',
        'Quick installation system'
      ],
      applications: ['Loading bays', 'Warehouse entrances', 'Pedestrian walkways', 'Building protection'],
      specifications: {
        material: 'Galvanized steel',
        height: '1200mm',
        diameter: '273mm',
        wallThickness: '8mm',
        finish: 'Powder coated yellow',
        foundation: 'Concrete foundation required'
      },
      isActive: true,
      tags: ['bollard', 'impact-protection', 'pedestrian-access', 'high-visibility']
    },
    {
      id: uuidv4(),
      name: 'iFlex Bollard',
      description: 'Flexible polymer bollard that absorbs impact energy and returns to original position. Ideal for areas with regular low-speed vehicle contact.',
      price: '1200.00',
      currency: 'AED',
      category: 'bollards',
      industry: 'parking',
      impactRating: 1800, // 1.8kJ for flexible bollard
      heightMax: 1000, // 1000mm height
      imageUrl: '/public-objects/bollards/iflex-bollard.jpg',
      features: [
        'Flexible polymer construction',
        'Self-recovering after impact',
        'High visibility yellow color',
        'Maintenance-free operation',
        'Weather resistant'
      ],
      applications: ['Car parks', 'Loading areas', 'Pedestrian zones', 'Traffic guidance'],
      specifications: {
        material: 'High-grade polymer',
        height: '1000mm',
        diameter: '160mm',
        flexibility: 'Returns to vertical after 90° deflection',
        temperature: '-40°C to +60°C operating range',
        installation: 'Surface mounted'
      },
      isActive: true,
      tags: ['flexible', 'bollard', 'self-recovering', 'maintenance-free']
    },
    {
      id: uuidv4(),
      name: 'Atlas Removable Bollard',
      description: 'Heavy-duty removable bollard with security lock mechanism. Provides controlled access while maintaining high impact protection.',
      price: '2100.00',
      currency: 'AED',
      category: 'bollards',
      industry: 'warehousing',
      impactRating: 36000, // 36kJ same as fixed Atlas
      heightMax: 1200, // 1200mm height
      imageUrl: '/public-objects/bollards/atlas-removable-bollard.jpg',
      features: [
        'Removable with security lock system',
        'Heavy-duty galvanized steel',
        'High impact resistance (36kJ)',
        'Controlled access solution',
        'Anti-theft design'
      ],
      applications: ['Security checkpoints', 'Emergency access routes', 'Restricted areas', 'Event management'],
      specifications: {
        material: 'Galvanized steel',
        height: '1200mm',
        diameter: '273mm',
        lockSystem: 'High-security key operated',
        removal: 'Quick release mechanism',
        foundation: 'Steel sleeve in concrete'
      },
      isActive: true,
      tags: ['removable', 'bollard', 'security', 'controlled-access']
    },
    {
      id: uuidv4(),
      name: 'Monoplex Bollard',
      description: 'Single-piece polymer bollard providing excellent visibility and impact absorption. Perfect for indoor and outdoor applications.',
      price: '950.00',
      currency: 'AED',
      category: 'bollards',
      industry: 'manufacturing',
      impactRating: 2500, // 2.5kJ for Monoplex
      heightMax: 900, // 900mm height
      imageUrl: '/public-objects/bollards/monoplex-bollard.jpg',
      features: [
        'One-piece polymer construction',
        'High impact absorption',
        'Excellent visibility',
        'UV stabilized material',
        'Easy installation'
      ],
      applications: ['Manufacturing facilities', 'Workshops', 'Indoor protection', 'Equipment protection'],
      specifications: {
        material: 'UV-stabilized polymer',
        height: '900mm',
        diameter: '150mm',
        color: 'High visibility yellow',
        installation: 'Bolt-down base',
        weight: '12kg'
      },
      isActive: true,
      tags: ['monoplex', 'polymer', 'bollard', 'indoor-outdoor', 'uv-stabilized']
    }
  ];
  
  // Insert authentic bollards
  for (const bollard of authenticBollards) {
    await db.insert(products).values(bollard);
    console.log(`✅ Added: ${bollard.name} - ${bollard.currency} ${bollard.price} (${(bollard.impactRating / 1000).toFixed(1)}kJ)`);
  }
  
  console.log('\n✅ Successfully updated bollard catalog with authentic A-SAFE data');
}

fixBollards().catch(console.error);