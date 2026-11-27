import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { okResponse, NacefError } from "../errors/nacef-error.js";

const statusSchema = z.enum([
  "FACTORY",
  "CERT_REQUESTED",
  "SYNCHRONIZED",
  "NOT_SYNCHRONIZED",
  "SYNCHRONIZATION_IN_PROGRESS",
  "MAINTENANCE",
  "SUSPENDED",
]);

const simStateSchema = z.object({
  status: statusSchema.optional(),
  state: z.enum(["Online", "Offline"]).optional(),
  availableOfflineTickets: z.number().int().nonnegative().optional(),
  expirationDate: z.string().nullable().optional(),
  revoked: z.boolean().optional(),
  addAgentMac: z.string().min(1).optional(),
  removeAgentMac: z.string().min(1).optional(),
});

const injectErrorSchema = z.object({
  errorCode: z.number().int(),
});

const simRoutes: FastifyPluginAsync = async (app) => {
  app.post("/_sim/reset", async (request, reply) => {
    request.server.store.reset();
    return reply.code(200).send(okResponse(request.server.store.getManifest()));
  });

  app.post("/_sim/approve-cert", async (request, reply) => {
    const now = new Date();
    const expirationDate = new Date(now);
    expirationDate.setUTCFullYear(expirationDate.getUTCFullYear() + 1);
    Object.assign(request.server.store.manifest.certificateInfo, {
      certRequestStatus: "CERTIFICATE_GENERATED",
      issuanceDate: now.toISOString(),
      expirationDate: expirationDate.toISOString(),
      expired: false,
      revoked: false,
    });

    return reply
      .code(200)
      .send(okResponse(request.server.store.getManifest()));
  });

  app.post("/_sim/state", async (request, reply) => {
    const parsedBody = simStateSchema.safeParse(request.body);
    if (!parsedBody.success) {
      throw new NacefError(500, 400, "Invalid simulation state payload");
    }

    const { store } = request.server;
    const overrides = parsedBody.data;
    if (overrides.status !== undefined) {
      store.manifest.status = overrides.status;
    }
    if (overrides.state !== undefined) {
      store.manifest.state = overrides.state;
    }
    if (overrides.availableOfflineTickets !== undefined) {
      store.manifest.availableOfflineTickets = overrides.availableOfflineTickets;
    }
    if (overrides.expirationDate !== undefined) {
      store.manifest.certificateInfo.expirationDate = overrides.expirationDate;
    }
    if (overrides.revoked !== undefined) {
      store.manifest.certificateInfo.revoked = overrides.revoked;
    }
    if (overrides.addAgentMac !== undefined) {
      store.registeredAgents.add(overrides.addAgentMac);
    }
    if (overrides.removeAgentMac !== undefined) {
      store.registeredAgents.delete(overrides.removeAgentMac);
    }

    return reply.code(200).send(okResponse(store.getManifest()));
  });

  app.post("/_sim/inject-error", async (request, reply) => {
    const parsedBody = injectErrorSchema.safeParse(request.body);
    if (!parsedBody.success) {
      throw new NacefError(500, 400, "Invalid injected error payload");
    }

    request.server.store.injectedError = parsedBody.data.errorCode;
    return reply
      .code(200)
      .send(okResponse({ injectedError: parsedBody.data.errorCode }));
  });

  app.get("/_sim/tickets", async (request, reply) =>
    reply.code(200).send(okResponse(request.server.store.signedTickets)),
  );

  app.get("/_sim/logs", async (request, reply) =>
    reply.code(200).send(okResponse(request.server.store.auditLogs)),
  );
};

export default simRoutes;
