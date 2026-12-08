import { createFileRoute } from "@tanstack/react-router";
import { timingSafeEqual } from "node:crypto";
import { loadCatalogStore, updateOrderStatus } from "@/lib/catalog-store";
import type { OrderStatus } from "@/lib/catalog-types";

const VALID_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "dispatched",
  "delivered",
  "cancelled",
];

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function secretMatches(provided: string | null, expected: string): boolean {
  if (!provided) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const Route = createFileRoute("/api/pos-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const expected = process.env["POS_WEBHOOK_SECRET"];
        if (!expected) return json({ error: "Webhook not configured" }, 500);
        if (!secretMatches(request.headers.get("x-webhook-secret"), expected)) {
          return json({ error: "Unauthorized" }, 401);
        }

        let payload: { event?: string; orderId?: string; status?: string };
        try {
          payload = await request.json();
        } catch {
          return json({ error: "Invalid JSON" }, 400);
        }

        const { event, orderId } = payload;
        if (typeof orderId !== "string" || !orderId) {
          return json({ error: "orderId is required" }, 400);
        }

        let status: OrderStatus;
        if (event === "order.cancelled") {
          status = "cancelled";
        } else if (event === "order.status_updated") {
          if (!VALID_STATUSES.includes(payload.status as OrderStatus)) {
            return json({ error: `status must be one of ${VALID_STATUSES.join(", ")}` }, 400);
          }
          status = payload.status as OrderStatus;
        } else {
          return json({ error: "Unsupported event" }, 400);
        }

        const exists = (loadCatalogStore().orders ?? []).some((o) => o.id === orderId);
        if (!exists) return json({ error: "Order not found" }, 404);

        const order = updateOrderStatus(orderId, status);
        return json({ ok: true, orderId: order.id, status: order.status });
      },
    },
  },
});
