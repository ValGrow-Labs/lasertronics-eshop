import { useMemo, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { PromoBanners } from "@/components/home/PromoBanners";
import { GoogleReviewsSection } from "@/components/home/GoogleReviewsSection";
import { ProductCard } from "@/components/ProductCard";
import { ArrowChip, ctaOnDark, ctaPrimary } from "@/components/Cta";
import { AutoVideo } from "@/components/AutoVideo";
import { useStoreCategories, type Product } from "@/data/products";
import { displayCategoryName } from "@/lib/format";
import { ContentLink } from "@/components/home/ContentLink";
import type { HomeContent } from "@/lib/site-content";
import fallbackServiceImage from "@/assets/p/wifi-sensor.jpg";

/** Layout of the 5 category tiles (editable text/images come from HomeContent). */
const tileLayout = [
  {
    tone: "#f7f7f7",
    dark: false,
    span: "md:col-span-2 lg:col-span-7 lg:row-span-2 min-h-[26rem] lg:min-h-0",
    imageClass: "inset-x-0 bottom-0 mx-auto h-[68%] w-auto max-w-none lg:h-[74%]",
  },
  { tone: "#e2e2e2", dark: false, span: "lg:col-span-5 min-h-[22rem]", imageClass: "-bottom-6 -right-6 h-[78%] w-auto" },
  { tone: undefined, dark: true, span: "lg:col-span-5 min-h-[22rem]", imageClass: "inset-0 size-full object-cover object-[80%_50%]" },
  { tone: "#e8e9ed", dark: false, span: "lg:col-span-6 min-h-[22rem]", imageClass: "-bottom-8 -right-4 h-[82%] w-auto" },
  { tone: "#cfd3d4", dark: false, span: "lg:col-span-6 min-h-[22rem]", imageClass: "-bottom-6 -right-6 h-[80%] w-auto" },
] as const;

/** One product per distinct photo, round-robin across categories, so the row never repeats an image. */
function pickShowcase(products: Product[], limit: number): Product[] {
  // ERP placeholder photos are shared by hundreds of items; count how often each image is used.
  const imageUse = new Map<string, number>();
  for (const p of products) if (p.image) imageUse.set(p.image, (imageUse.get(p.image) ?? 0) + 1);
  const byCat = new Map<string, Product[]>();
  for (const p of products) {
    if (!p.image || p.name.trim().length < 4) continue;
    const list = byCat.get(p.category);
    if (list) list.push(p);
    else byCat.set(p.category, [p]);
  }
  // Least-shared photos first, so real product shots win over category placeholders.
  const queues = [...byCat.values()].map((list) =>
    [...list].sort((a, b) => (imageUse.get(a.image) ?? 0) - (imageUse.get(b.image) ?? 0)),
  );
  const seen = new Set<string>();
  const out: Product[] = [];
  let progressed = true;
  while (out.length < limit && progressed) {
    progressed = false;
    for (const q of queues) {
      while (q.length > 0) {
        const p = q.shift()!;
        if (seen.has(p.image)) continue;
        seen.add(p.image);
        out.push(p);
        progressed = true;
        break;
      }
      if (out.length >= limit) break;
    }
  }
  return out;
}

export function HomePage({ products, content }: { products: Product[]; content: HomeContent }) {
  const categories = useStoreCategories();
  const railRef = useRef<HTMLDivElement>(null);

  const showcase = useMemo(() => pickShowcase(products, 12), [products]);

  const scrollRail = (dir: 1 | -1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <>
      <Hero content={content.hero} itemCount={products.length} />

      {/* Category bento */}
      {content.categories.visible && (
      <section id="categories" className="scroll-mt-28 px-3 pt-24 sm:px-6 sm:pt-32" aria-labelledby="categories-heading">
        <div className="mx-auto max-w-[105rem]">
          <div className="reveal px-1">
            <h2
              id="categories-heading"
              className="text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-foreground"
            >
              {content.categories.heading}
            </h2>
            <p className="mt-4 max-w-[48ch] text-[17px] leading-relaxed text-muted-foreground">
              {content.categories.subheading}
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:auto-rows-[21rem] lg:grid-cols-12">
            {content.categories.tiles.map((c, i) => {
              const layout = tileLayout[i % tileLayout.length]!;
              const t = { ...layout, slug: c.slug, copy: c.copy, image: c.image };
              const cat = categories.find((x) => x.slug === t.slug);
              const name = c.title || displayCategoryName(cat?.name ?? t.slug.replace(/-/g, " "));
              return (
                <Link
                  key={t.slug}
                  to="/category/$slug"
                  params={{ slug: t.slug }}
                  style={{ ...(t.tone ? { backgroundColor: t.tone } : {}), ["--reveal-delay" as string]: `${i * 90}ms` }}
                  className={`reveal group relative isolate flex flex-col overflow-hidden rounded-[2rem] transition-shadow duration-700 hover:shadow-lift ${
                    t.dark ? "bg-ink text-white" : "text-foreground ring-1 ring-inset ring-foreground/[0.06]"
                  } ${t.span}`}
                >
                  <img
                    src={t.image}
                    alt=""
                    loading="lazy"
                    className={`absolute -z-10 transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.06] ${
                      t.dark ? "" : "[mask-image:radial-gradient(closest-side,#000_72%,transparent)] group-hover:-translate-y-1"
                    } ${t.imageClass}`}
                  />
                  {t.dark && (
                    <span className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/80 via-ink/30 to-transparent" aria-hidden />
                  )}
                  <div className="flex items-start justify-between gap-4 p-7 sm:p-9">
                    <div>
                      <h3 className="text-[1.75rem] font-semibold leading-tight tracking-[-0.03em] sm:text-[2rem]">{name}</h3>
                      <p className={`mt-2 max-w-[26ch] text-[15px] leading-relaxed ${t.dark ? "text-white/70" : "text-foreground/60"}`}>
                        {t.copy}
                      </p>
                      <p className={`mt-4 inline-flex items-center gap-2 text-[13px] ${t.dark ? "text-white/70" : "text-foreground/55"}`}>
                        <span className="size-1.5 rounded-full bg-success" aria-hidden />
                        In stock
                      </p>
                    </div>
                    <span
                      className={`grid size-11 shrink-0 place-items-center rounded-full transition-[transform,background-color,color] duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:bg-primary group-hover:text-primary-foreground ${
                        t.dark ? "bg-white/15 text-white" : "bg-white/75 text-foreground shadow-soft"
                      }`}
                      aria-hidden
                    >
                      <ArrowRight className="size-[18px] -rotate-45" strokeWidth={1.5} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* Showcase rail */}
      {content.shelf.visible && showcase.length > 0 && (
        <section className="pt-20 sm:pt-28" aria-labelledby="rail-heading">
          <div className="px-3 sm:px-6">
          <div className="reveal mx-auto flex max-w-[105rem] items-end justify-between gap-6 px-1">
            <div>
              <h2
                id="rail-heading"
                className="text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-none tracking-[-0.045em] text-foreground"
              >
                {content.shelf.heading}
              </h2>
              <p className="mt-4 max-w-[40ch] text-[17px] text-muted-foreground">
                {content.shelf.subheading}
              </p>
            </div>
            <div className="hidden shrink-0 gap-2 sm:flex">
              {([-1, 1] as const).map((dir) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => scrollRail(dir)}
                  aria-label={dir === -1 ? "Scroll products left" : "Scroll products right"}
                  className="grid size-12 place-items-center rounded-full bg-surface text-foreground shadow-soft ring-1 ring-foreground/[0.06] transition-[transform,background-color,color] duration-500 ease-[var(--ease-out-expo)] hover:scale-105 hover:bg-foreground hover:text-background active:scale-95"
                >
                  {dir === -1 ? <ArrowLeft className="size-5" strokeWidth={1.5} /> : <ArrowRight className="size-5" strokeWidth={1.5} />}
                </button>
              ))}
            </div>
          </div>

          </div>

          <div
            ref={railRef}
            className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-3 pb-6 pt-2 [scroll-padding-inline:0.75rem] sm:px-6 sm:[scroll-padding-inline:1.5rem] lg:[padding-inline:max(1.5rem,calc((100vw-105rem)/2))] lg:[scroll-padding-inline:max(1.5rem,calc((100vw-105rem)/2))]"
          >
            {showcase.map((p, i) => (
              <div
                key={`${p.slug}-${i}`}
                className="reveal w-[16.5rem] shrink-0 snap-start sm:w-[18.5rem]"
                style={{ ["--reveal-delay" as string]: `${Math.min(i, 5) * 70}ms` }}
              >
                <ProductCard product={p} />
              </div>
            ))}
            <Link
              to="/shop"
              className="group flex w-[16.5rem] shrink-0 snap-start flex-col justify-end rounded-[1.75rem] bg-primary p-8 text-primary-foreground transition-colors duration-500 hover:bg-primary-dark sm:w-[18.5rem]"
            >
              <span className="text-2xl font-semibold leading-tight tracking-tight">
                {content.shelf.seeAllLabel}
              </span>
              <span className="mt-6 grid size-11 place-items-center rounded-full bg-white/15 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-1">
                <ArrowRight className="size-5" strokeWidth={1.5} />
              </span>
            </Link>
          </div>
        </section>
      )}

      {content.promos.visible && <PromoBanners content={content.promos} />}

      {/* Brand value statement banner with responsive typography & spacing */}
      {content.brand.visible && (
      <section className="px-3 pt-16 sm:px-6 sm:pt-24 lg:pt-28" aria-label="About the store">
        <div className="reveal relative isolate mx-auto max-w-[105rem] overflow-hidden rounded-[2rem] bg-ink px-6 py-12 text-ink-foreground sm:rounded-[2.5rem] sm:px-12 sm:py-16 lg:px-16 lg:py-20">
          <span
            className="absolute -right-32 -top-40 -z-10 size-[34rem] rounded-full bg-[radial-gradient(closest-side,oklch(0.57_0.185_254/0.35),transparent)]"
            aria-hidden
          />
          <div className="max-w-4xl">
            <h2 className="text-[clamp(1.75rem,3.8vw,3.25rem)] font-semibold leading-[1.12] tracking-[-0.04em] text-white">
              {content.brand.heading}
            </h2>
            <p className="mt-4 max-w-[48ch] text-[clamp(1rem,1.8vw,1.25rem)] leading-relaxed text-ink-foreground/60 sm:mt-5">
              {content.brand.copy}
            </p>
          </div>
        </div>
      </section>
      )}

      {content.reviews.visible && <GoogleReviewsSection content={content.reviews} />}

      {/* Services */}
      {content.services.visible && (
      <section id="services" className="scroll-mt-28 px-3 pt-24 sm:px-6 sm:pt-32" aria-labelledby="services-heading">
        <div className="mx-auto grid max-w-[105rem] gap-10 px-1 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="reveal lg:sticky lg:top-32 lg:self-start">
            <h2
              id="services-heading"
              className="max-w-[12ch] text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-foreground"
            >
              {content.services.heading}
            </h2>
            <p className="mt-6 max-w-[40ch] text-[17px] leading-relaxed text-muted-foreground">
              {content.services.copy}
            </p>
            <ContentLink href={content.services.ctaHref} className={`${ctaPrimary} mt-8`}>
              {content.services.ctaLabel}
              <ArrowChip />
            </ContentLink>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {content.services.items.map((s, i) => (
              <div
                key={`${s.title}-${i}`}
                className={`reveal group rounded-[2rem] bg-foreground/[0.03] p-1.5 ring-1 ring-foreground/[0.05] ${i % 2 === 1 ? "sm:translate-y-8" : ""}`}
                style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}
              >
                <div className="flex h-full flex-col rounded-[calc(2rem-0.375rem)] bg-surface p-2.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)] transition-shadow duration-700 group-hover:shadow-card">
                  <span className="block aspect-[16/10] overflow-hidden rounded-[1.25rem] bg-muted">
                    <img
                      src={s.image || fallbackServiceImage}
                      alt=""
                      loading="lazy"
                      className="size-full object-cover mix-blend-multiply transition-transform duration-[1200ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.06]"
                    />
                  </span>
                  <div className="px-5 pb-6 pt-6 sm:px-6">
                  <h3 className="text-xl font-semibold tracking-tight text-foreground">{s.title}</h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-muted-foreground">{s.copy}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Visit */}
      {content.visit.visible && (
      <section className="px-3 pt-28 sm:px-6 sm:pt-36" aria-labelledby="visit-heading">
        <div className="reveal relative isolate mx-auto flex min-h-[30rem] max-w-[105rem] items-end overflow-hidden rounded-[2.5rem] bg-ink sm:min-h-[34rem]">
          <AutoVideo src={content.visit.video} poster={content.visit.poster} className="absolute inset-0 -z-20 size-full object-cover" />
          <span className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/50 to-ink/10" aria-hidden />
          <div className="w-full p-7 sm:p-12 lg:flex lg:items-end lg:justify-between lg:gap-12 lg:p-14">
            <div>
              <h2
                id="visit-heading"
                className="max-w-[14ch] text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-white"
              >
                {content.visit.heading}
              </h2>
              <p className="mt-5 text-[17px] text-white/70">{content.visit.address}</p>
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
              <a href={content.visit.directionsUrl} target="_blank" rel="noreferrer" className={ctaOnDark}>
                {content.visit.directionsLabel}
                <ArrowChip tone="dark" />
              </a>
              <a
                href={content.visit.phoneHref}
                className="inline-flex h-12 items-center justify-center rounded-full px-6 text-[15px] font-medium text-white ring-1 ring-white/25 transition-colors duration-500 hover:bg-white/10"
              >
                {content.visit.phoneLabel}
              </a>
            </div>
          </div>
        </div>
      </section>
      )}
    </>
  );
}
