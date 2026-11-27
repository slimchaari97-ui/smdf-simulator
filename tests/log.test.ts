import { describe, expect, it } from "vitest";
import { buildApp } from "../src/app.js";

const headers = { "x-agent-mac": "00:11:22:33:44:55" };

describe("POST /log/", () => {
  it.each(["INFO", "ERROR"] as const)("persists a valid %s entry", async (level) => {
    const app = buildApp();
    app.store.manifest.status = "SYNCHRONIZED";
    const logEntry = {
      module: "ticket",
      operation: "sign",
      level,
      message: "Ticket operation recorded",
    };

    try {
      const response = await app.inject({
        method: "POST",
        url: "/log/",
        headers,
        payload: logEntry,
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toEqual({
        object: "LOG_RECORDED",
        errorCode: null,
        message: null,
      });
      expect(app.store.auditLogs).toHaveLength(1);
      expect(app.store.auditLogs[0]).toMatchObject({
        ...logEntry,
        agentMac: headers["x-agent-mac"],
      });
      expect(Number.isNaN(Date.parse(app.store.auditLogs[0].timestamp))).toBe(false);
    } finally {
      await app.close();
    }
  });

  it("rejects an invalid SICLogEntry payload", async () => {
    const app = buildApp();
    app.store.manifest.status = "SYNCHRONIZED";

    try {
      const response = await app.inject({
        method: "POST",
        url: "/log/",
        headers,
        payload: { module: "ticket", level: "DEBUG" },
      });

      expect(response.statusCode).toBe(400);
      expect(response.json()).toMatchObject({
        errorCode: 500,
        message: "Invalid SICLogEntry payload",
      });
      expect(app.store.auditLogs).toEqual([]);
    } finally {
      await app.close();
    }
  });
});
