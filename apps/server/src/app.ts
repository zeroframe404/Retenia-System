import { existsSync } from "node:fs";
import helmet from "@fastify/helmet";
import fastifyStatic from "@fastify/static";
import Fastify, { type FastifyInstance } from "fastify";

export interface AppOptions {
  isDatabaseReady: () => Promise<boolean>;
  /** Carpeta con la interfaz ya compilada. Sin ella solo responde la API. */
  webRoot?: string;
  logger?: boolean;
}

function isApiUrl(url: string): boolean {
  return /^\/api(?:[/?]|$)/.test(url);
}

export async function buildApp(options: AppOptions): Promise<FastifyInstance> {
  const app = Fastify({ logger: options.logger ?? false });

  // Caddy se encarga del HTTPS (sub-fase 0.5). Forzarlo aquí impediría abrir
  // Retenia desde el teléfono en la red de casa, que va por HTTP.
  await app.register(helmet, {
    strictTransportSecurity: false,
    contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } },
  });

  app.get("/api/health", async (_request, reply) => {
    reply.header("cache-control", "no-store");
    if (await options.isDatabaseReady()) return { status: "ok" };
    return reply.code(503).send({ status: "no_database" });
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
