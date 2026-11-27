import { NacefError } from "../errors/nacef-error.js";

const BASE64_PATTERN =
  /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;

function containsControlCharacter(value: string): boolean {
  return [...value].some((character) => {
    const code = character.charCodeAt(0);
    return code <= 0x1f || code === 0x7f;
  });
}

function hasNoControlCharacters(value: unknown): boolean {
  if (typeof value === "string") {
    return !containsControlCharacter(value);
  }

  if (Array.isArray(value)) {
    return value.every(hasNoControlCharacters);
  }

  if (typeof value === "object" && value !== null) {
    return Object.entries(value).every(
      ([key, nestedValue]) =>
        !containsControlCharacter(key) && hasNoControlCharacters(nestedValue),
    );
  }

  return true;
}

export function validateAndDecodeBase64Ticket(
  base64Ticket: string,
): Record<string, unknown> {
  try {
    if (
      base64Ticket.length === 0 ||
      base64Ticket.length % 4 !== 0 ||
      !BASE64_PATTERN.test(base64Ticket)
    ) {
      throw new Error("Invalid Base64");
    }

    const decodedBytes = Buffer.from(base64Ticket, "base64");
    if (decodedBytes.toString("base64") !== base64Ticket) {
      throw new Error("Non-canonical Base64");
    }

    const decodedText = new TextDecoder("utf-8", { fatal: true }).decode(
      decodedBytes,
    );
    const parsed: unknown = JSON.parse(decodedText);

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed) ||
      !hasNoControlCharacters(parsed)
    ) {
      throw new Error("Invalid ticket JSON");
    }

    return parsed as Record<string, unknown>;
  } catch {
    throw new NacefError(500, 400, "Invalid E0803 base64Ticket payload");
  }
}
