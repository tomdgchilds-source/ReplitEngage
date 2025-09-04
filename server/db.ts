import { neon, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from "@shared/schema";

// Configure Neon for HTTP instead of WebSocket to avoid connection issues
neonConfig.fetchConnectionCache = true;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Use HTTP connection instead of WebSocket for better cold start handling
const sql = neon(process.env.DATABASE_URL);
export const db = drizzle(sql, { schema });

// Test the connection on startup (non-blocking)
setTimeout(async () => {
  try {
    await sql`SELECT 1`;
    console.log('Database connection successful');
  } catch (err: any) {
    console.error('Database connection failed:', err.message);
    console.log('Database will be reconnected on first request');
  }
}, 100);