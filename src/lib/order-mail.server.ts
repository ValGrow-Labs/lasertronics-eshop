import nodemailer from "nodemailer";
import type { OrderRecord } from "./catalog-types";

/**
 * Emails the shop owner when a new order is placed. Server-only (loaded lazily from
 * createOrderFn). Does nothing unless SMTP_HOST and ORDER_ALERT_TO are set, and never throws:
 * a mail problem must not affect checkout.
 *
 * Env: SMTP_HOST, SMTP_PORT (587), SMTP_SECURE ("true" for port 465), SMTP_USER, SMTP_PASS,
 *      SMTP_FROM (defaults to SMTP_USER), ORDER_ALERT_TO (comma separated recipients).
 */
const esc = (v: unknown): string =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

const oneLine = (v: unknown): string => String(v ?? "").replace(/[\r\n]+/g, " ").trim();

const lkr = (n: number): string => `LKR ${Number(n || 0).toLocaleString("en-LK")}`;

const PAYMENT: Record<OrderRecord["paymentMethod"], string> = {
  cod: "Cash on delivery",
  bank: "Bank transfer",
  card: "Card",
};

export function buildOrderEmail(order: OrderRecord): { subject: string; text: string; html: string } {
  const c = order.customer;
  const subject = `New order ${oneLine(order.id)} - ${lkr(order.total)}`;

  const lines = order.items.map((i) => `- ${oneLine(i.name)} (SKU ${oneLine(i.sku)}) x ${i.quantity} @ ${lkr(i.price)}`);
  const text = [
    `New order ${oneLine(order.id)}`,
    "",
    `Customer: ${oneLine(c.name)}`,
    `Phone: ${oneLine(c.phone)}`,
    `Email: ${oneLine(c.email)}`,
    `Deliver to: ${oneLine(c.address)}, ${oneLine(c.city)} ${oneLine(c.postal)}`,
    `Payment: ${PAYMENT[order.paymentMethod] ?? order.paymentMethod}`,
    "",
    "Items:",
    ...lines,
    "",
    `Subtotal: ${lkr(order.subtotal)}`,
    `Delivery: ${lkr(order.shipping)}`,
    `Total: ${lkr(order.total)}`,
  ].join("\n");

  const rows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:4px 8px">${esc(i.name)}</td><td style="padding:4px 8px">${esc(i.sku)}</td><td style="padding:4px 8px;text-align:right">${esc(i.quantity)}</td><td style="padding:4px 8px;text-align:right">${esc(lkr(i.price))}</td></tr>`,
    )
    .join("");
  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;color:#111">
<h2 style="margin:0 0 8px">New order ${esc(order.id)}</h2>
<p style="margin:0 0 12px"><b>${esc(c.name)}</b><br>${esc(c.phone)} &middot; ${esc(c.email)}<br>${esc(c.address)}, ${esc(c.city)} ${esc(c.postal)}<br>Payment: ${esc(PAYMENT[order.paymentMethod] ?? order.paymentMethod)}</p>
<table style="border-collapse:collapse;border:1px solid #ddd"><thead><tr style="background:#f3f3f3"><th style="padding:4px 8px;text-align:left">Item</th><th style="padding:4px 8px;text-align:left">SKU</th><th style="padding:4px 8px">Qty</th><th style="padding:4px 8px">Price</th></tr></thead><tbody>${rows}</tbody></table>
<p style="margin:12px 0 0">Subtotal: ${esc(lkr(order.subtotal))}<br>Delivery: ${esc(lkr(order.shipping))}<br><b>Total: ${esc(lkr(order.total))}</b></p>
</div>`;

  return { subject, text, html };
}

export async function notifyNewOrder(order: OrderRecord): Promise<void> {
  const host = process.env["SMTP_HOST"];
  const to = (process.env["ORDER_ALERT_TO"] ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!host || to.length === 0) return;

  try {
    const port = Number(process.env["SMTP_PORT"] ?? 587) || 587;
    const user = process.env["SMTP_USER"];
    const pass = process.env["SMTP_PASS"];
    const transport = nodemailer.createTransport({
      host,
      port,
      secure: process.env["SMTP_SECURE"] === "true" || port === 465,
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 10000,
      ...(user && pass ? { auth: { user, pass } } : {}),
    });

    const { subject, text, html } = buildOrderEmail(order);
    const replyTo = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(order.customer.email) ? order.customer.email : undefined;
    await transport.sendMail({
      from: process.env["SMTP_FROM"] || user || to[0] || "",
      to,
      subject,
      text,
      html,
      ...(replyTo ? { replyTo } : {}),
    });
  } catch (err) {
    console.warn("Order alert email failed:", err instanceof Error ? err.message : err);
  }
}
