import { createFileRoute } from "@tanstack/react-router";
import { getUploadsDir } from "@/lib/catalog-store";

const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

const notFound = () => new Response("Not found", { status: 404 });

/**
 * GET /uploads/<file> serves admin-uploaded images from UPLOADS_DIR, so they can live on a
 * persistent volume (files added after the build are not part of the static bundle).
 */
export const Route = createFileRoute("/uploads/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { readFile } = await import("node:fs/promises");
        const nodePath = await import("node:path");

        const raw = (params as { _splat?: string })._splat ?? "";
        let decoded: string;
        try {
          decoded = decodeURIComponent(raw);
        } catch {
          return notFound();
        }
        // Flat folder only: no sub-paths, no traversal.
        const name = nodePath.basename(decoded);
        if (!name || name !== decoded || name.startsWith(".")) return notFound();

        const type = TYPES[nodePath.extname(name).toLowerCase()];
        if (!type) return notFound();

        let data: Buffer;
        try {
          data = await readFile(nodePath.join(getUploadsDir(), name));
        } catch {
          return notFound();
        }

        const headers: Record<string, string> = {
          "Content-Type": type,
          "Cache-Control": "public, max-age=31536000, immutable",
          "X-Content-Type-Options": "nosniff",
        };
        // An uploaded SVG must not be able to run scripts when opened directly.
        if (type === "image/svg+xml") headers["Content-Security-Policy"] = "sandbox; default-src 'none'; style-src 'unsafe-inline'";
        return new Response(new Uint8Array(data), { status: 200, headers });
      },
    },
  },
});
