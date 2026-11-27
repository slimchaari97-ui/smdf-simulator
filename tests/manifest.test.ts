import { describe, expect, it } from "vitest";
import { buildApp } from "../src/app.js";

describe("GET /manifest/", () => {
  it("returns all SMDF manifest fields in the standard response envelope", async () => {
    const app = buildApp();

    try {
      const response = await app.inject({
        method: "GET",
        url: "/manifest/",
        headers: { "x-agent-mac": "00:11:22:33:44:55" },
      });
      const body = response.json();
      const manifest = body.object;

      expect(response.statusCode).toBe(200);
      expect(body).toEqual({
        object: expect.any(Object),
        errorCode: null,
        message: null,
      });
      expect(Object.keys(manifest).sort()).toEqual(
        [
          "imdf",
          "status",
          "version",
          "type",
          "certificateInfo",
          "maintenanceEnabled",
          "state",
          "ticketZeroQRCode",
          "synchronizationRate",
          "versionInfo",
          "availableOfflineTickets",
        ].sort(),
      );
      expect(manifest).toMatchObject({
        imdf: expect.any(String),
        status: "FACTORY",
        version: expect.any(String),
        type: "SERVER",
        certificateInfo: {
          certRequestStatus: null,
          issuanceDate: null,
          expirationDate: null,
          expired: expect.any(Boolean),
          revoked: expect.any(Boolean),
        },
        maintenanceEnabled: expect.any(Boolean),
        state: "Online",
        ticketZeroQRCode: null,
        synchronizationRate: expect.any(Number),
        versionInfo: {
          smdf: {
            version: expect.any(String),
            updateRequired: expect.any(Boolean),
          },
          agents: expect.any(Object),
        },
        availableOfflineTickets: expect.any(Number),
      });
    } finally {
      await app.close();
    }
  });
});
