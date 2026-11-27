export const NACEF_ERROR_MESSAGES = {
  500: "Internal server error",
  501: "Operation not supported",
  506: "Invalid request",
  509: "Authentication required",
  512: "Invalid SMDF status",
  513: "Invalid SMDF state",
  516: "Agent is not registered",
  517: "Certificate request not found",
  518: "Synchronization is already in progress",
  519: "No offline tickets available",
  523: "Invalid ticket",
  600: "Operation failed",
  613: "Certificate request rejected",
} as const;

export type NacefErrorCode = keyof typeof NACEF_ERROR_MESSAGES;
