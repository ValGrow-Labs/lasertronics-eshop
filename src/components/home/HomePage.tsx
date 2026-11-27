import { useMemo, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { PromoBanners } from "@/components/home/PromoBanners";
import { GoogleReviewsSection } from "@/components/home/GoogleReviewsSection";
import { ProductCard } from "@/components/ProductCard";
import { ArrowChip, ctaOnDark, ctaPrimary } from "@/components/Cta";
import { AutoVideo } from "@/components/AutoVideo";
import { CountUp } from "@/components/CountUp";
import { useStoreCategories, type Product } from "@/data/products";
import { displayCategoryName } from "@/lib/format";
import esp32Image from "@/assets/p/esp32.jpg";
import solderingImage from "@/assets/p/soldering-station.jpg";
import capacitorImage from "@/assets/p/capacitor-kit.jpg";
import tvImage from "@/assets/p/tv-keyboard.jpg";
import mobileImage from "@/assets/hero-2.jpg";
import wifiSensorImage from "@/assets/p/wifi-sensor.jpg";
import nodemcuImage from "@/assets/p/nodemcu.jpg";
import breadboardImage from "@/assets/p/breadboard.jpg";
import toolkitImage from "@/assets/p/repair-toolkit.jpg";

type Tile = {
  slug: string;
  copy: string;
  image: string;
  /** Background sampled from the photo so the feathered image melts into the tile */
  tone?: string;
  dark?: boolean;
  span: string;
  imageClass: string;
};

const tiles: Tile[] = [
  {
    slug: "iot-and-microcontrollers",
    copy: "ESP32, Arduino, sensors and starter kits.",
    image: esp32Image,
    tone: "#f7f7f7",
    span: "md:col-span-2 lg:col-span-7 lg:row-span-2 min-h-[26rem] lg:min-h-0",
    imageClass: "inset-x-0 bottom-0 mx-auto h-[68%] w-auto max-w-none lg:h-[74%]",
  },
  {
    slug: "repair-kits",
    copy: "Soldering stations, drivers and ESD-safe tools.",
    image: solderingImage,
    tone: "#e2e2e2",
    span: "lg:col-span-5 min-h-[22rem]",
    imageClass: "-bottom-6 -right-6 h-[78%] w-auto",
  },
  {
    slug: "mobile-accessories",
    copy: "Fast chargers, cables and power banks.",
    image: mobileImage,
    dark: true,
    span: "lg:col-span-5 min-h-[22rem]",
    imageClass: "inset-0 size-full object-cover object-[80%_50%]",
  },
  {
    slug: "electronics",
    copy: "Capacitors, resistors, relays and modules.",
    image: capacitorImage,
    tone: "#e8e9ed",
    span: "lg:col-span-6 min-h-[22rem]",
    imageClass: "-bottom-8 -right-4 h-[82%] w-auto",
  },
  {
    slug: "tv-accessories",
    copy: "HDMI, remotes, mounts and streaming.",
    image: tvImage,
    tone: "#cfd3d4",
    span: "lg:col-span-6 min-h-[22rem]",
    imageClass: "-bottom-6 -right-6 h-[80%] w-auto",
  },
];

const services = [
  {
    image: wifiSensorImage,
    title: "IoT deployments",
    copy: "Sensor nodes, gateways and cloud hookups for farms, factories and buildings.",
  },
  {
    image: nodemcuImage,
    title: "Embedded hardware",
    copy: "Microcontroller selection, board design and parts sourcing, from prototype to production run.",
  },
  {
    image: breadboardImage,
    title: "Prototyping supply",
    copy: "Components, PCBs and breadboarding stock for labs, universities and student projects.",
  },
  {
    image: toolkitImage,
    title: "Repair benches",
    copy: "Soldering stations, ESD gear and tooling for service centres and repair technicians.",
  },
];

const MAP_URL = "https://www.google.com/maps/search/?api=1&query=91+1st+Cross+St%2C+Colombo+00110%2C+Sri+Lanka";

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

export function HomePage({ products }: { products: Product[] }) {
  const categories = useStoreCategories();
  const railRef = useRef<HTMLDivElement>(null);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) map.set(p.category, (map.get(p.category) ?? 0) + 1);
    return map;
  }, [products]);

  const showcase = useMemo(() => pickShowcase(products, 12), [products]);
  const categoryCount = categories.filter((c) => (counts.get(c.slug) ?? 0) > 0).length;

  const scrollRail = (dir: 1 | -1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <>
      <Hero itemCount={products.length} />

      {/* Category bento */}
      <section id="categories" className="scroll-mt-28 px-3 pt-24 sm:px-6 sm:pt-32" aria-labelledby="categories-heading">
        <div className="mx-auto max-w-[105rem]">
          <div className="reveal px-1">
            <h2
              id="categories-heading"
              className="text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-foreground"
            >
              Everything for the bench.
            </h2>
            <p className="mt-4 max-w-[48ch] text-[17px] leading-relaxed text-muted-foreground">
              Every department, one counter. Pick a range to see what is on the shelf today.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:auto-rows-[21rem] lg:grid-cols-12">
            {tiles.map((t, i) => {
              const cat = categories.find((c) => c.slug === t.slug);
              const name = displayCategoryName(cat?.name ?? t.slug.replace(/-/g, " "));
              const count = counts.get(t.slug) ?? 0;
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
                      <p className={`mt-4 inline-flex items-center gap-2 text-[13px] tabular ${t.dark ? "text-white/70" : "text-foreground/55"}`}>
                        <span className="size-1.5 rounded-full bg-success" aria-hidden />
                        {count.toLocaleString("en-LK")} in stock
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

      {/* Showcase rail */}
      {showcase.length > 0 && (
        <section className="pt-20 sm:pt-28" aria-labelledby="rail-heading">
          <div className="px-3 sm:px-6">
          <div className="reveal mx-auto flex max-w-[105rem] items-end justify-between gap-6 px-1">
            <div>
              <h2
                id="rail-heading"
                className="text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-none tracking-[-0.045em] text-foreground"
              >
                On the shelf now.
              </h2>
              <p className="mt-4 max-w-[40ch] text-[17px] text-muted-foreground">
                A few things from each department, ready to ship today.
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
                key={p.slug}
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
                See all {products.length.toLocaleString("en-LK")} products
              </span>
              <span className="mt-6 grid size-11 place-items-center rounded-full bg-white/15 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-1">
                <ArrowRight className="size-5" strokeWidth={1.5} />
              </span>
            </Link>
          </div>
        </section>
      )}

      <PromoBanners />

      {/* Numbers band: navy for authority, cyan as the live signal */}
      <section className="px-3 pt-20 sm:px-6 sm:pt-28" aria-label="About the store">
        <div className="reveal relative isolate mx-auto max-w-[105rem] overflow-hidden rounded-[2.5rem] bg-ink px-7 py-14 text-ink-foreground sm:px-14 sm:py-20">
          <span
            className="absolute -right-32 -top-40 -z-10 size-[34rem] rounded-full bg-[radial-gradient(closest-side,oklch(0.57_0.185_254/0.35),transparent)]"
            aria-hidden
          />
          <p className="max-w-[30ch] text-[clamp(1.9rem,4vw,3.25rem)] font-semibold leading-[1.08] tracking-[-0.04em] text-white">
            One shop for the whole build.{" "}
            <span className="text-ink-foreground/45">
              From a single resistor to a full repair bench, packed in Colombo and delivered anywhere on the island.
            </span>
          </p>

          <dl className="mt-14 grid gap-10 border-t border-white/10 pt-10 sm:grid-cols-3 sm:gap-8">
            {[
              { node: <CountUp value={products.length} />, label: "Items in stock right now" },
              { node: <CountUp value={categoryCount} durationMs={900} />, label: "Departments, from components to TV gear" },
              { node: <CountUp value={15000} prefix="LKR " />, label: "Spend this much and delivery is free" },
            ].map((s, i) => (
              <div key={s.label} className="reveal" style={{ ["--reveal-delay" as string]: `${i * 110}ms` }}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="text-[clamp(2.5rem,4.6vw,3.75rem)] font-semibold leading-none tracking-[-0.045em] tabular text-white">
                  {s.node}
                </dd>
                <dd className="mt-4 flex max-w-[26ch] items-start gap-2.5 text-[15px] leading-relaxed text-ink-muted">
                  <span className="mt-[0.7em] h-px w-5 shrink-0 bg-signal" aria-hidden />
                  {s.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <GoogleReviewsSection />

      {/* Services */}
      <section id="services" className="scroll-mt-28 px-3 pt-24 sm:px-6 sm:pt-32" aria-labelledby="services-heading">
        <div className="mx-auto grid max-w-[105rem] gap-10 px-1 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="reveal lg:sticky lg:top-32 lg:self-start">
            <h2
              id="services-heading"
              className="max-w-[12ch] text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-foreground"
            >
              Need more than parts?
            </h2>
            <p className="mt-6 max-w-[40ch] text-[17px] leading-relaxed text-muted-foreground">
              Our engineers source in bulk, quote for labs and workshops, and help plan hardware projects from the first board
              to the last unit.
            </p>
            <Link to="/contact" className={`${ctaPrimary} mt-8`}>
              Talk to an engineer
              <ArrowChip />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {services.map((s, i) => (
              <div
                key={s.title}
                className={`reveal group rounded-[2rem] bg-foreground/[0.03] p-1.5 ring-1 ring-foreground/[0.05] ${i % 2 === 1 ? "sm:translate-y-8" : ""}`}
                style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}
              >
                <div className="flex h-full flex-col rounded-[calc(2rem-0.375rem)] bg-surface p-2.5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)] transition-shadow duration-700 group-hover:shadow-card">
                  <span className="block aspect-[16/10] overflow-hidden rounded-[1.25rem] bg-muted">
                    <img
                      src={s.image}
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

      {/* Visit */}
      <section className="px-3 pt-28 sm:px-6 sm:pt-36" aria-labelledby="visit-heading">
        <div className="reveal relative isolate mx-auto flex min-h-[30rem] max-w-[105rem] items-end overflow-hidden rounded-[2.5rem] bg-ink sm:min-h-[34rem]">
          <AutoVideo src="/videos/solder.mp4" poster="/videos/solder.jpg" className="absolute inset-0 -z-20 size-full object-cover" />
          <span className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/50 to-ink/10" aria-hidden />
          <div className="w-full p-7 sm:p-12 lg:flex lg:items-end lg:justify-between lg:gap-12 lg:p-14">
            <div>
              <h2
                id="visit-heading"
                className="max-w-[14ch] text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-white"
              >
                Come see us in Colombo 11.
              </h2>
              <p className="mt-5 text-[17px] text-white/70">91 1st Cross St. Monday to Saturday, 9 AM to 7 PM.</p>
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
              <a href={MAP_URL} target="_blank" rel="noreferrer" className={ctaOnDark}>
                Get directions
                <ArrowChip tone="dark" />
              </a>
              <a
                href="tel:+94777882156"
                className="inline-flex h-12 items-center justify-center rounded-full px-6 text-[15px] font-medium text-white ring-1 ring-white/25 transition-colors duration-500 hover:bg-white/10"
              >
                +94 77 788 2156
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
