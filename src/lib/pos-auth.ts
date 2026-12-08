import { timingSafeEqual } from "node:crypto";

/**
 * Shared-secret check for POS-facing routes.
 * Returns null when authorised, otherwise a ready-made error Response.
 */
export function verifyPosSecret(request: Request): Response | null {
  const expected = process.env["POS_WEBHOOK_SECRET"];
  if (!expected) return jsonResponse({ error: "Webhook not configured" }, 500);

  const provided = request.headers.get("x-webhook-secret");
  if (!provided) return jsonResponse({ error: "Unauthorized" }, 401);

  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }
  return null;
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
