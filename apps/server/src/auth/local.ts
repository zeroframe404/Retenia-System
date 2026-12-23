import type { FastifyInstance } from "fastify";
import { ensureLocalUser } from "./accounts.js";
import type { AuthOptions } from "./routes.js";
import { isApiRequest } from "./routes.js";

const LOCAL_NAMES = new Set(["127.0.0.1", "localhost", "[::1]"]);

/**
 * Uso en la propia computadora: no se pide clave, así que hay que impedir que
 * una página web cualquiera, abierta en el mismo navegador, use Retenia.
 */
export function registerLocalAccess(app: FastifyInstance, { db }: AuthOptions): void {
  const user = ensureLocalUser(db);

  app.addHook("onRequest", async (request, reply) => {
    // Un dominio ajeno puede apuntar a 127.0.0.1, pero no cambiar este nombre.
    const isLocalName = LOCAL_NAMES.has(request.host.replace(/:\d+$/, ""));
    // El navegador dice de dónde viene cada pedido, y la página no puede mentir.
    const site = request.headers["sec-fetch-site"];
    const isOwnPage = site === undefined || site === "same-origin" || site === "none";
    if (!isLocalName || (isApiRequest(request) && !isOwnPage)) {
      return reply.code(403).send({ error: "forbidden" });
    }
    request.user = user;
  });

  app.get("/api/session", async () => ({ user: { name: user.name }, local: true }));
}
