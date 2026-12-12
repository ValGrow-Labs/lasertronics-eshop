import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Check } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ArrowChip, ctaAccent, ctaSecondary } from "@/components/Cta";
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

const inputClass =
  "mt-2 h-12 w-full rounded-2xl bg-surface px-4 text-[15px] text-foreground outline-none ring-1 ring-foreground/10 transition-shadow focus:ring-2 focus:ring-ring/40";

function ContactPage() {
  const { contact } = useSiteContent();
  const STORE_EMAIL = contact.email;
  const details = contact.details.map((d) => ({
    ...d,
    mono: d.label.toLowerCase() === "call",
    external: /^https?:\/\//i.test(d.href),
  }));
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "");
    const body = [
      String(data.get("message") ?? ""),
      "",
      `Name: ${name}`,
      `Email: ${data.get("email") ?? ""}`,
      `Phone: ${data.get("phone") ?? ""}`,
    ].join("\n");
    const subject = `Website enquiry from ${name}`;
    window.location.href = `mailto:${STORE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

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
            aria-labelledby="message-heading"
            className="animate-rise rounded-[2rem] bg-foreground/[0.03] p-1.5 ring-1 ring-foreground/[0.05]"
            style={{ animationDelay: "280ms" }}
          >
            <div className="h-full rounded-[calc(2rem-0.375rem)] bg-surface p-8 sm:p-12">
              <h2 id="message-heading" className="text-3xl font-semibold tracking-[-0.03em] text-foreground">
                {contact.formHeading}
              </h2>

              {sent ? (
                <div role="status" className="mt-10">
                  <span className="grid size-14 place-items-center rounded-full bg-success/10 text-success">
                    <Check className="size-6" strokeWidth={2} aria-hidden />
                  </span>
                  <p className="mt-6 text-xl font-semibold tracking-tight text-foreground">{contact.successTitle}</p>
                  <p className="mt-3 max-w-[48ch] text-[15px] leading-relaxed text-muted-foreground">
                    {contact.successText.replace("{email}", STORE_EMAIL)}
                  </p>
                  <button type="button" onClick={() => setSent(false)} className={`${ctaSecondary} mt-8`}>
                    {contact.writeAnotherLabel}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-10 space-y-6">
                  <div className="grid gap-6 sm:grid-cols-2">
                    {[
                      { name: "name", label: contact.nameLabel, type: "text", autoComplete: "name" },
                      { name: "email", label: contact.emailLabel, type: "email", autoComplete: "email" },
                      { name: "phone", label: contact.phoneLabel, type: "tel", autoComplete: "tel" },
                    ].map((f) => (
                      <div key={f.name} className={f.name === "name" ? "sm:col-span-2" : undefined}>
                        <label htmlFor={`contact-${f.name}`} className="text-[13px] font-medium text-foreground">
                          {f.label}
                          {f.name === "phone" && <span className="font-normal text-muted-foreground"> {contact.optionalLabel}</span>}
                        </label>
                        <input
                          id={`contact-${f.name}`}
                          name={f.name}
                          type={f.type}
                          autoComplete={f.autoComplete}
                          required={f.name !== "phone"}
                          className={inputClass}
                        />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label htmlFor="contact-message" className="text-[13px] font-medium text-foreground">
                      {contact.messageLabel}
                    </label>
                    <textarea id="contact-message" name="message" required rows={5} className={`${inputClass} h-auto py-3.5`} />
                    <p className="mt-2 text-[13px] text-muted-foreground">{contact.messageHint}</p>
                  </div>
                  <button type="submit" className={`${ctaAccent} w-full justify-between sm:w-auto`}>
                    {contact.submitLabel}
                    <ArrowChip />
                  </button>
                </form>
              )}
            </div>
          </section>
        </div>
      </section>
    </SiteLayout>
  );
}
