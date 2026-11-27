import { describe, expect, it } from "vitest";
import { buildApp } from "../src/app.js";
import { acquireSyncLock, releaseSyncLock } from "../src/state/sync-lock.js";
import { SmdfStore } from "../src/state/store.js";

describe("NACEF server guards", () => {
  it.each([
    { name: "missing", headers: {} },
    { name: "unregistered", headers: { "x-agent-mac": "12:34:56:78:90:AB" } },
  ])("rejects a $name agent MAC in SERVER mode", async ({ headers }) => {
    const app = buildApp();

    try {
      const response = await app.inject({
        method: "GET",
        url: "/manifest/",
        headers,
      });

      expect(response.statusCode).toBe(401);
      expect(response.json()).toEqual({
        object: null,
        errorCode: 501,
        message: "Unauthorized or unregistered agent MAC",
      });
    } finally {
      await app.close();
    }
  });

  it("allows a registered agent to read the manifest in FACTORY state", async () => {
    const app = buildApp();

    try {
      const response = await app.inject({
        method: "GET",
        url: "/manifest/",
        headers: { "X-Agent-MAC": " 00:11:22:33:44:55 " },
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().object.status).toBe("FACTORY");
    } finally {
      await app.close();
    }
  });

  it("blocks other protected routes in FACTORY state", async () => {
    const app = buildApp();

    try {
      const response = await app.inject({
        method: "POST",
        url: "/signature/request/",
        headers: { "x-agent-mac": "00:11:22:33:44:55" },
      });

      expect(response.statusCode).toBe(401);
      expect(response.json()).toEqual({
        object: null,
        errorCode: 501,
        message: "Operation not allowed in FACTORY state",
      });
    } finally {
      await app.close();
    }
  });

  it("consumes injected errors before running other guard checks", async () => {
    const app = buildApp();
    app.store.injectedError = 506;

    try {
      const response = await app.inject({ method: "GET", url: "/manifest/" });
      expect(response.statusCode).toBe(400);
      expect(response.json().errorCode).toBe(506);
      expect(app.store.injectedError).toBeNull();
    } finally {
      await app.close();
    }
  });
});

describe("synchronization lock", () => {
  const firstMac = "00:11:22:33:44:55";
  const secondMac = "AA:BB:CC:DD:EE:FF";

  it("allows the same agent to refresh its lock and rejects a different agent", () => {
    const store = new SmdfStore();

    acquireSyncLock(store, firstMac, 60);
    const firstExpiry = store.syncLock?.expiresAt;
    acquireSyncLock(store, firstMac, 120);
    expect(store.syncLock?.agentMac).toBe(firstMac);
    expect(store.syncLock?.expiresAt).toBeGreaterThan(firstExpiry ?? 0);
    expect(() => acquireSyncLock(store, secondMac, 60)).toThrowError(
      expect.objectContaining({ errorCode: 517 }),
    );
  });

  it("allows another agent after the lock is released or expires", () => {
    const store = new SmdfStore();

    acquireSyncLock(store, firstMac, 60);
    releaseSyncLock(store, secondMac);
    expect(store.syncLock?.agentMac).toBe(firstMac);
    releaseSyncLock(store, firstMac);
    acquireSyncLock(store, secondMac, 60);
    expect(store.syncLock?.agentMac).toBe(secondMac);

    store.syncLock = { agentMac: firstMac, expiresAt: Date.now() - 1 };
    acquireSyncLock(store, secondMac, 60);
    expect(store.syncLock?.agentMac).toBe(secondMac);
  });
});
