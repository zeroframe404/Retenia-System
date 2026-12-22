import { randomBytes } from "node:crypto";
import pg from "pg";

const adminUrl = process.env.TEST_DATABASE_URL;

/** En tu equipo estas pruebas se omiten sin base de datos; en el CI nunca. */
export const hasTestDatabase = adminUrl !== undefined;
if (!hasTestDatabase && process.env.CI) throw new Error("Falta TEST_DATABASE_URL en el CI");

export interface TestDatabase {
  url: string;
  drop: () => Promise<void>;
}

/** Crea una base vacía con nombre propio, para no tocar ninguna existente. */
export async function createTestDatabase(): Promise<TestDatabase> {
  if (!adminUrl) throw new Error("Falta TEST_DATABASE_URL");
  const name = `retenia_test_${randomBytes(6).toString("hex")}`;
  const execute = async (sql: string) => {
    const client = new pg.Client({ connectionString: adminUrl });
    await client.connect();
    try {
      await client.query(sql);
    } finally {
      await client.end();
    }
  };
  await execute(`CREATE DATABASE ${name}`);
  const url = new URL(adminUrl);
  url.pathname = `/${name}`;
  return { url: url.href, drop: () => execute(`DROP DATABASE ${name} WITH (FORCE)`) };
}
