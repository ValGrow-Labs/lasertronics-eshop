import { ContentLink } from "@/components/home/ContentLink";
import { ArrowChip, ctaOnDark } from "@/components/Cta";
import type { HomeContent } from "@/lib/site-content";

const STYLES = [
  {
    bg: "bg-primary",
    img: "object-[70%_50%]",
    wash: "from-primary via-primary/80 to-primary/10",
    copy: "text-white/80",
  },
  {
    bg: "bg-ink",
    img: "object-[70%_40%]",
    wash: "from-ink via-ink/80 to-ink/10",
    copy: "text-white/75",
  },
] as const;

export function PromoBanners({ content }: { content: HomeContent["promos"] }) {
  return (
    <section aria-label="Offers" className="px-4 pt-20 sm:px-6 sm:pt-28">
      <div className="mx-auto grid max-w-[105rem] gap-4 lg:grid-cols-2">
        {content.items.map((p, i) => {
          const st = STYLES[i % STYLES.length]!;
          return (
            <article
              key={i}
              className={`reveal group relative isolate flex min-h-[19rem] items-end overflow-hidden rounded-[2rem] sm:min-h-[22rem] ${st.bg}`}
              style={{ ["--reveal-delay" as string]: `${i * 120}ms` }}
            >
              <img
                src={p.image}
                alt={p.alt}
                loading="lazy"
                className={`absolute inset-0 -z-20 size-full object-cover ${st.img} transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.05]`}
              />
              <span className={`absolute inset-0 -z-10 bg-gradient-to-r ${st.wash}`} aria-hidden />
              <div className="max-w-md p-8 sm:p-10">
                <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-white">
                  {p.title}
                </h2>
                <p className={`mt-3 text-[16px] leading-relaxed ${st.copy}`}>{p.copy}</p>
                <ContentLink href={p.ctaHref} className={`${ctaOnDark} mt-7`}>
                  {p.ctaLabel}
                  <ArrowChip tone="dark" />
                </ContentLink>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
