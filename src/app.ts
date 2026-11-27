import Fastify from "fastify";
import { env } from "./config/env.js";
import { NacefError } from "./errors/nacef-error.js";
import certificateRoutes from "./routes/certificate.js";
import logRoutes from "./routes/log.js";
import manifestRoutes from "./routes/manifest.js";
import signatureRoutes from "./routes/signature.js";
import simRoutes from "./routes/sim.js";
import syncRoutes from "./routes/sync.js";
import { attachStore } from "./state/store.js";

export function buildApp() {
  const app = Fastify({ logger: true });
  attachStore(app);

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof NacefError) {
      return reply.code(error.httpStatus).send({
        object: null,
        errorCode: error.errorCode,
        message: error.message,
      });
    }

    request.log.error(error);
    return reply.code(500).send({
      object: null,
      errorCode: 500,
      message: "Internal server error",
    });
  });

  app.get("/health", async () => ({
    status: "ok",
    mode: env.SMDF_MODE,
    uptime: process.uptime(),
  }));

  app.register(manifestRoutes);
  app.register(certificateRoutes);
  app.register(syncRoutes);
  app.register(signatureRoutes);
  app.register(logRoutes);
  app.register(simRoutes);

  return app;
}
