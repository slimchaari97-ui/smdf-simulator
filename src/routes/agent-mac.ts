import type { FastifyRequest } from "fastify";
import type { SMDFManifest } from "../types/nacef.js";

export function resolveAgentMac(
  request: FastifyRequest,
  mode: SMDFManifest["type"],
): string {
  const header = request.headers["x-agent-mac"];
  const agentMac = (Array.isArray(header) ? header[0] : header)?.trim();
  return agentMac || (mode === "TERMINAL" ? "TERMINAL" : "");
}
