import { describe, expect, it } from "vitest";
import { readConfig } from "./config.js";

const DATABASE_URL = "postgres://ana:secreta@db:5432/retenia";

describe("readConfig", () => {
  it("por defecto solo se abre desde el propio equipo", () => {
    expect(readConfig({ DATABASE_URL })).toEqual({
      host: "127.0.0.1",
      port: 3000,
      databaseUrl: DATABASE_URL,
      backupDir: "backups",
      trustProxy: false,
    });
  });

  it("toma los valores del entorno", () => {
    const env = { DATABASE_URL, HOST: "0.0.0.0", PORT: "8080", BACKUP_DIR: "/copias" };
    expect(readConfig(env)).toMatchObject({ host: "0.0.0.0", port: 8080, backupDir: "/copias" });
  });

  it.each(["", "0", "65536", "80a", "-1", "1.5"])("rechaza el puerto «%s»", (PORT) => {
    expect(() => readConfig({ DATABASE_URL, PORT })).toThrow("PORT");
  });

  it.each([undefined, "", "mysql://ana:secreta@db/x", "postgres://ana:secreta@db"])(
    "rechaza la base de datos «%s» sin mostrar la clave",
    (url) => {
      const read = () => readConfig({ DATABASE_URL: url });
      expect(read).toThrow("DATABASE_URL");
      expect(read).not.toThrow("secreta");
    },
  );
});
