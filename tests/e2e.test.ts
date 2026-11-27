import { describe, expect, it } from "vitest";
import { buildApp } from "../src/app.js";

const agentHeaders = { "x-agent-mac": "00:11:22:33:44:55" };

describe("full NACEF lifecycle", () => {
  it("runs from FACTORY through certification, sync, offline tickets, logging, and reset", async () => {
    const app = buildApp();
    const certificateBody = {
      cashRegisterInfo: {
        model: "Mock Register",
        serialNumber: "REGISTER-001",
        version: "1.0.0",
      },
    };
    const signatureBody = (sequence: number) => ({
      base64Ticket: Buffer.from(JSON.stringify({ sequence })).toString("base64"),
      totalHT: 10,
      totalTax: 2,
      operationType: "SALE",
      transactionType: "PURCHASE",
    });

    try {
      expect(app.store.getManifest().status).toBe("FACTORY");

      const certificate = await app.inject({
        method: "POST",
        url: "/certificate/request/",
        headers: agentHeaders,
        payload: certificateBody,
      });
      expect(certificate.statusCode).toBe(200);
      expect(certificate.json().object.status).toBe("CERT_REQUESTED");

      const approved = await app.inject({
        method: "POST",
        url: "/_sim/approve-cert",
        payload: {},
      });
      expect(approved.statusCode).toBe(200);
      expect(approved.json().object.certificateInfo.certRequestStatus).toBe(
        "CERTIFICATE_GENERATED",
      );

      const initialSync = await app.inject({
        method: "POST",
        url: "/sync/request/",
        headers: agentHeaders,
        payload: {},
      });
      expect(initialSync.statusCode).toBe(200);
      expect(initialSync.json().object.ticketZeroQRCode).toEqual(expect.any(String));

      const onlineTicket = await app.inject({
        method: "POST",
        url: "/signature/request/",
        headers: agentHeaders,
        payload: signatureBody(1),
      });
      expect(onlineTicket.statusCode).toBe(200);

      const offlineState = await app.inject({
        method: "POST",
        url: "/_sim/state",
        payload: { state: "Offline", availableOfflineTickets: 2 },
      });
      expect(offlineState.statusCode).toBe(200);

      for (const sequence of [2, 3]) {
        const offlineTicket = await app.inject({
          method: "POST",
          url: "/signature/request/",
          headers: agentHeaders,
          payload: signatureBody(sequence),
        });
        expect(offlineTicket.statusCode).toBe(200);
        expect(offlineTicket.json().object.qrcodeImage).toEqual(expect.any(String));
      }
      expect(app.store.manifest.availableOfflineTickets).toBe(0);
      expect(app.store.manifest.status).toBe("NOT_SYNCHRONIZED");

      const exhaustedTicket = await app.inject({
        method: "POST",
        url: "/signature/request/",
        headers: agentHeaders,
        payload: signatureBody(4),
      });
      expect(exhaustedTicket.statusCode).toBe(400);
      expect(exhaustedTicket.json().errorCode).toBe(509);

      const onlineState = await app.inject({
        method: "POST",
        url: "/_sim/state",
        payload: { state: "Online" },
      });
      expect(onlineState.statusCode).toBe(200);

      const resync = await app.inject({
        method: "POST",
        url: "/sync/request/",
        headers: agentHeaders,
        payload: {},
      });
      expect(resync.statusCode).toBe(200);
      expect(resync.json().object.status).toBe("SYNCHRONIZED");

      const resumedTicket = await app.inject({
        method: "POST",
        url: "/signature/request/",
        headers: agentHeaders,
        payload: signatureBody(5),
      });
      expect(resumedTicket.statusCode).toBe(200);

      const logEntry = await app.inject({
        method: "POST",
        url: "/log/",
        headers: agentHeaders,
        payload: {
          module: "e2e",
          operation: "lifecycle",
          level: "INFO",
          message: "Lifecycle completed",
        },
      });
      expect(logEntry.statusCode).toBe(200);

      const tickets = await app.inject({ method: "GET", url: "/_sim/tickets" });
      const logs = await app.inject({ method: "GET", url: "/_sim/logs" });
      expect(tickets.json().object).toHaveLength(4);
      expect(logs.json().object).toHaveLength(1);
      expect(logs.json().object[0]).toMatchObject({
        module: "e2e",
        operation: "lifecycle",
      });

      const injected = await app.inject({
        method: "POST",
        url: "/_sim/inject-error",
        payload: { errorCode: 600 },
      });
      expect(injected.statusCode).toBe(200);
      expect(app.store.injectedError).toBe(600);

      const reset = await app.inject({
        method: "POST",
        url: "/_sim/reset",
        payload: {},
      });
      expect(reset.statusCode).toBe(200);
      expect(reset.json().object.status).toBe("FACTORY");
      expect(app.store.injectedError).toBeNull();
      expect(app.store.signedTickets).toEqual([]);
      expect(app.store.auditLogs).toEqual([]);
    } finally {
      await app.close();
    }
  });
});
