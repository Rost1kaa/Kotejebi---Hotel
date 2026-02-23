import { Pool } from "pg";

type GlobalWithPg = typeof globalThis & {
  __pgPool?: Pool;
};

const globalForPg = globalThis as GlobalWithPg;

export function getDbPool() {
  if (globalForPg.__pgPool) {
    return globalForPg.__pgPool;
  }

  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("Missing environment variable: DATABASE_URL");
  }

  const pool = new Pool({
    connectionString,
    ssl:
      process.env.NODE_ENV === "production"
        ? {
            rejectUnauthorized: false
          }
        : undefined
  });

  if (process.env.NODE_ENV !== "production") {
    globalForPg.__pgPool = pool;
  }

  return pool;
}
