import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { HomeContent } from "@/lib/site-content";

const INTERVAL_MS = 5500;

export function HeroSlideshow({ slides }: { slides: HomeContent["hero"]["slides"] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    setReduceMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  const next = useCallback(() => setIndex((i) => (i + 1) % Math.max(1, slides.length)), [slides.length]);

  useEffect(() => {
    if (paused || reduceMotion) return;
    const t = window.setTimeout(next, INTERVAL_MS);
    return () => window.clearTimeout(t);
  }, [index, paused, reduceMotion, next]);

  const active = slides[index] ?? slides[0];
  if (!active) return null;

  return (
    <div
      className="relative isolate aspect-[4/3] overflow-hidden rounded-[calc(2.5rem-0.5rem)] bg-ink shadow-[inset_0_1px_1px_rgba(255,255,255,0.12)] sm:rounded-[calc(2.5rem-0.625rem)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured departments"
    >
      {slides.map((s, i) => (
        <img
          key={`${s.slug}-${i}`}
          src={s.image}
          alt={i === index ? s.alt : ""}
          aria-hidden={i !== index}
          fetchPriority={i === 0 ? "high" : "low"}
          className={`absolute inset-0 -z-10 size-full object-cover object-center transition-[opacity,transform] duration-[1400ms] ease-[var(--ease-out-expo)] ${
            i === index ? "scale-100 opacity-100" : "scale-[1.08] opacity-0"
          }`}
          style={
            i === index && !reduceMotion
              ? { animation: `ken-burns ${INTERVAL_MS + 1500}ms linear both` }
              : undefined
          }
        />
      ))}

      <span className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-black/25 to-transparent" aria-hidden />

      {/* Caption and progress */}
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-4 sm:gap-4 sm:p-7">
        <Link
          key={active.slug}
          to="/category/$slug"
          params={{ slug: active.slug }}
          className="group animate-rise inline-flex min-w-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-black/35 py-1.5 pl-4 pr-1.5 text-[13px] font-medium text-white ring-1 ring-white/15 backdrop-blur-md sm:gap-3 sm:text-[15px]"
        >
          {active.label}
          <span className="grid size-8 place-items-center rounded-full bg-white/15 backdrop-blur-md transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-px group-hover:translate-x-0.5">
            <ArrowUpRight className="size-4" strokeWidth={1.75} />
          </span>
        </Link>

        <div className="flex shrink-0 gap-1.5 rounded-full bg-black/35 px-3 py-2.5 ring-1 ring-white/15 backdrop-blur-md" role="tablist" aria-label="Choose slide">
          {slides.map((s, i) => (
            <button
              key={`${s.slug}-${i}`}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show ${s.label}`}
              onClick={() => setIndex(i)}
              className="relative h-1 w-5 overflow-hidden rounded-full bg-white/25 sm:w-10"
            >
              <span
                key={`${i}-${index}-${paused}`}
                className="absolute inset-0 origin-left rounded-full bg-white"
                style={
                  i < index
                    ? { transform: "scaleX(1)" }
                    : i === index
                      ? reduceMotion || paused
                        ? { transform: "scaleX(1)" }
                        : { animation: `slide-progress ${INTERVAL_MS}ms linear both` }
                      : { transform: "scaleX(0)" }
                }
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
