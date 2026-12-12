import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Package, Plus, ShoppingBag } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ArrowChip, ctaPrimary } from "@/components/Cta";
import { formatLKR } from "@/data/products";
import { useCart, FREE_SHIPPING_THRESHOLD } from "@/lib/cart";
import { productSku } from "@/lib/format";
import { fmt } from "@/lib/site-content";
import { useSiteContent, siteContentFromMatches } from "@/lib/site-content-context";

export const Route = createFileRoute("/cart")({
  head: ({ matches }) => {
    const seo = siteContentFromMatches(matches as never).store.cart.seo;
    return {
      meta: [
        { title: seo.title },
        { name: "description", content: seo.description },
        { property: "og:title", content: seo.title },
        { property: "og:description", content: seo.description },
      ],
    };
  },
  component: CartPage,
});

const panelClass = "rounded-[2rem] bg-surface shadow-soft ring-1 ring-foreground/[0.04]";

const stepButton =
  "grid size-9 place-items-center rounded-full text-foreground transition-[background-color,transform] duration-500 ease-[var(--ease-out-expo)] hover:bg-foreground/[0.05] active:scale-90";

/** ctaAccent at the larger full-width h-14 size. */
const checkoutButton =
  "flex h-14 w-full items-center justify-center rounded-full bg-primary px-8 text-[16px] font-medium text-primary-foreground transition-[transform,background-color] duration-500 ease-[var(--ease-out-expo)] hover:bg-primary-dark active:scale-[0.98]";

function CartPage() {
  const { items, subtotal, shipping, total, setQty, remove } = useCart();
  const itemCount = items.reduce((n, i) => n + i.qty, 0);
  const { store } = useSiteContent();
  const t = store.cart;
  const common = store.common;

  if (items.length === 0) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-[105rem] px-4 pb-4 pt-10 sm:px-6 sm:pt-14">
          <div className={`animate-rise mx-auto max-w-3xl px-8 py-24 text-center sm:py-28 ${panelClass}`}>
            <span className="mx-auto grid size-20 place-items-center rounded-full bg-foreground/[0.04] text-foreground">
              <ShoppingBag className="size-8" strokeWidth={1.25} aria-hidden />
            </span>
            <h1 className="mt-10 text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-none tracking-[-0.045em] text-foreground">
              {t.emptyHeading}
            </h1>
            <p className="mx-auto mt-6 max-w-[40ch] text-lg leading-relaxed text-muted-foreground">
              {t.emptyText}
            </p>
            <Link to="/shop" className={`${ctaPrimary} mt-10`}>
              {common.browseShop}
              <ArrowChip />
            </Link>
          </div>
        </div>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <div className="mx-auto max-w-[105rem] px-4 pb-4 pt-10 sm:px-6 sm:pt-14">
        <div className="animate-rise">
          <h1 className="text-[clamp(2.75rem,6vw,5rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-foreground">
            {t.heading}
          </h1>
          <p className="mt-6 text-lg text-muted-foreground">
            {fmt(itemCount === 1 ? t.subtitleOne : t.subtitleMany, { count: itemCount })}
          </p>
        </div>

        <div className="mt-10 grid items-start gap-6 sm:mt-12 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-8">
          <ul
            className={`animate-rise px-6 sm:px-10 ${panelClass}`}
            style={{ animationDelay: "120ms" }}
            aria-label="Items in your cart"
          >
            {items.map(({ product, qty }) => {
              const sku = productSku(product.specs);
              return (
                <li
                  key={product.slug}
                  className="flex gap-5 border-t border-foreground/[0.06] py-8 first:border-t-0 sm:gap-8"
                >
                  <Link
                    to="/product/$slug"
                    params={{ slug: product.slug }}
                    className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-[1.25rem] bg-muted sm:size-28"
                    tabIndex={-1}
                    aria-hidden
                  >
                    {product.image ? (
                      <img
                        src={product.image}
                        alt=""
                        width={224}
                        height={224}
                        loading="lazy"
                        className="size-full object-contain p-3 mix-blend-multiply"
                      />
                    ) : (
                      <Package className="size-8 text-muted-foreground/50" strokeWidth={1.25} />
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col gap-5 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
                    <div className="min-w-0">
                      <Link
                        to="/product/$slug"
                        params={{ slug: product.slug }}
                        className="line-clamp-2 text-[17px] font-medium leading-snug tracking-tight text-foreground transition-colors duration-500 hover:text-primary"
                      >
                        {product.name}
                      </Link>
                      {sku && <p className="mt-1.5 font-mono text-[12px] text-muted-foreground">{sku}</p>}
                      <p className="mt-1.5 text-[13px] tabular text-muted-foreground">{fmt(t.each, { price: formatLKR(product.price) })}</p>
                      <button
                        type="button"
                        onClick={() => remove(product.slug)}
                        aria-label={`Remove ${product.name} from cart`}
                        className="mt-4 text-[13px] text-muted-foreground underline-offset-4 transition-colors duration-500 hover:text-foreground hover:underline"
                      >
                        {t.remove}
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-6 sm:flex-col sm:items-end sm:gap-4">
                      <p className="whitespace-nowrap text-lg font-semibold tabular tracking-tight text-foreground sm:order-last">
                        {formatLKR(product.price * qty)}
                      </p>
                      <div className="flex h-11 items-center rounded-full bg-surface p-1 ring-1 ring-foreground/10">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${product.name}`}
                          onClick={() => setQty(product.slug, qty - 1)}
                          className={stepButton}
                        >
                          <Minus className="size-3.5" strokeWidth={1.75} aria-hidden />
                        </button>
                        <span className="w-8 text-center text-[15px] font-semibold tabular text-foreground" aria-label="Quantity">
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${product.name}`}
                          onClick={() => setQty(product.slug, qty + 1)}
                          className={stepButton}
                        >
                          <Plus className="size-3.5" strokeWidth={1.75} aria-hidden />
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <aside
            className={`animate-rise p-8 sm:p-10 lg:sticky lg:top-28 ${panelClass}`}
            style={{ animationDelay: "200ms" }}
          >
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">{t.summary}</h2>
            <dl className="mt-8 space-y-4 text-[15px]">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{common.subtotal}</dt>
                <dd className="tabular text-foreground">{formatLKR(subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{common.delivery}</dt>
                <dd className="tabular text-foreground">
                  {shipping === 0 ? <span className="text-success">{common.free}</span> : formatLKR(shipping)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-foreground/[0.06] pt-6">
                <dt className="text-lg font-medium text-foreground">{common.total}</dt>
                <dd className="text-2xl font-semibold tabular tracking-tight text-foreground">{formatLKR(total)}</dd>
              </div>
            </dl>
            {subtotal < FREE_SHIPPING_THRESHOLD && (
              <p className="mt-6 rounded-2xl bg-foreground/[0.03] px-5 py-4 text-[13px] leading-relaxed text-muted-foreground">
                {(() => {
                  const parts = t.addMoreForFree.split("{amount}");
                  return parts.length === 2 ? (
                    <>
                      {parts[0]}
                      <span className="font-medium tabular text-foreground">{formatLKR(FREE_SHIPPING_THRESHOLD - subtotal)}</span>
                      {parts[1]}
                    </>
                  ) : (
                    t.addMoreForFree
                  );
                })()}
              </p>
            )}
            <Link to="/checkout" className={`${checkoutButton} mt-8`}>
              {t.checkoutButton}
            </Link>
            <Link
              to="/shop"
              className="mt-5 block text-center text-[15px] text-muted-foreground transition-colors duration-500 hover:text-foreground"
            >
              {common.continueShopping}
            </Link>
          </aside>
        </div>
      </div>
    </SiteLayout>
  );
}
