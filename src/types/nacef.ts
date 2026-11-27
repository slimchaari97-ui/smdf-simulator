export type NacefResponse<T> = {
  object: T | null;
  errorCode: number | null;
  message: string | null;
};

export type SmdfStatus =
  | "FACTORY"
  | "CERT_REQUESTED"
  | "SYNCHRONIZED"
  | "NOT_SYNCHRONIZED"
  | "SYNCHRONIZATION_IN_PROGRESS"
  | "MAINTENANCE"
  | "SUSPENDED";

export type SmdfState = "Online" | "Offline";

export type CertRequestStatus =
  | "CREATED"
  | "PIN_VALIDATED"
  | "CERTIFICATE_GENERATED"
  | "REJECTED";

export type CertificateInfo = {
  certRequestStatus: CertRequestStatus | null;
  issuanceDate: string | null;
  expirationDate: string | null;
  expired: boolean;
  revoked: boolean;
};

export type VersionInfo = {
  smdf: { version: string; updateRequired: boolean };
  agents: Record<string, { version: string; updateRequired: boolean }>;
};

export type SMDFManifest = {
  imdf: string;
  status: SmdfStatus;
  version: string;
  type: "SERVER" | "TERMINAL";
  certificateInfo: CertificateInfo;
  maintenanceEnabled: boolean;
  state: SmdfState;
  ticketZeroQRCode: string | null;
  synchronizationRate: number;
  versionInfo: VersionInfo;
  availableOfflineTickets: number;
};

export type SignedTicketRecord = {
  ticketId: string;
  agentMac: string;
  signedAt: string;
  ticket: unknown;
};

export type AuditLogRecord = {
  id: string;
  timestamp: string;
  agentMac: string | null;
  module: string;
  operation: string;
  level: "INFO" | "ERROR";
  message: string;
};
