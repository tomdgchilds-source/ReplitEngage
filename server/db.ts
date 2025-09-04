import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

neonConfig.webSocketConstructor = ws;
// Add fetch timeout to wake up suspended Neon instances
neonConfig.fetchConnectionCache = true;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Add connection timeout and keepalive settings
export const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
  max: 20
});

// Test the connection on startup
pool.connect().then(client => {
  console.log('Database connection successful');
  client.release();
}).catch(err => {
  console.error('Database connection error:', err.message);
  console.log('Attempting to wake up Neon database...');
});

export const db = drizzle({ client: pool, schema });