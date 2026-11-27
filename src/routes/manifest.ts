import type { FastifyPluginAsync, FastifyRequest } from "fastify";
import { nacefGuard } from "../hooks/server-guards.js";
import { okResponse } from "../errors/nacef-error.js";

const manifestRoutes: FastifyPluginAsync = async (app) => {
  const handler = async (request: FastifyRequest) =>
    okResponse(request.server.store.getManifest());

  app.get(
    "/manifest/",
    { preHandler: nacefGuard },
    handler,
  );
  app.get("/manifest", { preHandler: nacefGuard }, handler);
};

export default manifestRoutes;
