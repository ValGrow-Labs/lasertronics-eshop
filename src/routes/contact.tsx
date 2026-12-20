import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ArrowChip } from "@/components/Cta";
import { useSiteContent, siteContentFromMatches } from "@/lib/site-content-context";

export const Route = createFileRoute("/contact")({
  head: ({ matches }) => {
    const seo = siteContentFromMatches(matches as never).contact.seo;
    return {
      meta: [
        { title: seo.title },
        { name: "description", content: seo.description },
        { property: "og:title", content: seo.title },
        { property: "og:description", content: seo.description },
      ],
    };
  },
  component: ContactPage,
});

function ContactPage() {
  const { contact } = useSiteContent();
  const details = contact.details.map((d) => ({
    ...d,
    mono: d.label.toLowerCase() === "call",
    external: /^https?:\/\//i.test(d.href),
  }));
  const wa = contact.whatsapp;
  const waNumber = wa.number.replace(/\D/g, "");
  const waHref = `https://wa.me/${waNumber}${wa.message ? `?text=${encodeURIComponent(wa.message)}` : ""}`;

  return (
    <SiteLayout>
      <section className="px-4 pt-10 sm:px-6 sm:pt-14">
        <div className="mx-auto max-w-[105rem]">
          <h1 className="animate-rise text-[clamp(2.75rem,7vw,6rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-foreground">
            {contact.heading}
          </h1>
          <p
            className="animate-rise mt-8 max-w-[44ch] text-lg leading-relaxed text-muted-foreground sm:text-xl"
            style={{ animationDelay: "120ms" }}
          >
            {contact.intro}
          </p>
        </div>
      </section>

      <section className="px-4 pt-20 sm:px-6 sm:pt-28">
        <div className="mx-auto grid max-w-[105rem] gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="animate-rise grid gap-4 sm:grid-cols-2 lg:grid-cols-1" style={{ animationDelay: "200ms" }}>
            {details.map((d) => {
              const inner = (
                <>
                  <span className="text-[13px] text-muted-foreground">{d.label}</span>
                  <span className={`mt-3 flex items-start justify-between gap-4 text-xl font-semibold leading-snug tracking-tight text-foreground ${d.mono ? "tabular" : ""}`}>
                    <span className="break-words">{d.value}</span>
                    {d.href && (
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-foreground/[0.05] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden>
                        <ArrowUpRight className="size-4" strokeWidth={1.75} />
                      </span>
                    )}
                  </span>
                </>
              );
              const cls =
                "group flex flex-col rounded-[2rem] bg-surface p-8 shadow-soft ring-1 ring-foreground/[0.04] transition-shadow duration-500 hover:shadow-card";
              return d.href ? (
                <a key={d.label} href={d.href} {...(d.external ? { target: "_blank", rel: "noreferrer" } : {})} className={cls}>
                  {inner}
                </a>
              ) : (
                <div key={d.label} className={cls}>
                  {inner}
                </div>
              );
            })}
          </div>

          <section
            aria-labelledby="whatsapp-heading"
            className="animate-rise rounded-[2rem] bg-foreground/[0.03] p-1.5 ring-1 ring-foreground/[0.05]"
            style={{ animationDelay: "280ms" }}
          >
            <div className="flex h-full flex-col justify-between gap-10 rounded-[calc(2rem-0.375rem)] bg-surface p-8 sm:p-12">
              <div>
                <span className="grid size-14 place-items-center rounded-full bg-[#25D366]/15 text-[#128C7E]">
                  <MessageCircle className="size-6" strokeWidth={1.75} aria-hidden />
                </span>
                <h2 id="whatsapp-heading" className="mt-8 text-3xl font-semibold tracking-[-0.03em] text-foreground">
                  {wa.heading}
                </h2>
                <p className="mt-4 max-w-[48ch] text-[15px] leading-relaxed text-muted-foreground">{wa.text}</p>
              </div>
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex h-14 w-full items-center justify-between gap-3 rounded-full bg-[#25D366] pl-6 pr-2 text-base font-medium text-[#0b2e13] transition-[transform,background-color] duration-500 ease-[var(--ease-out-expo)] hover:bg-[#20bd5a] active:scale-[0.98] sm:w-auto sm:self-start"
              >
                {wa.buttonLabel}
                <ArrowChip tone="dark" />
              </a>
            </div>
          </section>
        </div>
      </section>
    </SiteLayout>
  );
}
