import { z } from "zod";
import type { SmdfStatus } from "../types/nacef.js";

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(10004),
  HOST: z.string().default("0.0.0.0"),
  SMDF_MODE: z.enum(["SERVER", "TERMINAL"]).default("SERVER"),
  INITIAL_STATUS: z
    .enum([
      "FACTORY",
      "CERT_REQUESTED",
      "SYNCHRONIZED",
      "NOT_SYNCHRONIZED",
      "SYNCHRONIZATION_IN_PROGRESS",
      "MAINTENANCE",
      "SUSPENDED",
    ])
    .default("FACTORY"),
  OFFLINE_TICKET_QUOTA: z.coerce.number().int().nonnegative().default(50),
  SYNC_LOCK_TTL_SECONDS: z.coerce.number().int().positive().default(600),
});

export const env: z.infer<typeof envSchema> & { INITIAL_STATUS: SmdfStatus } =
  envSchema.parse(process.env);
