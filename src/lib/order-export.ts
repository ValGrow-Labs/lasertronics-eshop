import type { OrderRecord } from "./catalog-types";

/** Spreadsheets run cells starting with = + - @ as formulas: neutralise them. */
function csvCell(value: unknown): string {
  let s = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

const HEADERS = [
  "Order ID",
  "Date",
  "Status",
  "Payment",
  "Customer",
  "Phone",
  "Email",
  "Address",
  "City",
  "Postal",
  "POS SKU",
  "Item",
  "Qty",
  "Unit price",
  "Line total",
  "Shipping",
  "Order total",
];

/** One CSV row per order item, so staff can key each line into the POS. */
export function ordersToCsv(orders: OrderRecord[]): string {
  const rows: string[] = [HEADERS.map(csvCell).join(",")];
  for (const o of orders) {
    const base = [
      o.id,
      new Date(o.createdAt).toISOString().slice(0, 16).replace("T", " "),
      o.status,
      o.paymentMethod,
      o.customer.name,
      o.customer.phone,
      o.customer.email,
      o.customer.address,
      o.customer.city,
      o.customer.postal,
    ];
    const items = o.items.length > 0 ? o.items : [null];
    items.forEach((it, i) => {
      rows.push(
        [
          ...base,
          it?.sku ?? "",
          it?.name ?? "",
          it?.quantity ?? "",
          it?.price ?? "",
          it ? it.price * it.quantity : "",
          i === 0 ? o.shipping : "",
          i === 0 ? o.total : "",
        ]
          .map(csvCell)
          .join(","),
      );
    });
  }
  return rows.join("\r\n");
}

export function downloadOrdersCsv(orders: OrderRecord[]): void {
  // BOM so Excel opens UTF-8 correctly.
  const blob = new Blob(["\ufeff", ordersToCsv(orders)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `lasertronics-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function esc(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

const lkr = (n: number) => `LKR ${Number(n).toLocaleString("en-LK")}`;

/** Opens a clean, printable slip for one order (everything is HTML-escaped). */
export function printOrderSlip(o: OrderRecord): void {
  const w = window.open("", "_blank", "width=720,height=900");
  if (!w) {
    window.alert("Allow pop-ups for this site to print the order slip.");
    return;
  }
  const rows = o.items
    .map(
      (it) =>
        `<tr><td class="sku">${esc(it.sku)}</td><td>${esc(it.name)}</td><td class="n">${esc(it.quantity)}</td><td class="n">${esc(lkr(it.price))}</td><td class="n">${esc(lkr(it.price * it.quantity))}</td></tr>`,
    )
    .join("");
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Order ${esc(o.id)}</title>
<style>
  body{font:14px/1.45 system-ui,Segoe UI,Arial,sans-serif;color:#111;margin:24px}
  h1{font-size:20px;margin:0 0 4px} .meta{color:#555;margin-bottom:16px}
  .box{border:1px solid #ccc;border-radius:8px;padding:12px;margin-bottom:14px}
  table{width:100%;border-collapse:collapse} th,td{border-bottom:1px solid #ddd;padding:6px 4px;text-align:left;vertical-align:top}
  .n{text-align:right;white-space:nowrap} .sku{font-family:ui-monospace,Consolas,monospace;font-weight:700}
  .tot td{border:0;font-weight:700} @media print{body{margin:8mm}}
</style></head><body>
<h1>Lasertronics &middot; Web order ${esc(o.id)}</h1>
<div class="meta">${esc(new Date(o.createdAt).toLocaleString("en-GB"))} &middot; Status: ${esc(o.status)} &middot; Payment: ${esc(o.paymentMethod)}</div>
<div class="box"><strong>${esc(o.customer.name)}</strong><br>Phone: ${esc(o.customer.phone)}<br>Email: ${esc(o.customer.email)}<br>${esc(o.customer.address)}, ${esc(o.customer.city)} ${esc(o.customer.postal)}</div>
<table><thead><tr><th>POS SKU</th><th>Item</th><th class="n">Qty</th><th class="n">Price</th><th class="n">Total</th></tr></thead><tbody>${rows}</tbody>
<tfoot><tr class="tot"><td colspan="4" class="n">Shipping</td><td class="n">${esc(lkr(o.shipping))}</td></tr>
<tr class="tot"><td colspan="4" class="n">Order total</td><td class="n">${esc(lkr(o.total))}</td></tr></tfoot></table>
</body></html>`);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 250);
}
