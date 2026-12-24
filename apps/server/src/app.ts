import { existsSync } from "node:fs";
import type { DatabaseSync } from "node:sqlite";
import helmet from "@fastify/helmet";
import fastifyStatic from "@fastify/static";
import Fastify, { type FastifyError, type FastifyInstance } from "fastify";
import { type AiOptions, registerAi } from "./ai/routes.js";
import { isApiUrl, registerAuth } from "./auth/routes.js";

export interface AppOptions {
  db: DatabaseSync;
  /** Uso en la propia computadora, sin pedir nombre ni clave. */
  local?: boolean;
  /** Conexión con Claude. Sin ella, las rutas de IA no existen. */
  ai?: AiOptions;
  /** Carpeta con la interfaz ya compilada. Sin ella solo responde la API. */
  webRoot?: string;
  logger?: boolean | { level: string };
  /** Indica que delante hay un proxy propio que informa de la dirección y el HTTPS. */
  trustProxy?: boolean;
}

export async function buildApp(options: AppOptions): Promise<FastifyInstance> {
  const { db, local = false } = options;
  const app = Fastify({
    logger: options.logger ?? false,
    // Solo se cree a un proxy del mismo equipo o de su red interna, como la de
    // Docker. Lo que diga cualquier otra dirección podría ser inventado.
    trustProxy: options.trustProxy ? "loopback, uniquelocal" : false,
  });

  // Los detalles de un fallo interno van al registro, no a la respuesta.
  app.setErrorHandler((error: FastifyError, request, reply) => {
    const status = error.statusCode ?? 500;
    if (status >= 500) request.log.error(error);
    const code = status >= 500 ? "internal" : status === 429 ? "too_many_attempts" : "bad_request";
    return reply.code(status).send({ error: code });
  });

  // Caddy se encarga del HTTPS (sub-fase 0.6). Forzarlo aquí impediría abrir
  // Retenia desde el teléfono en la red de casa, que va por HTTP.
  await app.register(helmet, {
    strictTransportSecurity: false,
    contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } },
  });

  await registerAuth(app, { db, local });
  if (options.ai) await registerAi(app, options.ai);

  app.get("/api/health", { config: { public: true } }, async (_request, reply) => {
    reply.header("cache-control", "no-store");
    db.prepare("SELECT 1").get();
    return { app: "retenia", status: "ok" };
  });

  const hasWeb = options.webRoot !== undefined && existsSync(options.webRoot);
  if (hasWeb) {
    await app.register(fastifyStatic, { root: options.webRoot as string });
  }

  app.setNotFoundHandler((request, reply) => {
    // Las pantallas las resuelve la interfaz, así que toda ruta que pida una
    // página recibe index.html. La API y los archivos que faltan dan 404.
    const wantsPage = request.method === "GET" && request.headers.accept?.includes("text/html");
    if (hasWeb && wantsPage && !isApiUrl(request.url)) {
      return reply.sendFile("index.html");
    }
    return reply.code(404).send({ error: "not_found" });
  });

  return app;
}
