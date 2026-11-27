import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { env } from "../config/env.js";
import { NacefError, okResponse } from "../errors/nacef-error.js";
import { nacefGuard } from "../hooks/server-guards.js";
import { acquireSyncLock } from "../state/sync-lock.js";
import { resolveAgentMac } from "./agent-mac.js";

const certificateRequestSchema = z.object({
  cashRegisterInfo: z.object({
    model: z.string().min(1),
    serialNumber: z.string().min(1),
    version: z.string().min(1),
  }),
});

const certificateRoutes: FastifyPluginAsync = async (app) => {
  app.post(
    "/certificate/request/",
    { preHandler: nacefGuard },
    async (request, reply) => {
      const parsedBody = certificateRequestSchema.safeParse(request.body);
      if (!parsedBody.success) {
        throw new NacefError(500, 400, "Invalid SICCertificateRequest payload");
      }

      const { store } = request.server;
      const manifest = store.getManifest();
      const agentMac = resolveAgentMac(request, manifest.type);
      acquireSyncLock(store, agentMac, env.SYNC_LOCK_TTL_SECONDS);

      if (manifest.state === "Offline") {
        throw new NacefError(512);
      }

      const { certificateInfo } = manifest;
      if (
        certificateInfo.certRequestStatus === "CERTIFICATE_GENERATED" &&
        !certificateInfo.expired &&
        !certificateInfo.revoked
      ) {
        throw new NacefError(523);
      }

      store.cashRegisterInfo = parsedBody.data.cashRegisterInfo;
      store.manifest.status = "CERT_REQUESTED";
      store.manifest.certificateInfo.certRequestStatus = "PIN_VALIDATED";

      return reply.code(200).send(okResponse(store.getManifest()));
    },
  );
};

export default certificateRoutes;
