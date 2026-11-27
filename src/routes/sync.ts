import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { env } from "../config/env.js";
import { NacefError, okResponse } from "../errors/nacef-error.js";
import { nacefGuard } from "../hooks/server-guards.js";
import { generateTicketZeroQRCode } from "../qr/generator.js";
import { acquireSyncLock, releaseSyncLock } from "../state/sync-lock.js";
import { resolveAgentMac } from "./agent-mac.js";

const syncRequestSchema = z.object({
  requestPINupdate: z.boolean().optional().default(false),
  updateSMDFURL: z.boolean().optional().default(false),
});

const syncRoutes: FastifyPluginAsync = async (app) => {
  app.post(
    "/sync/request/",
    { preHandler: nacefGuard },
    async (request, reply) => {
      const parsedBody = syncRequestSchema.safeParse(request.body);
      if (!parsedBody.success) {
        throw new NacefError(500, 400, "Invalid sync request payload");
      }

      const { store } = request.server;
      const manifest = store.getManifest();
      const agentMac = resolveAgentMac(request, manifest.type);
      acquireSyncLock(store, agentMac, env.SYNC_LOCK_TTL_SECONDS);

      if (manifest.state === "Offline") {
        throw new NacefError(512);
      }

      const { certificateInfo } = manifest;
      if (certificateInfo.certRequestStatus !== "CERTIFICATE_GENERATED") {
        throw new NacefError(513);
      }
      if (certificateInfo.expired) {
        throw new NacefError(518);
      }
      if (certificateInfo.revoked) {
        throw new NacefError(519);
      }

      store.manifest.status = "SYNCHRONIZED";
      store.manifest.synchronizationRate = 100;
      store.manifest.availableOfflineTickets = env.OFFLINE_TICKET_QUOTA;

      if (store.manifest.ticketZeroQRCode === null) {
        store.manifest.ticketZeroQRCode = await generateTicketZeroQRCode(
          store.manifest.imdf,
        );
      }

      releaseSyncLock(store, agentMac);
      return reply.code(200).send(okResponse(store.getManifest()));
    },
  );
};

export default syncRoutes;
