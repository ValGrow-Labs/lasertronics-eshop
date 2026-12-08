import { createFileRoute } from "@tanstack/react-router";
import { loadCatalogStore, updateOrderStatus } from "@/lib/catalog-store";
import type { OrderStatus } from "@/lib/catalog-types";
import { jsonResponse as json, verifyPosSecret } from "@/lib/pos-auth";

const VALID_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "dispatched",
  "delivered",
  "cancelled",
];

export const Route = createFileRoute("/api/pos-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const denied = verifyPosSecret(request);
        if (denied) return denied;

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
