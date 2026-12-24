import type { FastifyInstance, FastifyRequest } from "fastify";
import { ClaudeError, checkKey, greet } from "./claude.js";
import { KeyStore } from "./key-store.js";

export interface AiOptions {
  keysFile: string;
  /** Se reemplaza en las pruebas para no salir a internet. */
  fetch?: typeof fetch;
}

const keySchema = {
  type: "object",
  required: ["key"],
  additionalProperties: false,
  properties: { key: { type: "string", maxLength: 500 } },
} as const;

const testSchema = {
  type: "object",
  required: ["language"],
  additionalProperties: false,
  properties: { language: { enum: ["es", "en"] } },
} as const;

function userId(request: FastifyRequest): string {
  if (!request.user) throw new Error("Esta ruta necesita un usuario");
  return request.user.id;
}

/** La clave entera nunca vuelve al navegador: solo su final, para reconocerla. */
function describe(key: string | null) {
  return { key: key === null ? null : { ending: key.slice(-4) } };
}

/** Clave de Claude: verla, guardarla, probarla y quitarla. */
export async function registerAi(app: FastifyInstance, options: AiOptions): Promise<void> {
  const store = new KeyStore(options.keysFile);
  const send = options.fetch ?? fetch;

  await app.register(async (routes) => {
    routes.addHook("onRequest", async (_request, reply) => {
      reply.header("cache-control", "no-store");
    });

    // No se usa 401, que para la interfaz significa que hay que iniciar sesión.
    routes.setErrorHandler((error, request, reply) => {
      if (!(error instanceof ClaudeError)) throw error;
      request.log.warn({ problem: error.problem }, "Claude no respondió");
      return reply.code(error.problem === "offline" ? 502 : 422).send({ error: error.problem });
    });

    routes.get("/api/ai/key", async (request) => describe(store.get(userId(request))));

    routes.put<{ Body: { key: string } }>(
      "/api/ai/key",
      { schema: { body: keySchema } },
      async (request) => {
        const key = request.body.key.trim();
        // Con espacios u otros signos no puede viajar en un pedido.
        if (!/^[\x21-\x7e]+$/.test(key)) throw new ClaudeError("invalid_key", undefined);
        await checkKey(key, send);
        store.set(userId(request), key);
        return describe(key);
      },
    );

    routes.delete("/api/ai/key", async (request) => {
      store.delete(userId(request));
      return describe(null);
    });

    routes.post<{ Body: { language: "es" | "en" } }>(
      "/api/ai/key/test",
      { schema: { body: testSchema } },
      async (request, reply) => {
        const key = store.get(userId(request));
        if (key === null) return reply.code(404).send({ error: "no_key" });
        return { reply: await greet(key, request.body.language, send) };
      },
    );
  });
}
