import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

// A signed pass, given once someone clears the bot check. The AI routes refuse to run without it.
export const SESSION_COOKIE = "watmj_pass";
export const SESSION_SECONDS = 2 * 60 * 60;

const sign = (body: string, secret: string) => createHmac("sha256", secret).update(`pass:${body}`).digest("base64url");

export function createPass(secret: string, now = Date.now()): string {
  const body = `${randomUUID()}.${now + SESSION_SECONDS * 1000}`;
  return `${body}.${sign(body, secret)}`;
}

/** Returns the pass id, or null when it is forged, damaged or expired. */
export function readPass(pass: string | undefined, secret: string, now = Date.now()): string | null {
  const [id, expires, signature, extra] = (pass ?? "").split(".");
  if (!id || !expires || !signature || extra !== undefined) return null;
  const expected = Buffer.from(sign(`${id}.${expires}`, secret));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  return Number(expires) > now ? id : null;
}
