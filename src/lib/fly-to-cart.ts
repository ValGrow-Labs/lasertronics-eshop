/**
 * Add-to-cart motion: a copy of the product image arcs into the visible cart button,
 * then the cart button bounces. Uses the Web Animations API (transform and opacity only).
 * Reduced-motion users just get the bounce.
 */

const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

function visibleCartTarget(): HTMLElement | null {
  const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-cart-target]"));
  return (
    targets.find((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden";
    }) ?? null
  );
}

export function bumpCart() {
  document.querySelectorAll<HTMLElement>("[data-cart-target]").forEach((el) => {
    el.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.14)", offset: 0.35 },
        { transform: "scale(0.96)", offset: 0.7 },
        { transform: "scale(1)" },
      ],
      { duration: 650, easing: EASE },
    );
  });
}

export function flyToCart(source: HTMLElement | null) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const target = visibleCartTarget();
  if (!source || !target || reduce) {
    bumpCart();
    return;
  }

  const s = source.getBoundingClientRect();
  const t = target.getBoundingClientRect();
  const size = Math.min(s.width, s.height, 220);

  const ghost = document.createElement("div");
  const img = source instanceof HTMLImageElement ? source : source.querySelector("img");
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${s.left + (s.width - size) / 2}px`,
    top: `${s.top + (s.height - size) / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "1.5rem",
    background: "var(--color-surface)",
    boxShadow: "0 24px 60px -20px oklch(0.3 0.08 260 / 0.45)",
    overflow: "hidden",
    pointerEvents: "none",
    zIndex: "70",
    willChange: "transform, opacity",
  } satisfies Partial<CSSStyleDeclaration>);
  if (img?.getAttribute("src")) {
    const clone = document.createElement("img");
    clone.src = img.getAttribute("src")!;
    Object.assign(clone.style, { width: "100%", height: "100%", objectFit: "contain", mixBlendMode: "multiply" });
    ghost.appendChild(clone);
  }
  document.body.appendChild(ghost);

  const dx = t.left + t.width / 2 - (s.left + s.width / 2);
  const dy = t.top + t.height / 2 - (s.top + s.height / 2);
  const lift = Math.min(140, Math.abs(dy) * 0.35 + 60);

  const anim = ghost.animate(
    [
      { transform: "translate(0, 0) scale(1) rotate(0deg)", opacity: 1 },
      { transform: `translate(0, -18px) scale(1.04) rotate(-2deg)`, opacity: 1, offset: 0.15 },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - lift}px) scale(0.5) rotate(6deg)`, opacity: 1, offset: 0.6 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.08) rotate(12deg)`, opacity: 0.4 },
    ],
    { duration: 900, easing: "cubic-bezier(0.55, 0, 0.25, 1)", fill: "forwards" },
  );
  anim.onfinish = () => {
    ghost.remove();
    bumpCart();
  };
}
