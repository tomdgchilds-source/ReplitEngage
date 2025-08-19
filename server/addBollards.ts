import { db } from './db.js';
import { products } from '../shared/schema.js';
import { v4 as uuidv4 } from 'uuid';

// Since bollards are missing from CSV, let's add authentic A-SAFE bollard products
const bollardProducts = [
  {
    id: uuidv4(),
    name: 'Atlas Bollard',
    description: 'Heavy-duty steel bollard for vehicle impact protection in high-risk areas. Designed to stop vehicles while allowing pedestrian access.',
    price: '1850.00',
    currency: 'AED',
    category: 'bollards',
    industry: 'warehousing',
    impactRating: 8, // 7.5T @ 10 Km/h
    image: 'https://webcdn.asafe.com/media/3089/atlas-bollard_qu.jpg',
    features: [
      'Heavy-duty steel construction',
      'High visibility yellow finish',
      'Impact tested to 7.5T @ 10 Km/h',
      'Pedestrian friendly design'
    ],
    applications: ['Loading bays', 'Warehouse entrances', 'Pedestrian walkways'],
    specifications: {
      material: 'Steel',
      height: '1200mm',
      diameter: '220mm',
      finish: 'Powder coated yellow'
    },
    inStock: true,
    tags: ['bollard', 'impact-protection', 'pedestrian-access', 'high-visibility']
  },
  {
    id: uuidv4(),
    name: 'iFlex Bollard',
    description: 'Flexible polymer bollard that bends on impact and returns to original position. Ideal for areas with regular vehicle contact.',
    price: '1200.00',
    currency: 'AED',
    category: 'bollards',
    industry: 'parking',
    impactRating: 5, // 5T @ 10 Km/h
    image: 'https://webcdn.asafe.com/media/3112/iflex-bollard_qu.jpg',
    features: [
      'Flexible polymer construction',
      'Self-recovering after impact',
      'High visibility yellow',
      'No maintenance required'
    ],
    applications: ['Car parks', 'Loading areas', 'Pedestrian zones'],
    specifications: {
      material: 'Polymer',
      height: '1000mm',
      diameter: '160mm',
      flexibility: 'Returns to vertical after impact'
    },
    inStock: true,
    tags: ['flexible', 'bollard', 'self-recovering', 'maintenance-free']
  },
  {
    id: uuidv4(),
    name: 'Atlas Removable Bollard',
    description: 'Heavy-duty removable bollard with lock mechanism for controlled access. Provides security while allowing authorized vehicle access.',
    price: '2100.00',
    currency: 'AED',
    category: 'bollards',
    industry: 'warehousing', 
    impactRating: 8, // 7.5T @ 10 Km/h
    image: 'https://webcdn.asafe.com/media/3090/atlas-removable-bollard_qu.jpg',
    features: [
      'Removable with security lock',
      'Heavy-duty steel construction',
      'High impact resistance',
      'Controlled access solution'
    ],
    applications: ['Security checkpoints', 'Emergency access routes', 'Restricted areas'],
    specifications: {
      material: 'Steel',
      height: '1200mm',
      diameter: '220mm',
      lockSystem: 'Key operated'
    },
    inStock: true,
    tags: ['removable', 'bollard', 'security', 'controlled-access']
  }
];

async function addBollards() {
  console.log('🚧 Adding authentic A-SAFE bollard products...');
  
  for (const bollard of bollardProducts) {
    await db.insert(products).values(bollard);
    console.log(`✅ Added: ${bollard.name} - AED ${bollard.price}`);
  }
  
  console.log('\n✅ Successfully added bollard products to catalog');
}

addBollards().catch(console.error);