import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

type Keys = Record<string, string>;

/**
 * Guarda la clave de Claude de cada usuario en un archivo propio. Va fuera de
 * la base a propósito: así no termina en las copias ni en lo que se exporte.
 */
export class KeyStore {
  readonly #file: string;

  constructor(file: string) {
    this.#file = file;
  }

  get(userId: string): string | null {
    return this.#read()[userId] ?? null;
  }

  set(userId: string, key: string): void {
    this.#write({ ...this.#read(), [userId]: key });
  }

  delete(userId: string): void {
    const { [userId]: removed, ...rest } = this.#read();
    if (removed !== undefined) this.#write(rest);
  }

  #read(): Keys {
    let text: string;
    try {
      text = readFileSync(this.#file, "utf8");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return {};
      throw error;
    }
    try {
      const value: unknown = JSON.parse(text);
      if (typeof value !== "object" || value === null) return {};
      return Object.fromEntries(Object.entries(value).filter(([, key]) => typeof key === "string"));
    } catch {
      // Un archivo dañado no sirve para nada: se pide la clave de nuevo.
      return {};
    }
  }

  #write(keys: Keys): void {
    mkdirSync(dirname(this.#file), { recursive: true });
    const partial = `${this.#file}.partial`;
    // Solo lo puede leer su dueño. En Windows ya lo asegura la carpeta del usuario.
    writeFileSync(partial, JSON.stringify(keys), { mode: 0o600 });
    renameSync(partial, this.#file);
  }
}
