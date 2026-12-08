import { createFileRoute } from "@tanstack/react-router";
import { loadCatalogStore } from "@/lib/catalog-store";
import type { OrderStatus } from "@/lib/catalog-types";
import { jsonResponse as json, verifyPosSecret } from "@/lib/pos-auth";

const VALID_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "dispatched",
  "delivered",
  "cancelled",
];

/**
 * GET /api/pos-orders — lets the POS pull e-shop orders.
 * Query: status (comma list, default "pending,confirmed"), since (ISO date,
 * matches updatedAt >=), limit (default 100, max 500).
 */
export const Route = createFileRoute("/api/pos-orders")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const denied = verifyPosSecret(request);
        if (denied) return denied;

        const url = new URL(request.url);

        const statusParam = url.searchParams.get("status") ?? "pending,confirmed";
        const statuses = statusParam
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        if (statuses.length === 0 || !statuses.every((s) => VALID_STATUSES.includes(s as OrderStatus))) {
          return json({ error: `status must be a comma list of ${VALID_STATUSES.join(", ")}` }, 400);
        }

        let sinceMs = 0;
        const since = url.searchParams.get("since");
        if (since) {
          sinceMs = Date.parse(since);
          if (Number.isNaN(sinceMs)) return json({ error: "since must be an ISO date" }, 400);
        }

        const limitRaw = Number(url.searchParams.get("limit") ?? 100);
        const limit = Number.isFinite(limitRaw) ? Math.min(500, Math.max(1, Math.floor(limitRaw))) : 100;

        const orders = (loadCatalogStore().orders ?? [])
          .filter((o) => statuses.includes(o.status) && Date.parse(o.updatedAt) >= sinceMs)
          .sort((a, b) => Date.parse(a.updatedAt) - Date.parse(b.updatedAt))
          .slice(0, limit);

        return json({ count: orders.length, orders });
      },
    },
  },
});
