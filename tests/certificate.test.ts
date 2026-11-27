import { describe, expect, it } from "vitest";
import { buildApp } from "../src/app.js";

const headers = { "x-agent-mac": "00:11:22:33:44:55" };
const secondAgentHeaders = { "x-agent-mac": "AA:BB:CC:DD:EE:FF" };
const validPayload = {
  cashRegisterInfo: {
    model: "Mock Register",
    serialNumber: "REGISTER-001",
    version: "1.0.0",
  },
};

describe("POST /certificate/request/", () => {
  it("moves a valid FACTORY request to CERT_REQUESTED and PIN_VALIDATED", async () => {
    const app = buildApp();

    try {
      const response = await app.inject({
        method: "POST",
        url: "/certificate/request/",
        headers,
        payload: validPayload,
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().object).toMatchObject({
        status: "CERT_REQUESTED",
        certificateInfo: { certRequestStatus: "PIN_VALIDATED" },
      });
      expect(app.store.cashRegisterInfo).toEqual(validPayload.cashRegisterInfo);
    } finally {
      await app.close();
    }
  });

  it("returns error 500 with HTTP 400 for an invalid payload", async () => {
    const app = buildApp();

    try {
      const response = await app.inject({
        method: "POST",
        url: "/certificate/request/",
        headers,
        payload: { cashRegisterInfo: { model: "" } },
      });

      expect(response.statusCode).toBe(400);
      expect(response.json().errorCode).toBe(500);
      expect(response.json().message).toBe("Invalid SICCertificateRequest payload");
    } finally {
      await app.close();
    }
  });

  it("rejects a certificate request while offline", async () => {
    const app = buildApp();
    app.store.manifest.state = "Offline";

    try {
      const response = await app.inject({
        method: "POST",
        url: "/certificate/request/",
        headers,
        payload: validPayload,
      });

      expect(response.statusCode).toBe(400);
      expect(response.json().errorCode).toBe(512);
    } finally {
      await app.close();
    }
  });

  it("rejects a request when an unexpired, unrevoked certificate exists", async () => {
    const app = buildApp();
    Object.assign(app.store.manifest.certificateInfo, {
      certRequestStatus: "CERTIFICATE_GENERATED",
      expirationDate: "2999-01-01T00:00:00.000Z",
      revoked: false,
    });

    try {
      const response = await app.inject({
        method: "POST",
        url: "/certificate/request/",
        headers,
        payload: validPayload,
      });

      expect(response.statusCode).toBe(400);
      expect(response.json().errorCode).toBe(523);
    } finally {
      await app.close();
    }
  });

  it("rejects a second agent while the certificate sync lock is active", async () => {
    const app = buildApp();
    app.store.syncLock = {
      agentMac: "00:11:22:33:44:55",
      expiresAt: Date.now() + 60_000,
    };

    try {
      const response = await app.inject({
        method: "POST",
        url: "/certificate/request/",
        headers: secondAgentHeaders,
        payload: validPayload,
      });

      expect(response.statusCode).toBe(400);
      expect(response.json().errorCode).toBe(517);
    } finally {
      await app.close();
    }
  });
});
