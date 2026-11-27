import { describe, expect, it } from "vitest";
import {
  generateSignedTicketQRCode,
  generateTicketZeroQRCode,
} from "../src/qr/generator.js";

function expectPngBase64(value: string): void {
  const png = Buffer.from(value, "base64");
  expect(png.subarray(0, 4)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
}

describe("QR code generation", () => {
  it("generates a Base64 PNG for Ticket 0", async () => {
    const qrCode = await generateTicketZeroQRCode("IMDF-DEV-0001");

    expect(qrCode).toMatch(/^[A-Za-z0-9+/]+={0,2}$/);
    expectPngBase64(qrCode);
  });

  it("generates a Base64 PNG for a signed ticket payload", async () => {
    const qrCode = await generateSignedTicketQRCode({
      imdf: "IMDF-DEV-0001",
      ticketIdentifier: "ticket-123",
      mode: "ONLINE",
      totalHT: 10,
      totalTax: 2,
    });

    expect(qrCode).toMatch(/^[A-Za-z0-9+/]+={0,2}$/);
    expectPngBase64(qrCode);
  });
});
