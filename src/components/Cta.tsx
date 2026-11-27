import { ArrowUpRight } from "lucide-react";

/**
 * Shared call-to-action styling. Pill buttons with the arrow nested in its own
 * circle ("button in button"). Use with <Link> or <a> via className.
 */
export const ctaPrimary =
  "group inline-flex h-12 items-center gap-3 rounded-full bg-foreground pl-6 pr-2 text-[15px] font-medium text-background transition-[transform,background-color] duration-500 ease-[var(--ease-out-expo)] hover:bg-foreground/90 active:scale-[0.98]";

export const ctaAccent =
  "group inline-flex h-12 items-center gap-3 rounded-full bg-primary pl-6 pr-2 text-[15px] font-medium text-primary-foreground transition-[transform,background-color] duration-500 ease-[var(--ease-out-expo)] hover:bg-primary-dark active:scale-[0.98]";

export const ctaSecondary =
  "group inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-medium text-foreground ring-1 ring-foreground/10 transition-[transform,background-color] duration-500 ease-[var(--ease-out-expo)] hover:bg-foreground/[0.04] active:scale-[0.98]";

export const ctaOnDark =
  "group inline-flex h-12 items-center gap-3 rounded-full bg-white pl-6 pr-2 text-[15px] font-medium text-ink transition-[transform,background-color] duration-500 ease-[var(--ease-out-expo)] hover:bg-white/90 active:scale-[0.98]";

export function ArrowChip({ tone = "light" }: { tone?: "light" | "dark" }) {
  return (
    <span
      className={`grid size-8 place-items-center rounded-full transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-px group-hover:translate-x-0.5 group-hover:scale-105 ${
        tone === "light" ? "bg-white/15" : "bg-foreground/[0.06]"
      }`}
      aria-hidden
    >
      <ArrowUpRight className="size-4" strokeWidth={1.75} />
    </span>
  );
}
