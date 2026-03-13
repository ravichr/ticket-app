import { createHmac, timingSafeEqual } from "crypto";

const ALG = "sha256";
const SEP = "|";

/**
 * Sign a ticket payload so it cannot be forged. Only the server has TICKET_SECRET.
 * Payload format: ticketId|eventId|createdAt
 */
export function signTicketPayload(payload: string): string {
  const secret = process.env.TICKET_SECRET;
  if (!secret) throw new Error("TICKET_SECRET is not set");
  const hmac = createHmac(ALG, secret);
  hmac.update(payload);
  return payload + SEP + hmac.digest("hex");
}

/**
 * Verify and parse a signed ticket string. Returns null if invalid or tampered.
 */
export function verifyTicketPayload(signed: string): {
  ticketId: string;
  eventId: string;
  createdAt: string;
} | null {
  const secret = process.env.TICKET_SECRET;
  if (!secret) return null;
  const lastSep = signed.lastIndexOf(SEP);
  if (lastSep === -1) return null;
  const payload = signed.slice(0, lastSep);
  const expectedMac = signed.slice(lastSep + 1);
  const hmac = createHmac(ALG, secret);
  hmac.update(payload);
  const actualMac = hmac.digest("hex");
  if (expectedMac.length !== actualMac.length || !timingSafeEqual(Buffer.from(expectedMac, "hex"), Buffer.from(actualMac, "hex"))) {
    return null;
  }
  const parts = payload.split(SEP);
  if (parts.length !== 3) return null;
  return { ticketId: parts[0], eventId: parts[1], createdAt: parts[2] };
}

export function buildTicketToken(ticketId: string, eventId: string, createdAt: string): string {
  return signTicketPayload([ticketId, eventId, createdAt].join(SEP));
}
