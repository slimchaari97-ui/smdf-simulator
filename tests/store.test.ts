import { describe, expect, it } from "vitest";
import { env } from "../src/config/env.js";
import { SmdfStore } from "../src/state/store.js";

describe("SmdfStore", () => {
  it("starts with configured manifest defaults and development agents", () => {
    const store = new SmdfStore();
    const manifest = store.getManifest();

    expect(manifest.status).toBe("FACTORY");
    expect(manifest.status).toBe(env.INITIAL_STATUS);
    expect(manifest.imdf).toBe("IMDF-DEV-0001");
    expect(manifest.type).toBe(env.SMDF_MODE);
    expect(manifest.state).toBe("Online");
    expect(manifest.availableOfflineTickets).toBe(env.OFFLINE_TICKET_QUOTA);
    expect([...store.registeredAgents]).toEqual([
      "00:11:22:33:44:55",
      "AA:BB:CC:DD:EE:FF",
    ]);
  });

  it("computes certificate expiration dynamically", () => {
    const store = new SmdfStore();
    store.manifest.certificateInfo.expirationDate = "2000-01-01T00:00:00.000Z";

    expect(store.getManifest().certificateInfo.expired).toBe(true);

    store.manifest.certificateInfo.expirationDate = "2999-01-01T00:00:00.000Z";
    expect(store.getManifest().certificateInfo.expired).toBe(false);
  });

  it("restores initial defaults on reset", () => {
    const store = new SmdfStore();
    store.manifest.status = "SUSPENDED";
    store.cashRegisterInfo = {
      model: "Mock Register",
      serialNumber: "REGISTER-001",
      version: "1.0.0",
    };
    store.registeredAgents.clear();
    store.ticketSequence = 4;
    store.signedTickets.push({
      ticketId: "ticket-1",
      agentMac: "00:11:22:33:44:55",
      signedAt: new Date().toISOString(),
      ticket: {},
    });
    store.auditLogs.push({
      id: "log-1",
      timestamp: new Date().toISOString(),
      agentMac: null,
      module: "test",
      operation: "test",
      level: "INFO",
      message: "test",
    });
    store.syncLock = { agentMac: "00:11:22:33:44:55", expiresAt: Date.now() };
    store.injectedError = 500;

    store.reset();

    expect(store.getManifest().status).toBe("FACTORY");
    expect(store.cashRegisterInfo).toBeNull();
    expect([...store.registeredAgents]).toEqual([
      "00:11:22:33:44:55",
      "AA:BB:CC:DD:EE:FF",
    ]);
    expect(store.signedTickets).toEqual([]);
    expect(store.ticketSequence).toBe(0);
    expect(store.auditLogs).toEqual([]);
    expect(store.syncLock).toBeNull();
    expect(store.injectedError).toBeNull();
  });
});
