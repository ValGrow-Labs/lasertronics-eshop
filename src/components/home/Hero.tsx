import { Link } from "@tanstack/react-router";
import { HeroSlideshow } from "@/components/home/HeroSlideshow";
import { ArrowChip, ctaAccent, ctaSecondary } from "@/components/Cta";

const facts = [
  { label: "Island-wide delivery", detail: "Free over LKR 15,000" },
  { label: "Colombo 11 store", detail: "Mon to Sat, 9 AM to 7 PM" },
];

export function Hero({ itemCount }: { itemCount: number }) {
  const countLabel = itemCount > 0 ? itemCount.toLocaleString("en-LK") : "Thousands of";

  return (
    <section className="px-4 pt-8 sm:px-6 sm:pt-12">
      <div className="mx-auto grid max-w-[105rem] items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14 xl:gap-20">
        {/* Copy */}
        <div className="px-1 lg:py-8">
          <p className="animate-rise inline-flex items-center gap-2.5 rounded-full bg-surface px-4 py-1.5 text-[13px] text-muted-foreground shadow-soft ring-1 ring-foreground/[0.05]">
            <span className="relative grid size-2 place-items-center" aria-hidden>
              <span className="size-2 rounded-full bg-primary animate-signal" />
            </span>
            {countLabel} parts in stock today
          </p>

          <h1 className="mt-7 text-[clamp(3rem,7.2vw,6.5rem)] font-semibold leading-[0.95] tracking-[-0.055em] text-foreground">
            <span className="animate-word" style={{ animationDelay: "120ms" }}>
              Build
            </span>{" "}
            <span className="animate-word text-primary" style={{ animationDelay: "240ms" }}>
              anything.
            </span>
          </h1>

          <p
            className="animate-rise mt-6 max-w-[38ch] text-lg leading-relaxed text-muted-foreground sm:text-xl"
            style={{ animationDelay: "360ms" }}
          >
            Components, boards and repair tools, priced in rupees and delivered across Sri Lanka.
          </p>

          <div className="animate-rise mt-9 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "480ms" }}>
            <Link to="/shop" className={`${ctaAccent} justify-between sm:justify-start`}>
              Shop all products
              <ArrowChip />
            </Link>
            <a href="#categories" className={`${ctaSecondary} justify-center`}>
              Explore categories
            </a>
          </div>

          <dl
            className="animate-rise mt-12 grid max-w-md grid-cols-2 gap-6 border-t border-foreground/10 pt-6"
            style={{ animationDelay: "600ms" }}
          >
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="text-[14px] font-medium text-foreground">{f.label}</dt>
                <dd className="mt-1 text-[14px] text-muted-foreground">{f.detail}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Department slideshow */}
        <div className="animate-rise" style={{ animationDelay: "200ms" }}>
          <div className="rounded-[2.5rem] bg-foreground/[0.035] p-2 ring-1 ring-foreground/[0.05] sm:p-2.5">
            <HeroSlideshow />
          </div>
        </div>
      </div>
    </section>
  );
}
