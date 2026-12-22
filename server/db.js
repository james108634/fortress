import pg from "pg";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required.");
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: Number.parseInt(process.env.DB_POOL_MAX || "10", 10),
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
  application_name: "the-fortress",
  ssl: process.env.DATABASE_SSL === "verify-full" ? { rejectUnauthorized: true } : undefined
});

export async function assertSchemaReady() {
  const result = await pool.query(
    "SELECT to_regclass('public.users') AS users, to_regclass('public.sessions') AS sessions, to_regclass('public.email_verification_tokens') AS verification_tokens"
  );
  const tables = result.rows[0];
  if (!tables.users || !tables.sessions || !tables.verification_tokens) {
    throw new Error("Database schema is missing. Run npm run db:migrate before starting The Fortress.");
  }
}
