import { describe, expect, it } from "vitest";
import { buildApp } from "../src/app.js";

const headers = { "x-agent-mac": "00:11:22:33:44:55" };

function prepareSynchronizedApp() {
  const app = buildApp();
  app.store.manifest.status = "SYNCHRONIZED";
  app.store.manifest.state = "Online";
  app.store.manifest.certificateInfo.expirationDate =
    "2999-01-01T00:00:00.000Z";
  app.store.manifest.certificateInfo.revoked = false;
  return app;
}

function makeSignaturePayload(ticket: unknown) {
  return {
    base64Ticket: Buffer.from(JSON.stringify(ticket)).toString("base64"),
    totalHT: 12.5,
    totalTax: 2.5,
    operationType: "SALE",
    transactionType: "PURCHASE",
  };
}

describe("POST /signature/request/", () => {
  it("signs online and offline tickets", async () => {
    const app = prepareSynchronizedApp();
    const onlinePayload = makeSignaturePayload({ id: "online-1" });

    try {
      const onlineResponse = await app.inject({
        method: "POST",
        url: "/signature/request/",
        headers,
        payload: onlinePayload,
      });
      expect(onlineResponse.statusCode).toBe(200);
      expect(onlineResponse.json().object).toMatchObject({
        ticketIdentifier: "TKT-IMDF-DEV-0001-1",
        qrcodeImage: expect.any(String),
      });
      expect(app.store.signedTickets[0]).toMatchObject({
        agentMac: headers["x-agent-mac"],
        ticket: { id: "online-1" },
      });

      app.store.manifest.state = "Offline";
      app.store.manifest.availableOfflineTickets = 3;
      const offlineResponse = await app.inject({
        method: "POST",
        url: "/signature/request/",
        headers,
        payload: makeSignaturePayload({ id: "offline-1" }),
      });
      expect(offlineResponse.statusCode).toBe(200);
      expect(app.store.manifest.availableOfflineTickets).toBe(2);
    } finally {
      await app.close();
    }
  });

  it.each([
    { name: "malformed Base64", base64Ticket: "%%%=" },
    {
      name: "invalid JSON",
      base64Ticket: Buffer.from("not json").toString("base64"),
    },
    {
      name: "control characters in string values",
      base64Ticket: Buffer.from(JSON.stringify({ field: "bad\u0001value" })).toString(
        "base64",
      ),
    },
    {
      name: "control characters in object keys",
      base64Ticket: Buffer.from('{"bad\\u007fkey":"value"}').toString("base64"),
    },
  ])("rejects $name", async ({ base64Ticket }) => {
    const app = prepareSynchronizedApp();

    try {
      const response = await app.inject({
        method: "POST",
        url: "/signature/request/",
        headers,
        payload: { ...makeSignaturePayload({ ok: true }), base64Ticket },
      });

      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({
        errorCode: 500,
        message: "Invalid E0803 base64Ticket payload",
      });
    } finally {
      await app.close();
    }
  });

  it("rejects an invalid SMDFTicketInfo body", async () => {
    const app = prepareSynchronizedApp();

    try {
      const response = await app.inject({
        method: "POST",
        url: "/signature/request/",
        headers,
        payload: { base64Ticket: "e30=" },
      });
      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({
        errorCode: 500,
        message: "Invalid SMDFTicketInfo payload",
      });
    } finally {
      await app.close();
    }
  });

  it.each([
    { status: "CERT_REQUESTED" as const, expectedCode: 509 },
    { status: "MAINTENANCE" as const, expectedCode: 506 },
    { status: "SUSPENDED" as const, expectedCode: 506 },
  ])("rejects status $status with error $expectedCode", async ({
    status,
    expectedCode,
  }) => {
    const app = prepareSynchronizedApp();
    app.store.manifest.status = status;

    try {
      const response = await app.inject({
        method: "POST",
        url: "/signature/request/",
        headers,
        payload: makeSignaturePayload({ ok: true }),
      });
      expect(response.statusCode).toBe(400);
      expect(response.json().errorCode).toBe(expectedCode);
    } finally {
      await app.close();
    }
  });

  it("checks certificate expiry and revocation before the status", async () => {
    const expiredApp = prepareSynchronizedApp();
    expiredApp.store.manifest.status = "MAINTENANCE";
    expiredApp.store.manifest.certificateInfo.expirationDate =
      "2000-01-01T00:00:00.000Z";

    try {
      const response = await expiredApp.inject({
        method: "POST",
        url: "/signature/request/",
        headers,
        payload: makeSignaturePayload({ ok: true }),
      });
      expect(response.statusCode).toBe(400);
      expect(response.json().errorCode).toBe(518);
    } finally {
      await expiredApp.close();
    }

    const revokedApp = prepareSynchronizedApp();
    revokedApp.store.manifest.certificateInfo.revoked = true;

    try {
      const response = await revokedApp.inject({
        method: "POST",
        url: "/signature/request/",
        headers,
        payload: makeSignaturePayload({ ok: true }),
      });
      expect(response.statusCode).toBe(400);
      expect(response.json().errorCode).toBe(519);
    } finally {
      await revokedApp.close();
    }
  });

  it("decrements offline quota to zero and then requires synchronization", async () => {
    const app = prepareSynchronizedApp();
    app.store.manifest.state = "Offline";
    app.store.manifest.availableOfflineTickets = 2;

    try {
      const first = await app.inject({
        method: "POST",
        url: "/signature/request/",
        headers,
        payload: makeSignaturePayload({ sequence: 1 }),
      });
      const second = await app.inject({
        method: "POST",
        url: "/signature/request/",
        headers,
        payload: makeSignaturePayload({ sequence: 2 }),
      });

      expect(first.statusCode).toBe(200);
      expect(second.statusCode).toBe(200);
      expect(app.store.manifest.availableOfflineTickets).toBe(0);
      expect(app.store.manifest.status).toBe("NOT_SYNCHRONIZED");

      const third = await app.inject({
        method: "POST",
        url: "/signature/request/",
        headers,
        payload: makeSignaturePayload({ sequence: 3 }),
      });
      expect(third.statusCode).toBe(400);
      expect(third.json().errorCode).toBe(509);
    } finally {
      await app.close();
    }
  });
});
