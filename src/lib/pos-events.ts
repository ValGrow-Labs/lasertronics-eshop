import * as fs from "node:fs";
import * as path from "node:path";

/**
 * Remembers which POS webhook events (by their optional eventId) were already applied, so a
 * retried delivery is a no-op. The last MAX_EVENTS ids are kept; they are persisted next to
 * the orders file when ORDERS_DB_PATH is set (so they survive restarts), otherwise memory only.
 */
const MAX_EVENTS = 500;

let seen: string[] | null = null;

function eventsFilePath(): string | null {
  const orders = process.env["ORDERS_DB_PATH"];
  return orders && orders.trim() !== "" ? path.join(path.dirname(path.resolve(orders)), "pos-events.json") : null;
}

function load(): string[] {
  if (seen) return seen;
  seen = [];
  const file = eventsFilePath();
  try {
    if (file && fs.existsSync(file)) {
      const parsed: unknown = JSON.parse(fs.readFileSync(file, "utf-8"));
      if (Array.isArray(parsed)) seen = parsed.filter((x): x is string => typeof x === "string").slice(-MAX_EVENTS);
    }
  } catch (err) {
    console.warn("Could not read POS events file:", err);
  }
  return seen;
}

export function hasSeenPosEvent(eventId: string): boolean {
  return load().includes(eventId);
}

export function recordPosEvent(eventId: string): void {
  const list = load();
  if (list.includes(eventId)) return;
  list.push(eventId);
  if (list.length > MAX_EVENTS) list.splice(0, list.length - MAX_EVENTS);
  const file = eventsFilePath();
  if (!file) return;
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(list), "utf-8");
  } catch (err) {
    console.warn("Could not write POS events file:", err);
  }
}
