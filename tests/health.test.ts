import { afterEach, describe, expect, it } from "vitest";
import { buildApp } from "../src/app.js";
import { env } from "../src/config/env.js";

describe("GET /health", () => {
  const app = buildApp();

  afterEach(async () => {
    await app.close();
  });

  it("returns the service status, configured mode, and uptime", async () => {
    const response = await app.inject({ method: "GET", url: "/health" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      status: "ok",
      mode: env.SMDF_MODE,
      uptime: expect.any(Number),
    });
  });
});
