import { describe, expect, it } from "vitest";
import { buildApp } from "../src/app.js";
import { NacefError, okResponse } from "../src/errors/nacef-error.js";

describe("NACEF errors", () => {
  it.each([
    { path: "/error-400", status: 400 },
    { path: "/error-401", status: 401 },
  ])("returns the NACEF envelope with HTTP $status", async ({ path, status }) => {
    const app = buildApp();
    app.get(path, async () => {
      throw new NacefError(509, status, "Test error");
    });

    try {
      const response = await app.inject({ method: "GET", url: path });

      expect(response.statusCode).toBe(status);
      expect(response.json()).toEqual({
        object: null,
        errorCode: 509,
        message: "Test error",
      });
    } finally {
      await app.close();
    }
  });

  it("wraps successful objects in the standard response envelope", () => {
    expect(okResponse({ id: "ticket-1" })).toEqual({
      object: { id: "ticket-1" },
      errorCode: null,
      message: null,
    });
  });
});
