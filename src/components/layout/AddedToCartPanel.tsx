import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Package } from "lucide-react";
import { formatLKR } from "@/data/products";
import { useCart } from "@/lib/cart";
import { onAdded, type AddedItem } from "@/lib/cart-added";

const AUTO_CLOSE_MS = 5000;

/**
 * Drops down from the cart button after an item is added, the way a store's bag menu does:
 * what was added, the cart subtotal, and the two next steps. Closes on its own unless hovered.
 */
export function AddedToCartPanel() {
  const { count, subtotal } = useCart();
  const [item, setItem] = useState<AddedItem | null>(null);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(
    () =>
      onAdded((added) => {
        setItem(added);
        // Let the flying product land on the cart button first, then drop the panel.
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.setTimeout(() => setOpen(true), reduce ? 0 : 750);
      }),
    [],
  );

  useEffect(() => {
    if (!open || hovered) return;
    const t = window.setTimeout(() => setOpen(false), AUTO_CLOSE_MS);
    return () => window.clearTimeout(t);
  }, [open, hovered, item]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  if (!item) return null;

  return (
    <div
      ref={panelRef}
      role="status"
      aria-live="polite"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`absolute right-0 top-full z-50 mt-3 w-[min(calc(100vw-1.5rem),23rem)] origin-top-right rounded-[1.75rem] bg-popover p-2 shadow-lift ring-1 ring-foreground/[0.06] transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)] ${
        open ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none -translate-y-2 scale-95 opacity-0"
      }`}
    >
      <p className="px-4 pb-2 pt-3 text-[13px] text-muted-foreground">Added to your cart</p>

      <div className="flex items-center gap-4 rounded-[1.25rem] bg-foreground/[0.03] p-2 pr-4">
        <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-[1rem] bg-muted">
          {item.image ? (
            <img src={item.image} alt="" className="size-full object-contain mix-blend-multiply" />
          ) : (
            <Package className="size-6 text-muted-foreground" strokeWidth={1.25} />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 text-[14px] font-medium leading-snug text-foreground">{item.name}</span>
          <span className="mt-1 block text-[13px] tabular text-muted-foreground">
            {item.qty > 1 ? `${item.qty} × ` : ""}
            {formatLKR(item.price)}
          </span>
        </span>
      </div>

      <div className="flex items-baseline justify-between px-4 pb-3 pt-4 text-[14px]">
        <span className="text-muted-foreground">
          Cart subtotal, {count} {count === 1 ? "item" : "items"}
        </span>
        <span className="font-semibold tabular text-foreground">{formatLKR(subtotal)}</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Link
          to="/cart"
          onClick={() => setOpen(false)}
          className="inline-flex h-11 items-center justify-center rounded-full text-[14px] font-medium text-foreground ring-1 ring-foreground/10 transition-colors hover:bg-foreground/[0.04]"
        >
          View cart
        </Link>
        <Link
          to="/checkout"
          onClick={() => setOpen(false)}
          className="inline-flex h-11 items-center justify-center rounded-full bg-primary text-[14px] font-medium text-primary-foreground transition-colors hover:bg-primary-dark"
        >
          Checkout
        </Link>
      </div>
    </div>
  );
}
