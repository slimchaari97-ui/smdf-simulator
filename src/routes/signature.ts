import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { NacefError, okResponse } from "../errors/nacef-error.js";
import { nacefGuard } from "../hooks/server-guards.js";
import { generateSignedTicketQRCode } from "../qr/generator.js";
import { resolveAgentMac } from "./agent-mac.js";
import { validateAndDecodeBase64Ticket } from "../validators/ticket.js";

const signatureRequestSchema = z.object({
  base64Ticket: z.string().min(1),
  totalHT: z.number(),
  totalTax: z.number(),
  operationType: z.string().min(1),
  transactionType: z.string().min(1),
});

const signatureRoutes: FastifyPluginAsync = async (app) => {
  app.post(
    "/signature/request/",
    { preHandler: nacefGuard },
    async (request, reply) => {
      const parsedBody = signatureRequestSchema.safeParse(request.body);
      if (!parsedBody.success) {
        throw new NacefError(500, 400, "Invalid SMDFTicketInfo payload");
      }

      const { store } = request.server;
      const manifest = store.getManifest();

      if (manifest.certificateInfo.expired) {
        throw new NacefError(518);
      }
      if (manifest.certificateInfo.revoked) {
        throw new NacefError(519);
      }
      if (manifest.status === "MAINTENANCE" || manifest.status === "SUSPENDED") {
        throw new NacefError(506);
      }
      if (manifest.status !== "SYNCHRONIZED") {
        throw new NacefError(509);
      }

      const decodedTicket = validateAndDecodeBase64Ticket(
        parsedBody.data.base64Ticket,
      );
      store.ticketSequence += 1;
      const ticketIdentifier = `TKT-${manifest.imdf}-${store.ticketSequence}`;
      const agentMac = resolveAgentMac(request, manifest.type);
      const qrcodeImage = await generateSignedTicketQRCode({
        imdf: manifest.imdf,
        ticketIdentifier,
        mode: manifest.state === "Online" ? "ONLINE" : "OFFLINE",
        totalHT: parsedBody.data.totalHT,
        totalTax: parsedBody.data.totalTax,
      });

      if (manifest.state === "Offline") {
        store.manifest.availableOfflineTickets -= 1;
        if (store.manifest.availableOfflineTickets <= 0) {
          store.manifest.availableOfflineTickets = 0;
          store.manifest.status = "NOT_SYNCHRONIZED";
        }
      }

      store.signedTickets.push({
        ticketId: ticketIdentifier,
        agentMac,
        signedAt: new Date().toISOString(),
        ticket: decodedTicket,
      });

      return reply
        .code(200)
        .send(okResponse({ ticketIdentifier, qrcodeImage }));
    },
  );
};

export default signatureRoutes;
