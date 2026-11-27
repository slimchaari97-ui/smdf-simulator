import type { FastifyReply, FastifyRequest } from "fastify";
import { NacefError } from "../errors/nacef-error.js";

const FACTORY_ALLOWED_ROUTES = new Set([
  "GET /manifest",
  "POST /certificate/request",
]);

export async function nacefGuard(
  request: FastifyRequest,
  _reply: FastifyReply,
): Promise<void> {
  const { store } = request.server;

  if (store.injectedError !== null) {
    const errorCode = store.injectedError;
    store.injectedError = null;
    throw new NacefError(errorCode);
  }

  const manifest = store.getManifest();
  if (manifest.type === "SERVER") {
    const header = request.headers["x-agent-mac"];
    const agentMac = (Array.isArray(header) ? header[0] : header)?.trim();
    const isRegistered =
      agentMac !== undefined &&
      agentMac.length > 0 &&
      [...store.registeredAgents].some(
        (registeredMac) => registeredMac.toUpperCase() === agentMac.toUpperCase(),
      );

    if (!isRegistered) {
      throw new NacefError(501, 401, "Unauthorized or unregistered agent MAC");
    }
  }

  if (manifest.status === "FACTORY") {
    const path = request.url.split("?")[0].replace(/\/+$/, "") || "/";
    if (!FACTORY_ALLOWED_ROUTES.has(`${request.method} ${path}`)) {
      throw new NacefError(501, 401, "Operation not allowed in FACTORY state");
    }
  }
}
