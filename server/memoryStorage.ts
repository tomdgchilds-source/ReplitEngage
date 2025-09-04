// Temporary in-memory storage implementation to bypass database connection issues
import type { IStorage } from "./storage";

// Simple in-memory data store
const memoryStore = {
  users: new Map(),
  products: new Map(),
  orders: new Map(),
  caseStudies: new Map(),
  resources: new Map(),
  calculations: new Map(),
  cartItems: new Map(),
  quoteRequests: new Map(),
  siteSurveys: new Map(),
  // Add other collections as needed
};

// Sample data to make the app functional
const sampleProducts = [
  {
    id: "sample-barrier-1",
    name: "Sample Safety Barrier",
    description: "A sample safety barrier for testing",
    category: "traffic-barriers",
    price: "150.00",
    impactRating: 75,
    specifications: { height: "1000mm", length: "2000mm" },
    imageUrl: "/placeholder-product.jpg",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: "sample-barrier-2", 
    name: "Heavy Duty Barrier",
    description: "Heavy duty barrier for high impact areas",
    category: "pedestrian-barriers",
    price: "250.00",
    impactRating: 150,
    specifications: { height: "1200mm", length: "3000mm" },
    imageUrl: "/placeholder-product.jpg",
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

// Initialize sample data
sampleProducts.forEach(product => {
  memoryStore.products.set(product.id, product);
});

export class MemoryStorage implements Partial<IStorage> {
  // User operations
  async getUser(id: string) {
    return memoryStore.users.get(id);
  }

  async upsertUser(user: any) {
    memoryStore.users.set(user.id, { ...user, updatedAt: new Date() });
    return memoryStore.users.get(user.id);
  }

  async updateUser(id: string, updates: any) {
    const existing = memoryStore.users.get(id);
    if (existing) {
      const updated = { ...existing, ...updates, updatedAt: new Date() };
      memoryStore.users.set(id, updated);
      return updated;
    }
    throw new Error('User not found');
  }

  // Product operations
  async getProducts(filters?: any) {
    let products = Array.from(memoryStore.products.values());
    
    if (filters?.category && filters.category !== 'all') {
      products = products.filter(p => p.category === filters.category);
    }
    
    if (filters?.search) {
      const searchTerm = filters.search.toLowerCase();
      products = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm) ||
        p.description.toLowerCase().includes(searchTerm)
      );
    }
    
    return products;
  }

  async getProduct(id: string) {
    return memoryStore.products.get(id);
  }

  async createProduct(product: any) {
    const newProduct = { ...product, id: product.id || Date.now().toString(), createdAt: new Date(), updatedAt: new Date() };
    memoryStore.products.set(newProduct.id, newProduct);
    return newProduct;
  }

  // Cart operations
  async getCartItems(userId: string) {
    return Array.from(memoryStore.cartItems.values()).filter(item => item.userId === userId);
  }

  async addCartItem(item: any) {
    const newItem = { ...item, id: Date.now().toString(), createdAt: new Date() };
    memoryStore.cartItems.set(newItem.id, newItem);
    return newItem;
  }

  async updateCartItem(id: string, updates: any) {
    const existing = memoryStore.cartItems.get(id);
    if (existing) {
      const updated = { ...existing, ...updates };
      memoryStore.cartItems.set(id, updated);
      return updated;
    }
    return null;
  }

  async removeCartItem(id: string) {
    return memoryStore.cartItems.delete(id);
  }

  // Basic implementations for other required methods
  async getUserOrders(userId: string) { return []; }
  async getCaseStudies(industry?: string) { return []; }
  async getResources(category?: string) { return []; }
  async getImpactCalculations(userId: string) { return []; }
  async createImpactCalculation(calc: any) { 
    const newCalc = { ...calc, id: Date.now().toString(), createdAt: new Date() };
    memoryStore.calculations.set(newCalc.id, newCalc);
    return newCalc;
  }
  async getUserQuoteRequests(userId: string) { return []; }
  async createQuoteRequest(request: any) {
    const newRequest = { ...request, id: Date.now().toString(), createdAt: new Date() };
    memoryStore.quoteRequests.set(newRequest.id, newRequest);
    return newRequest;
  }

  // Add more method stubs as needed...
  [key: string]: any;
}