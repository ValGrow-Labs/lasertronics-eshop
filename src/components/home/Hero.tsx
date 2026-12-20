import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { RotatingWords } from "@/components/home/RotatingWords";
import { ContentLink } from "@/components/home/ContentLink";
import { ArrowChip, ctaAccent, ctaSecondary } from "@/components/Cta";
import { formatLKR, type Product } from "@/data/products";
import { fmt, type HomeContent } from "@/lib/site-content";
import { useSiteContent } from "@/lib/site-content-context";
import { productMatchesQuery } from "@/lib/product-search";

const INTERVAL_MS = 4500;
const ITEMS_PER_LINE = 4;
const MIN_FEATURED_PRICE = 100;

type HeroContent = HomeContent["hero"];
type LineView = { phrase: string; label: string; search: string; count: number; items: Product[] };

/** "a, b and c." read once by screen readers instead of the animation. */
function spokenList(words: string[]): string {
  const clean = words.map((w) => w.replace(/[.!]+$/, "").trim()).filter(Boolean);
  if (clean.length <= 1) return `${clean[0] ?? ""}.`;
  return `${clean.slice(0, -1).join(", ")} and ${clean[clean.length - 1]}.`;
}

/** Stable pseudo-random order, the same on server and client, so the list varies but never flickers. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function buildLines(lines: HeroContent["lines"], products: Product[]): LineView[] {
  return lines.map((line) => {
    const matches = line.search.trim()
      ? products.filter((p) => productMatchesQuery(p, line.search))
      : [];
    const seen = new Set<string>();
    const items = [...matches]
      .filter((p) => p.price > 0)
      .sort((a, b) => hash(a.slug) - hash(b.slug))
      // Lead with substantial items rather than LKR 2 parts, when there are enough of them.
      .sort((a, b) => Number(b.price >= MIN_FEATURED_PRICE) - Number(a.price >= MIN_FEATURED_PRICE))
      .filter((p) => {
        const key = p.name.trim().toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, ITEMS_PER_LINE);
    return {
      phrase: line.phrase,
      label: line.phrase.replace(/[.!]+$/, "").trim(),
      search: line.search,
      count: matches.length,
      items,
    };
  });
}

/** Pauses rotation while the tab is hidden or the visitor prefers reduced motion. */
function useCanAnimate(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setOk(!mq.matches && !document.hidden);
    sync();
    mq.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      mq.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return ok;
}

export function Hero({ content, products }: { content: HeroContent; products: Product[] }) {
  const { contact } = useSiteContent();
  const lines = useMemo(() => buildLines(content.lines, products), [content.lines, products]);
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [chosen, setChosen] = useState(false); // the visitor picked a line: stop rotating
  const canAnimate = useCanAnimate();
  const rotating = lines.length > 1 && canAnimate && !hovered && !chosen;

  useEffect(() => {
    if (!rotating) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % lines.length), INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [rotating, index, lines.length]);

  const active = lines[index % Math.max(lines.length, 1)];
  const waNumber = contact.whatsapp.number.replace(/\D/g, "");
  const waHref = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(fmt(content.showcase.whatsappMessage, { line: active?.label ?? "" }))}`
    : "/contact";

  return (
    <section className="px-4 pt-8 sm:px-6 sm:pt-12">
      <div
        className="mx-auto grid max-w-[105rem] items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14 xl:gap-20"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Copy */}
        <div className="px-1 lg:py-8">
          <h1 className="text-[clamp(2.75rem,6vw,5.75rem)] font-semibold leading-[0.98] tracking-[-0.05em] text-foreground">
            <span className="sr-only">{`${content.titleLine1} ${spokenList(lines.map((l) => l.phrase))}`}</span>
            <span aria-hidden className="animate-word" style={{ animationDelay: "120ms" }}>
              {content.titleLine1}
            </span>
            <span
              className="animate-word block pb-[0.08em] text-primary"
              style={{ animationDelay: "240ms" }}
            >
              <RotatingWords words={lines.map((l) => l.phrase)} index={index} />
            </span>
          </h1>

          <p
            className="animate-rise mt-6 max-w-[42ch] text-lg leading-relaxed text-muted-foreground sm:text-xl"
            style={{ animationDelay: "360ms" }}
          >
            {content.subtitle}
          </p>

          <div
            className="animate-rise mt-9 flex flex-col gap-3 sm:flex-row"
            style={{ animationDelay: "480ms" }}
          >
            <ContentLink
              href={content.primaryCta.href}
              className={`${ctaAccent} justify-between sm:justify-start`}
            >
              {content.primaryCta.label}
              <ArrowChip />
            </ContentLink>
            <ContentLink
              href={content.secondaryCta.href}
              className={`${ctaSecondary} justify-center`}
            >
              {content.secondaryCta.label}
            </ContentLink>
          </div>
        </div>

        {/* Product showcase, in step with the headline */}
        {active && (
          <div className="animate-rise" style={{ animationDelay: "200ms" }}>
            <div className="rounded-[2.5rem] bg-foreground/[0.035] p-2 ring-1 ring-foreground/[0.05] sm:p-2.5">
              <div className="rounded-[calc(2.5rem-0.5rem)] bg-surface p-6 shadow-soft sm:rounded-[calc(2.5rem-0.625rem)] sm:p-8">
                {/* Line picker */}
                <div
                  className="flex flex-wrap gap-2"
                  role="tablist"
                  aria-label={content.showcase.pickerLabel}
                >
                  {lines.map((l, i) => {
                    const selected = i === index % lines.length;
                    return (
                      <button
                        key={`${i}-${l.label}`}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        aria-controls="hero-showcase-panel"
                        onClick={() => {
                          setIndex(i);
                          setChosen(true);
                        }}
                        className={`relative shrink-0 overflow-hidden rounded-full px-4 py-2 text-[13px] font-medium transition-colors duration-500 ${
                          selected
                            ? "bg-foreground text-background"
                            : "bg-foreground/[0.05] text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {l.label}
                        {selected && rotating && (
                          <span
                            key={index}
                            aria-hidden
                            className="absolute inset-x-3 bottom-1 h-px origin-left bg-background/60"
                            style={{ animation: `slide-progress ${INTERVAL_MS}ms linear both` }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div
                  id="hero-showcase-panel"
                  role="tabpanel"
                  aria-live="off"
                  key={index}
                  className="animate-rise"
                >
                  <div className="mt-7 flex items-end justify-between gap-4">
                    <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                      {active.label}
                    </h2>
                    {active.count > 0 && (
                      <span className="shrink-0 pb-1 text-[13px] text-muted-foreground">
                        {fmt(content.showcase.countLabel, {
                          count: active.count.toLocaleString("en-LK"),
                        })}
                      </span>
                    )}
                  </div>

                  <div className="mt-5 flex min-h-[15.25rem] flex-col gap-4">
                    {active.items.length > 0 && (
                      <ul className="divide-y divide-foreground/[0.06] border-y border-foreground/[0.06]">
                        {active.items.map((p) => (
                          <li key={p.slug}>
                            <Link
                              to="/product/$slug"
                              params={{ slug: p.slug }}
                              className="group flex min-h-[3.75rem] items-center justify-between gap-4 py-3 text-[15px]"
                            >
                              <span className="min-w-0 truncate font-medium text-foreground transition-colors duration-300 group-hover:text-primary">
                                {p.name}
                              </span>
                              <span className="shrink-0 tabular text-muted-foreground">
                                {formatLKR(p.price)}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                    {active.items.length < ITEMS_PER_LINE && (
                      <div className="flex flex-1 flex-col justify-center rounded-2xl bg-foreground/[0.03] p-6">
                        <p className="max-w-[40ch] text-[15px] leading-relaxed text-muted-foreground">
                          {fmt(content.showcase.emptyText, { line: active.label })}
                        </p>
                        <a
                          href={waHref}
                          target={waNumber ? "_blank" : undefined}
                          rel="noreferrer"
                          className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-[14px] font-medium text-[#0b2e13] transition-colors duration-300 hover:bg-[#20bd5a]"
                        >
                          <MessageCircle className="size-4" strokeWidth={1.75} aria-hidden />
                          {content.showcase.whatsappLabel}
                        </a>
                      </div>
                    )}
                  </div>

                  {active.count > 0 && (
                    <Link
                      to="/shop"
                      search={{ q: active.search }}
                      className="group mt-6 inline-flex items-center gap-2 text-[15px] font-medium text-primary"
                    >
                      {fmt(content.showcase.seeAllLabel, { line: active.label })}
                      <ArrowUpRight
                        className="size-4 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        strokeWidth={1.75}
                        aria-hidden
                      />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
