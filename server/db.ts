import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";
import { DatabaseConnectionManager } from './dbRetryWrapper';

neonConfig.webSocketConstructor = ws;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Create connection manager with retry logic
export const dbConnectionManager = new DatabaseConnectionManager(
  process.env.DATABASE_URL,
  {
    maxRetries: 3,
    initialDelay: 2000,
    maxDelay: 10000,
    backoffFactor: 2,
  }
);

export const pool = dbConnectionManager.getPool();
export const db = drizzle({ client: pool, schema });