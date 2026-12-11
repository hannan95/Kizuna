import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "@/db/schema";

export type Database = PostgresJsDatabase<typeof schema>;

let client: ReturnType<typeof postgres> | null = null;
let database: Database | null = null;

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("DATABASE_URL is not configured");
    this.name = "DatabaseNotConfiguredError";
  }
}

/**
 * Lazily creates a single connection per server instance.
 * Throws DatabaseNotConfiguredError so callers can show a friendly setup note
 * instead of crashing the render.
 */
export function getDb(): Database {
  const url = process.env.DATABASE_URL;

  if (!url) {
    throw new DatabaseNotConfiguredError();
  }

  if (!client) {
    client = postgres(url, {
      // Neon's pooled endpoint does not support prepared statements.
      prepare: false,
      max: 1,
      idle_timeout: 20,
    });
  }

  if (!database) {
    database = drizzle(client, { schema });
  }

  return database;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}
