import QRCode from "qrcode";

export async function generateTicketZeroQRCode(imdf: string): Promise<string> {
  const payload = `NACEF|TICKET0|${imdf}|${new Date().toISOString()}`;
  const png = await QRCode.toBuffer(payload, {
    type: "png",
    errorCorrectionLevel: "M",
  });

  return png.toString("base64");
}

export async function generateSignedTicketQRCode(payload: {
  imdf: string;
  ticketIdentifier: string;
  mode: "ONLINE" | "OFFLINE";
  totalHT: number;
  totalTax: number;
}): Promise<string> {
  const png = await QRCode.toBuffer(JSON.stringify(payload), {
    type: "png",
    errorCorrectionLevel: "M",
  });

  return png.toString("base64");
}
