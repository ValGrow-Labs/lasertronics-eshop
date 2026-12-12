import { createServerFn } from "@tanstack/react-start";
import * as fs from "node:fs";
import * as path from "node:path";
import { timingSafeEqual } from "node:crypto";
import { defaultSiteContent, mergeSiteContent, sanitizeSiteContentForSave, type SiteContent } from "./site-content";

/**
 * Where the saved website content lives.
 * SITE_CONTENT_PATH wins; otherwise it sits next to ORDERS_DB_PATH (same persistent volume);
 * otherwise src/data/site-content.json.
 */
function getContentFilePath(): string {
  const explicit = process.env["SITE_CONTENT_PATH"];
  if (explicit && explicit.trim() !== "") return path.resolve(explicit);
  const orders = process.env["ORDERS_DB_PATH"];
  if (orders && orders.trim() !== "") return path.join(path.dirname(path.resolve(orders)), "site-content.json");
  return path.resolve(process.cwd(), "src/data/site-content.json");
}

function readSaved(): unknown {
  try {
    const p = getContentFilePath();
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, "utf-8"));
  } catch (err) {
    console.warn("Could not read site content file:", err);
  }
  return null;
}

function checkPasscode(passcode: unknown): void {
  const expected = process.env["ADMIN_PASSCODE"];
  if (!expected) throw new Error("ADMIN_PASSCODE is not configured on the server.");
  const a = Buffer.from(typeof passcode === "string" ? passcode : "");
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new Error("Incorrect admin passcode.");
}

/** Public: current website content (saved edits merged over defaults). */
export const getSiteContentFn = createServerFn({ method: "GET" }).handler(async (): Promise<SiteContent> => {
  return mergeSiteContent(readSaved());
});

/** Admin: save edited content. Requires the server-side ADMIN_PASSCODE. */
export const saveSiteContentFn = createServerFn({ method: "POST" })
  .validator((data: { passcode: string; content: unknown }) => data)
  .handler(async ({ data }): Promise<SiteContent> => {
    checkPasscode(data.passcode);
    const clean = sanitizeSiteContentForSave(data.content);
    const json = JSON.stringify(clean, null, 2);
    if (json.length > 200_000) throw new Error("Content is too large.");
    const p = getContentFilePath();
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, json, "utf-8");
    return mergeSiteContent(clean);
  });

/** Admin: discard all edits and go back to the original design. */
export const resetSiteContentFn = createServerFn({ method: "POST" })
  .validator((data: { passcode: string }) => data)
  .handler(async ({ data }): Promise<SiteContent> => {
    checkPasscode(data.passcode);
    const p = getContentFilePath();
    if (fs.existsSync(p)) fs.unlinkSync(p);
    return defaultSiteContent;
  });
