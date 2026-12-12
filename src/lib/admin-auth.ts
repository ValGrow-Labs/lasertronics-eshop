import { createServerFn } from "@tanstack/react-start";

/**
 * Server-side admin authentication (client-safe entry point).
 *
 * The cookie/HMAC logic lives in admin-auth.server.ts and is loaded lazily inside server-side
 * code only, because @tanstack/react-start/server must never reach the browser bundle.
 * Every admin server function calls `await requireAdmin()` first.
 */

/** Call first thing in every admin-only server function. Throws when not logged in. */
export async function requireAdmin(): Promise<void> {
  const m = await import("./admin-auth.server");
  m.requireAdmin();
}

/** True when the request carries a valid, unexpired admin cookie. Never throws. */
export async function isAdminRequest(): Promise<boolean> {
  const m = await import("./admin-auth.server");
  return m.isAdminRequest();
}

/** Login: verifies the passcode on the server and starts a session cookie. */
export const adminLoginFn = createServerFn({ method: "POST" })
  .validator((data: { passcode: string }) => data)
  .handler(async ({ data }): Promise<{ ok: true }> => {
    const m = await import("./admin-auth.server");
    m.loginAdmin(data.passcode);
    return { ok: true };
  });

export const adminLogoutFn = createServerFn({ method: "POST" }).handler(async (): Promise<{ ok: true }> => {
  const m = await import("./admin-auth.server");
  m.logoutAdmin();
  return { ok: true };
});

/** Lets the UI know whether to show the login gate. */
export const adminSessionFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ authenticated: boolean }> => ({ authenticated: await isAdminRequest() }),
);
