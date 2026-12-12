import * as startServer from "@tanstack/react-start/server";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Server-only half of admin authentication (cookie + HMAC handling). Never import this statically
 * from code the browser bundle can reach; admin-auth.ts loads it with dynamic imports inside server functions.
 *
 * Server-side admin authentication.
 *
 * Login checks the passcode against the ADMIN_PASSCODE env var and sets an httpOnly
 * cookie holding "<expiry>.<HMAC(ADMIN_PASSCODE, expiry)>". Every admin server function
 * calls requireAdmin() first, so the browser-only gate in admin.tsx can no longer be bypassed.
 * Changing ADMIN_PASSCODE invalidates all existing sessions.
 */

// The installed start-server-core ships no type declarations, so type the few helpers we use.
const { deleteCookie, getCookie, getRequestProtocol, setCookie } = startServer as unknown as {
  getCookie: (name: string) => string | undefined;
  setCookie: (
    name: string,
    value: string,
    options: { httpOnly: boolean; sameSite: "lax"; secure: boolean; path: string; maxAge: number },
  ) => void;
  deleteCookie: (name: string, options: { path: string }) => void;
  getRequestProtocol: (options: { xForwardedProto: boolean }) => string;
};

const COOKIE_NAME = "lt_admin";
const SESSION_SECONDS = 12 * 60 * 60;

function getSecret(): string {
  const secret = process.env["ADMIN_PASSCODE"];
  if (!secret) throw new Error("ADMIN_PASSCODE is not configured on the server.");
  return secret;
}

function sign(expiry: string, secret: string): string {
  return createHmac("sha256", secret).update(`admin:v1:${expiry}`).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** True when the request carries a valid, unexpired admin cookie. Never throws. */
export function isAdminRequest(): boolean {
  try {
    const secret = process.env["ADMIN_PASSCODE"];
    if (!secret) return false;
    const raw = getCookie(COOKIE_NAME);
    if (!raw) return false;
    const [expiry, mac] = raw.split(".");
    if (!expiry || !mac || !/^\d+$/.test(expiry)) return false;
    if (Number(expiry) < Math.floor(Date.now() / 1000)) return false;
    return safeEqual(mac, sign(expiry, secret));
  } catch {
    return false;
  }
}

/** Call first thing in every admin-only server function. */
export function requireAdmin(): void {
  if (!isAdminRequest()) throw new Error("Unauthorized: please log in to the admin panel.");
}

export const SESSION_COOKIE_SECONDS = SESSION_SECONDS;

/** Verifies the passcode and starts the session cookie. Throws when wrong. */
export function loginAdmin(passcode: unknown): void {
  const secret = getSecret();
  const given = typeof passcode === "string" ? passcode.trim() : "";
  if (!safeEqual(given, secret)) throw new Error("Incorrect passcode. Access denied.");
  const expiry = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  setCookie(COOKIE_NAME, `${expiry}.${sign(expiry, secret)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: getRequestProtocol({ xForwardedProto: true }) === "https",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export function logoutAdmin(): void {
  deleteCookie(COOKIE_NAME, { path: "/" });
}
