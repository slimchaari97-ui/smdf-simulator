import { describe, expect, it } from "vitest";
import { env } from "../src/config/env.js";
import { buildApp } from "../src/app.js";

const headers = { "x-agent-mac": "00:11:22:33:44:55" };
const secondAgentHeaders = { "x-agent-mac": "AA:BB:CC:DD:EE:FF" };
const url = "/sync/request/";

function setCertificateGenerated(app: ReturnType<typeof buildApp>): void {
  app.store.manifest.status = "NOT_SYNCHRONIZED";
  Object.assign(app.store.manifest.certificateInfo, {
    certRequestStatus: "CERTIFICATE_GENERATED",
    expirationDate: "2999-01-01T00:00:00.000Z",
    expired: false,
    revoked: false,
  });
}

describe("POST /sync/request/", () => {
  it("requires a generated certificate", async () => {
    const app = buildApp();
    app.store.manifest.status = "NOT_SYNCHRONIZED";

    try {
      const response = await app.inject({ method: "POST", url, headers, payload: {} });
      expect(response.statusCode).toBe(400);
      expect(response.json().errorCode).toBe(513);
    } finally {
      await app.close();
    }
  });

  it("rejects synchronization while offline", async () => {
    const app = buildApp();
    setCertificateGenerated(app);
    app.store.manifest.state = "Offline";

    try {
      const response = await app.inject({ method: "POST", url, headers, payload: {} });
      expect(response.statusCode).toBe(400);
      expect(response.json().errorCode).toBe(512);
    } finally {
      await app.close();
    }
  });

  it("rejects an expired certificate", async () => {
    const app = buildApp();
    setCertificateGenerated(app);
    app.store.manifest.certificateInfo.expirationDate =
      "2000-01-01T00:00:00.000Z";

    try {
      const response = await app.inject({ method: "POST", url, headers, payload: {} });
      expect(response.statusCode).toBe(400);
      expect(response.json().errorCode).toBe(518);
    } finally {
      await app.close();
    }
  });

  it("rejects a revoked certificate", async () => {
    const app = buildApp();
    setCertificateGenerated(app);
    app.store.manifest.certificateInfo.revoked = true;

    try {
      const response = await app.inject({ method: "POST", url, headers, payload: {} });
      expect(response.statusCode).toBe(400);
      expect(response.json().errorCode).toBe(519);
    } finally {
      await app.close();
    }
  });

  it("synchronizes, creates Ticket 0, resets offline tickets, and releases the lock", async () => {
    const app = buildApp();
    setCertificateGenerated(app);
    app.store.manifest.availableOfflineTickets = 3;

    try {
      const response = await app.inject({ method: "POST", url, headers, payload: {} });
      const manifest = response.json().object;

      expect(response.statusCode).toBe(200);
      expect(manifest.status).toBe("SYNCHRONIZED");
      expect(manifest.synchronizationRate).toBe(100);
      expect(manifest.ticketZeroQRCode).toEqual(expect.any(String));
      expect(manifest.ticketZeroQRCode.length).toBeGreaterThan(0);
      expect(manifest.availableOfflineTickets).toBe(env.OFFLINE_TICKET_QUOTA);
      expect(app.store.syncLock).toBeNull();
    } finally {
      await app.close();
    }
  });

  it("rejects a second agent while another agent holds the lock", async () => {
    const app = buildApp();
    setCertificateGenerated(app);
    app.store.syncLock = {
      agentMac: "00:11:22:33:44:55",
      expiresAt: Date.now() + 60_000,
    };

    try {
      const response = await app.inject({
        method: "POST",
        url,
        headers: secondAgentHeaders,
        payload: {},
      });
      expect(response.statusCode).toBe(400);
      expect(response.json().errorCode).toBe(517);
    } finally {
      await app.close();
    }
  });
});
