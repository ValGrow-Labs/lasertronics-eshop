import { Link } from "@tanstack/react-router";
import { useStoreCategories } from "@/data/products";
import { displayCategoryName } from "@/lib/format";
import { useSiteContent } from "@/lib/site-content-context";
import { ContentLink } from "@/components/home/ContentLink";

const linkClass = "text-[15px] text-ink-muted transition-colors duration-300 hover:text-white";

export function Footer() {
  const categories = useStoreCategories();
  const { site } = useSiteContent();
  const f = site.footer;
  const c = site.contact;

  return (
    <footer className="mt-16 px-3 pb-28 sm:mt-20 sm:px-6 md:pb-6">
      <div className="mx-auto max-w-[105rem] relative isolate overflow-hidden rounded-[2.5rem] bg-ink text-ink-foreground">
        <span className="absolute -left-40 -top-48 -z-10 size-[36rem] rounded-full bg-[radial-gradient(closest-side,oklch(0.57_0.185_254/0.28),transparent)]" aria-hidden />
        <div className="grid gap-14 px-8 pb-8 pt-14 sm:px-14 sm:pt-16 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr] lg:gap-10">
          <div>
            <p className="max-w-[22ch] text-2xl font-semibold leading-tight tracking-tight text-white">
              {f.tagline}
            </p>
          </div>

          <div>
            <h2 className="text-[13px] font-medium text-signal">{f.shopHeading}</h2>
            <ul className="mt-5 space-y-3">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link to="/category/$slug" params={{ slug: cat.slug }} className={linkClass}>
                    {displayCategoryName(cat.name)}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/shop" className={linkClass}>
                  {f.allProductsLabel}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-[13px] font-medium text-signal">{f.companyHeading}</h2>
            <ul className="mt-5 space-y-3">
              {f.companyLinks.map((l, i) => (
                <li key={`${l.href}-${i}`}>
                  <ContentLink href={l.href} className={linkClass}>
                    {l.label}
                  </ContentLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[13px] font-medium text-signal">{f.visitHeading}</h2>
            <address className="mt-5 space-y-3 text-[15px] not-italic text-ink-muted">
              <p>
                {c.address.split("\n").map((line, i) => (
                  <span key={i}>
                    {i > 0 && <br />}
                    {line}
                  </span>
                ))}
              </p>
              <p>
                <a href={c.phoneHref} className="text-white transition-colors hover:text-signal">
                  {c.phoneLabel}
                </a>
              </p>
              <p>
                <a href={`mailto:${c.email}`} className={`${linkClass} break-all`}>
                  {c.email}
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="px-8 sm:px-14 text-center">
          <p
            aria-hidden
            className="select-none bg-gradient-to-b from-white/[0.12] to-white/[0.02] bg-clip-text text-center text-[clamp(3.5rem,14vw,12.75rem)] font-semibold leading-[0.8] tracking-[-0.06em] text-transparent"
          >
            {f.wordmark}
          </p>
        </div>

        <div className="border-t border-white/10 px-8 py-6 text-center text-[13px] text-ink-muted sm:px-14">
          <p>{f.copyright}</p>
          {f.credit.visible && (
            <p className="mt-1 text-[12px] text-ink-muted/80">
              {f.credit.prefix}{" "}
              <a
                href={f.credit.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-ink-muted underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                {f.credit.label}
              </a>
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
