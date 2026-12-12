import { HeroSlideshow } from "@/components/home/HeroSlideshow";
import { ContentLink } from "@/components/home/ContentLink";
import { ArrowChip, ctaAccent, ctaSecondary } from "@/components/Cta";
import type { HomeContent } from "@/lib/site-content";

export function Hero({ content, itemCount: _itemCount }: { content: HomeContent["hero"]; itemCount?: number }) {
  const facts = content.facts;
  return (
    <section className="px-4 pt-8 sm:px-6 sm:pt-12">
      <div className="mx-auto grid max-w-[105rem] items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14 xl:gap-20">
        {/* Copy */}
        <div className="px-1 lg:py-8">
          <h1 className="text-[clamp(3rem,7.2vw,6.5rem)] font-semibold leading-[0.95] tracking-[-0.055em] text-foreground">
            <span className="animate-word" style={{ animationDelay: "120ms" }}>
              {content.titleLine1}
            </span>{" "}
            <span className="animate-word text-primary" style={{ animationDelay: "240ms" }}>
              {content.titleAccent}
            </span>
          </h1>

          <p
            className="animate-rise mt-6 max-w-[38ch] text-lg leading-relaxed text-muted-foreground sm:text-xl"
            style={{ animationDelay: "360ms" }}
          >
            {content.subtitle}
          </p>

          <div className="animate-rise mt-9 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "480ms" }}>
            <ContentLink href={content.primaryCta.href} className={`${ctaAccent} justify-between sm:justify-start`}>
              {content.primaryCta.label}
              <ArrowChip />
            </ContentLink>
            <ContentLink href={content.secondaryCta.href} className={`${ctaSecondary} justify-center`}>
              {content.secondaryCta.label}
            </ContentLink>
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
            <HeroSlideshow slides={content.slides} />
          </div>
        </div>
      </div>
    </section>
  );
}
