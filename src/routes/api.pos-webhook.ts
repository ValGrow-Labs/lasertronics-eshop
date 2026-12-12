import { createFileRoute } from "@tanstack/react-router";
import { loadCatalogStore, updateOrderStatus } from "@/lib/catalog-store";
import type { OrderStatus } from "@/lib/catalog-types";
import { jsonResponse as json, verifyPosSecret } from "@/lib/pos-auth";
import { hasSeenPosEvent, recordPosEvent } from "@/lib/pos-events";

const VALID_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "dispatched",
  "delivered",
  "cancelled",
];

/**
 * POST /api/pos-webhook — POS pushes order status changes.
 * Body: { event, orderId, status?, eventId?, occurredAt? }
 *  - eventId (optional, <=100 chars): a repeated id is acknowledged without changing anything.
 *  - occurredAt (optional ISO date): ignored if older than the order's last update, so a late
 *    retry can never overwrite a newer status.
 */
export const Route = createFileRoute("/api/pos-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const denied = verifyPosSecret(request);
        if (denied) return denied;

        let payload: { event?: string; orderId?: string; status?: string; eventId?: unknown; occurredAt?: unknown };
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

        let eventId: string | undefined;
        if (payload.eventId !== undefined) {
          if (typeof payload.eventId !== "string" || !payload.eventId || payload.eventId.length > 100) {
            return json({ error: "eventId must be a non-empty string of at most 100 characters" }, 400);
          }
          eventId = payload.eventId;
        }

        let occurredMs: number | undefined;
        if (payload.occurredAt !== undefined) {
          occurredMs = typeof payload.occurredAt === "string" ? Date.parse(payload.occurredAt) : Number.NaN;
          if (Number.isNaN(occurredMs)) return json({ error: "occurredAt must be an ISO date" }, 400);
        }

        const current = (loadCatalogStore().orders ?? []).find((o) => o.id === orderId);
        if (!current) return json({ error: "Order not found" }, 404);

        if (eventId && hasSeenPosEvent(eventId)) {
          return json({ ok: true, duplicate: true, orderId: current.id, status: current.status });
        }
        if (occurredMs !== undefined && occurredMs < Date.parse(current.updatedAt)) {
          return json({ ok: true, ignored: "stale", orderId: current.id, status: current.status });
        }

        const order = updateOrderStatus(orderId, status);
        if (eventId) recordPosEvent(eventId);
        return json({ ok: true, orderId: order.id, status: order.status });
      },
    },
  },
});
