import { randomUUID } from "node:crypto";
import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { NacefError, okResponse } from "../errors/nacef-error.js";
import { nacefGuard } from "../hooks/server-guards.js";
import { resolveAgentMac } from "./agent-mac.js";

const logEntrySchema = z.object({
  module: z.string().min(1),
  operation: z.string().min(1),
  level: z.enum(["INFO", "ERROR"]),
  message: z.string().min(1),
});

const logRoutes: FastifyPluginAsync = async (app) => {
  app.post(
    "/log/",
    { preHandler: nacefGuard },
    async (request, reply) => {
      const parsedBody = logEntrySchema.safeParse(request.body);
      if (!parsedBody.success) {
        throw new NacefError(500, 400, "Invalid SICLogEntry payload");
      }

      const { store } = request.server;
      const manifest = store.getManifest();
      store.auditLogs.push({
        id: randomUUID(),
        timestamp: new Date().toISOString(),
        agentMac: resolveAgentMac(request, manifest.type),
        ...parsedBody.data,
      });

      return reply.code(200).send(okResponse("LOG_RECORDED"));
    },
  );
};

export default logRoutes;
