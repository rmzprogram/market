import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

type DB = NodePgDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { db?: DB };

function createDb(): DB {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL غير مضبوط. انسخ .env.example إلى .env.local وضع رابط قاعدة Neon.");
  }
  // Neon: نستخدم مشغّل HTTP الخاص بـ Neon (مثالي لبيئات Serverless مثل Vercel)
  // غير ذلك (Postgres محلي للتطوير): نستخدم node-postgres
  if (url.includes("neon.tech")) {
    return drizzleNeon(neon(url), { schema }) as unknown as DB;
  }
  return drizzlePg(new Pool({ connectionString: url, max: 5 }), { schema });
}

function getDb(): DB {
  if (!globalForDb.db) globalForDb.db = createDb();
  return globalForDb.db;
}

/** يُنشأ الاتصال عند أول استخدام فقط، فلا يفشل البناء إن لم تتوفر قاعدة البيانات */
export const db = new Proxy({} as DB, {
  get(_t, prop) {
    const real = getDb();
    const value = Reflect.get(real, prop, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
});

export * from "./schema";
