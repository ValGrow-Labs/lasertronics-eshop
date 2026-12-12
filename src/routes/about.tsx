import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ContentLink } from "@/components/home/ContentLink";
import { ArrowChip, ctaAccent } from "@/components/Cta";
import { useSiteContent, siteContentFromMatches } from "@/lib/site-content-context";

export const Route = createFileRoute("/about")({
  head: ({ matches }) => {
    const seo = siteContentFromMatches(matches as never).about.seo;
    return {
      meta: [
        { title: seo.title },
        { name: "description", content: seo.description },
        { property: "og:title", content: seo.title },
        { property: "og:description", content: seo.description },
      ],
    };
  },
  component: AboutPage,
});

function AboutPage() {
  const { about } = useSiteContent();
  return (
    <SiteLayout>
      <section className="px-4 pt-10 sm:px-6 sm:pt-14">
        <div className="mx-auto max-w-[105rem]">
          <h1 className="animate-rise max-w-[14ch] text-[clamp(2.75rem,7vw,6rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-foreground">
            {about.heading}
          </h1>
          <p
            className="animate-rise mt-8 max-w-[46ch] text-lg leading-relaxed text-muted-foreground sm:text-xl"
            style={{ animationDelay: "120ms" }}
          >
            {about.intro}
          </p>
        </div>
      </section>

      <section className="px-3 pt-20 sm:px-6 sm:pt-28">
        <div className="animate-rise mx-auto max-w-[105rem]" style={{ animationDelay: "240ms" }}>
          <div className="rounded-[2.5rem] bg-foreground/[0.035] p-2 ring-1 ring-foreground/[0.05] sm:p-2.5">
            <img
              src={about.heroImage}
              alt={about.heroImageAlt}
              width={1600}
              height={900}
              className="aspect-[4/3] w-full rounded-[calc(2.5rem-0.5rem)] object-cover sm:aspect-[21/9] sm:rounded-[calc(2.5rem-0.625rem)]"
            />
          </div>
        </div>
      </section>

      <section className="px-6 pt-20 sm:pt-28">
        <div className="mx-auto max-w-6xl">
          <p className="reveal text-[clamp(2rem,4.4vw,3.5rem)] font-semibold leading-[1.1] tracking-[-0.04em] text-foreground">
            {about.statement} <span className="text-foreground/35">{about.statementMuted}</span>
          </p>
        </div>
      </section>

      <section className="px-4 pt-20 sm:px-6 sm:pt-28">
        <div className="mx-auto grid max-w-[105rem] gap-4 lg:grid-cols-12">
          <div className="reveal relative isolate min-h-[26rem] overflow-hidden rounded-[2rem] bg-[#e6e6e6] lg:col-span-7 lg:min-h-[34rem]">
            <img
              src={about.boardImage}
              alt={about.boardImageAlt}
              loading="lazy"
              className="absolute inset-0 -z-10 size-full object-cover"
            />
          </div>
          <div className="grid gap-4 lg:col-span-5">
            {about.principles.map((p, i) => (
              <div key={`${p.title}-${i}`} className="reveal rounded-[2rem] bg-surface p-8 shadow-soft ring-1 ring-foreground/[0.04] sm:p-10">
                <h2 className="text-2xl font-semibold tracking-tight text-foreground">{p.title}</h2>
                <p className="mt-3 max-w-[38ch] text-[15px] leading-relaxed text-muted-foreground">{p.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 pt-20 sm:px-6 sm:pt-28">
        <div className="reveal mx-auto grid max-w-[105rem] items-center gap-12 overflow-hidden rounded-[2.5rem] bg-surface p-8 shadow-soft ring-1 ring-foreground/[0.04] sm:p-14 lg:grid-cols-2">
          <div>
            <h2 className="max-w-[14ch] text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-none tracking-[-0.045em] text-foreground">
              {about.visit.heading}
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
              {about.visit.address}
              <br />
              {about.visit.hours}
            </p>
            <ContentLink href={about.visit.ctaHref} className={`${ctaAccent} mt-10`}>
              {about.visit.ctaLabel}
              <ArrowChip />
            </ContentLink>
          </div>
          <img
            src={about.visit.image}
            alt={about.visit.imageAlt}
            loading="lazy"
            className="aspect-square w-full rounded-[1.75rem] object-cover"
          />
        </div>
      </section>
    </SiteLayout>
  );
}
