import type { FastifyInstance } from "fastify";
import { env } from "../config/env.js";
import type {
  AuditLogRecord,
  SMDFManifest,
  SignedTicketRecord,
} from "../types/nacef.js";

const DEFAULT_AGENT_MACS = ["00:11:22:33:44:55", "AA:BB:CC:DD:EE:FF"];

export type CashRegisterInfo = {
  model: string;
  serialNumber: string;
  version: string;
};

declare module "fastify" {
  interface FastifyInstance {
    store: SmdfStore;
  }
}

export class SmdfStore {
  manifest: SMDFManifest;
  registeredAgents: Set<string>;
  cashRegisterInfo: CashRegisterInfo | null;
  signedTickets: SignedTicketRecord[];
  ticketSequence: number;
  auditLogs: AuditLogRecord[];
  syncLock: { agentMac: string; expiresAt: number } | null;
  injectedError: number | null;

  constructor() {
    this.manifest = this.createInitialManifest();
    this.registeredAgents = new Set(DEFAULT_AGENT_MACS);
    this.cashRegisterInfo = null;
    this.signedTickets = [];
    this.ticketSequence = 0;
    this.auditLogs = [];
    this.syncLock = null;
    this.injectedError = null;
  }

  getManifest(): SMDFManifest {
    const certificateInfo = { ...this.manifest.certificateInfo };
    certificateInfo.expired =
      certificateInfo.expirationDate !== null &&
      Date.parse(certificateInfo.expirationDate) <= Date.now();

    return {
      ...this.manifest,
      certificateInfo,
      versionInfo: {
        ...this.manifest.versionInfo,
        smdf: { ...this.manifest.versionInfo.smdf },
        agents: Object.fromEntries(
          Object.entries(this.manifest.versionInfo.agents).map(([mac, version]) => [
            mac,
            { ...version },
          ]),
        ),
      },
    };
  }

  reset(): void {
    this.manifest = this.createInitialManifest();
    this.registeredAgents = new Set(DEFAULT_AGENT_MACS);
    this.cashRegisterInfo = null;
    this.signedTickets = [];
    this.ticketSequence = 0;
    this.auditLogs = [];
    this.syncLock = null;
    this.injectedError = null;
  }

  private createInitialManifest(): SMDFManifest {
    return {
      imdf: "IMDF-DEV-0001",
      status: env.INITIAL_STATUS,
      version: "0.1.0",
      type: env.SMDF_MODE,
      certificateInfo: {
        certRequestStatus: null,
        issuanceDate: null,
        expirationDate: null,
        expired: false,
        revoked: false,
      },
      maintenanceEnabled: false,
      state: "Online",
      ticketZeroQRCode: null,
      synchronizationRate: 0,
      versionInfo: {
        smdf: { version: "0.1.0", updateRequired: false },
        agents: {},
      },
      availableOfflineTickets: env.OFFLINE_TICKET_QUOTA,
    };
  }
}

export function attachStore(app: FastifyInstance): SmdfStore {
  const store = new SmdfStore();
  app.decorate("store", store);
  return store;
}
