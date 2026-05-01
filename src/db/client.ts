import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';

const DATABASE_URL = process.env.DATABASE_URL || 'postgres://app:app@localhost:55432/tech_challenge';

export const client = postgres(DATABASE_URL);
export const db = drizzle(client);
