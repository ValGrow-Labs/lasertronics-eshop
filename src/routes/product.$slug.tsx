import { useRef, useState } from "react";
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { Check, ChevronRight, Minus, Package, Phone, Plus, Store, Truck } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ProductCard } from "@/components/ProductCard";
import { ctaSecondary } from "@/components/Cta";
import { formatLKR, getCategory, getProduct, registerLiveProducts, relatedProducts } from "@/data/products";
import { fetchProductBySlugOrSkuFn } from "@/lib/server-products";
import { useCart, FREE_SHIPPING_THRESHOLD } from "@/lib/cart";
import { displayCategoryName, productSku } from "@/lib/format";
import { flyToCart } from "@/lib/fly-to-cart";
import { announceAdded } from "@/lib/cart-added";
import { fmt } from "@/lib/site-content";
import { useSiteContent, siteContentFromMatches } from "@/lib/site-content-context";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ params }) => {
    let product = null;
    try {
      const live = await fetchProductBySlugOrSkuFn({ data: params.slug });
      if (live) {
        registerLiveProducts([live]);
        product = live;
      }
    } catch (err) {
      console.error("Failed to load product by slug/SKU from ERP:", err);
    }

    if (!product) {
      product = getProduct(params.slug);
    }

    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData, matches }) => {
    const seo = siteContentFromMatches(matches as never).store.product.seo;
    const p = loaderData?.product;
    const title = p ? fmt(seo.titleTemplate, { name: p.name }) : seo.fallbackTitle;
    const desc = p?.blurb ?? seo.fallbackDescription;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
      ],
    };
  },
  component: ProductPage,
});

/** Spec rows that are shown elsewhere on the page (SKU under the title, availability as the stock line). */
const HIDDEN_SPEC_LABELS = new Set(["SKU", "AVAILABILITY"]);

/** Full-width shopping buttons: the ctaAccent / ctaSecondary shape at the larger h-14 size. */
const bigButton =
  "inline-flex h-14 w-full items-center justify-center gap-2 rounded-full px-8 text-[16px] font-medium transition-[transform,background-color] duration-500 ease-[var(--ease-out-expo)] active:scale-[0.98]";

const panelClass = "rounded-[2rem] bg-surface p-8 shadow-soft ring-1 ring-foreground/[0.04] sm:p-10";

const stepButton =
  "grid size-12 place-items-center rounded-full text-foreground transition-[background-color,transform] duration-500 ease-[var(--ease-out-expo)] hover:bg-foreground/[0.05] active:scale-90";

const deliveryIcon = "grid size-11 shrink-0 place-items-center rounded-full bg-foreground/[0.04] text-foreground";

function ProductPage() {
  const { product } = Route.useLoaderData();
  useState(() => registerLiveProducts([product]));
  const category = getCategory(product.category);
  const related = relatedProducts(product);
  const { add } = useCart();
  const navigate = useNavigate();
  const { store } = useSiteContent();
  const t = store.product;
  const common = store.common;
  const thresholdText = `LKR ${FREE_SHIPPING_THRESHOLD.toLocaleString("en-LK")}`;
  const [qty, setQty] = useState(1);
  const [imgError, setImgError] = useState(false);
  const [addedNotice, setAddedNotice] = useState(false);
  const imageStageRef = useRef<HTMLDivElement>(null);

  const sku = productSku(product.specs);
  const specs = product.specs.filter(
    (s: { label: string; value: string }) => !HIDDEN_SPEC_LABELS.has(s.label.toUpperCase()) && s.value && s.value.trim().toUpperCase() !== "DUMMY",
  );
  const categoryName = displayCategoryName(category?.name || product.category);
  const stock = product.stock ?? 0;

  const discountPercent =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : null;

  const handleAddToCart = () => {
    add(product.slug, qty, product);
    flyToCart(imageStageRef.current);
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2000);
    announceAdded({ name: product.name, image: product.image, price: product.price, qty });
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-[105rem] px-4 pb-6 pt-10 sm:px-6 sm:pt-14">
        <nav
          aria-label="Breadcrumb"
          className="animate-rise flex flex-wrap items-center gap-1.5 text-[13px] text-muted-foreground"
        >
          <Link to="/" className="transition-colors duration-500 hover:text-foreground">
            {common.home}
          </Link>
          <ChevronRight className="size-3.5 text-muted-foreground/50" strokeWidth={1.75} aria-hidden />
          <Link to="/shop" className="transition-colors duration-500 hover:text-foreground">
            {common.shop}
          </Link>
          {category && (
            <>
              <ChevronRight className="size-3.5 text-muted-foreground/50" strokeWidth={1.75} aria-hidden />
              <Link
                to="/category/$slug"
                params={{ slug: category.slug }}
                className="transition-colors duration-500 hover:text-foreground"
              >
                {categoryName}
              </Link>
            </>
          )}
        </nav>

        <div className="mt-8 grid items-center gap-10 sm:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          {/* Image stage */}
          <div className="animate-rise" style={{ animationDelay: "80ms" }}>
            <div className="rounded-[2.5rem] bg-foreground/[0.035] p-2 ring-1 ring-foreground/[0.05]">
              <div ref={imageStageRef} className="relative aspect-square overflow-hidden rounded-[calc(2.5rem-0.5rem)] bg-muted shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)]">
                {imgError || !product.image ? (
                  <div className="grid size-full place-items-center text-muted-foreground/40">
                    <Package className="size-20" strokeWidth={1} aria-hidden />
                  </div>
                ) : (
                  <img
                    src={product.image}
                    alt={product.name}
                    width={800}
                    height={800}
                    onError={() => setImgError(true)}
                    className="size-full object-contain p-8 mix-blend-multiply sm:p-12"
                  />
                )}
                {product.badge && (
                  <span className="absolute left-5 top-5 rounded-full bg-surface/90 px-3.5 py-1.5 text-[13px] font-medium text-foreground shadow-soft sm:left-6 sm:top-6">
                    {product.badge}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="min-w-0">
            <div className="animate-rise" style={{ animationDelay: "160ms" }}>
              {category && (
                <Link
                  to="/category/$slug"
                  params={{ slug: category.slug }}
                  className="text-[15px] text-muted-foreground transition-colors duration-500 hover:text-foreground"
                >
                  {categoryName}
                </Link>
              )}
              <h1 className="mt-3 text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-foreground [overflow-wrap:anywhere]">
                {product.name}
              </h1>
              {sku && <p className="mt-4 font-mono text-[13px] text-muted-foreground">{fmt(t.skuLabel, { sku })}</p>}

              <div className="mt-10 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="text-3xl font-semibold tabular tracking-tight text-foreground sm:text-4xl">
                  {formatLKR(product.price)}
                </span>
                {discountPercent && (
                  <>
                    <span className="text-lg tabular text-muted-foreground line-through">{formatLKR(product.oldPrice!)}</span>
                    <span className="text-[15px] font-medium text-destructive">-{discountPercent}%</span>
                  </>
                )}
              </div>

              <p className="mt-3 text-[15px]">
                {stock > 0 ? (
                  stock <= 10 ? (
                    <span className="font-medium text-warning">
                      {fmt(t.lowStock, { stock })}
                    </span>
                  ) : (
                    <span className="text-success">{t.inStock}</span>
                  )
                ) : (
                  <span className="text-muted-foreground">{t.outOfStock}</span>
                )}
              </p>
            </div>

            {/* Quantity and actions */}
            <div className="animate-rise mt-10" style={{ animationDelay: "240ms" }}>
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <label htmlFor="product-qty" className="text-[13px] font-medium text-foreground">
                  {t.quantityLabel}
                </label>
                {qty > 1 && (
                  <span className="text-[13px] text-muted-foreground">
                    {t.subtotalLabel} <span className="font-medium tabular text-foreground">{formatLKR(product.price * qty)}</span>
                  </span>
                )}
              </div>
              <div className="mt-3 flex gap-3">
                <div className="flex h-14 shrink-0 items-center rounded-full bg-surface p-1 ring-1 ring-foreground/10">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className={stepButton}
                  >
                    <Minus className="size-4" strokeWidth={1.75} aria-hidden />
                  </button>
                  <output
                    id="product-qty"
                    aria-live="polite"
                    className="w-8 text-center text-[16px] font-semibold tabular text-foreground"
                  >
                    {qty}
                  </output>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => q + 1)}
                    className={stepButton}
                  >
                    <Plus className="size-4" strokeWidth={1.75} aria-hidden />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`${bigButton} min-w-0 flex-1 !px-5 ${
                    addedNotice ? "bg-success text-white" : "bg-primary text-primary-foreground hover:bg-primary-dark"
                  }`}
                >
                  {addedNotice && <Check className="size-[18px] animate-[badge-pop_0.6s_var(--ease-out-expo)]" strokeWidth={2} aria-hidden />}
                  <span aria-live="polite">{addedNotice ? t.addedToCart : t.addToCart}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  add(product.slug, qty, product);
                  flyToCart(imageStageRef.current);
                  window.setTimeout(() => navigate({ to: "/checkout" }), 650);
                }}
                className={`${bigButton} mt-3 text-foreground ring-1 ring-foreground/10 hover:bg-foreground/[0.04]`}
              >
                {t.buyNow}
              </button>
            </div>

            {/* Description */}
            {product.blurb && (
              <div className="reveal mt-10">
                <h2 className="text-2xl font-semibold tracking-tight text-foreground">{t.overviewTitle}</h2>
                <p className="mt-4 max-w-[60ch] text-[17px] leading-relaxed text-muted-foreground">{product.blurb}</p>
              </div>
            )}

          </div>
        </div>

        {/* Specs and delivery, side by side under the fold */}
        <div className="mt-6 grid items-start gap-4 sm:mt-8 lg:grid-cols-2">
            {/* Specs */}
            {specs.length > 0 && (
              <div className={`reveal ${panelClass}`}>
                <h2 className="text-2xl font-semibold tracking-tight text-foreground">{t.specsTitle}</h2>
                <dl className="mt-6 text-[15px]">
                  {specs.map((s: { label: string; value: string }) => (
                    <div
                      key={s.label}
                      className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] gap-6 border-t border-foreground/[0.06] py-4 first:border-t-0 first:pt-0 last:pb-0"
                    >
                      <dt className="text-muted-foreground">{s.label}</dt>
                      <dd className="break-words tabular text-foreground">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {/* Delivery */}
            <div className={`reveal ${specs.length > 0 ? "" : "lg:col-span-2"} ${panelClass}`} style={{ ["--reveal-delay" as string]: "90ms" }}>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">{t.deliveryTitle}</h2>
              <ul className="mt-8 space-y-7">
                <li className="flex gap-4">
                  <span className={deliveryIcon}>
                    <Truck className="size-5" strokeWidth={1.5} aria-hidden />
                  </span>
                  <span className="pt-0.5">
                    <span className="block text-[15px] font-medium text-foreground">{t.deliveryHeading}</span>
                    <span className="mt-1 block text-[15px] leading-relaxed text-muted-foreground">
                      {fmt(t.deliveryText, { threshold: thresholdText })}
                    </span>
                  </span>
                </li>
                <li className="flex gap-4">
                  <span className={deliveryIcon}>
                    <Store className="size-5" strokeWidth={1.5} aria-hidden />
                  </span>
                  <span className="pt-0.5">
                    <span className="block text-[15px] font-medium text-foreground">{t.pickupHeading}</span>
                    <span className="mt-1 block text-[15px] leading-relaxed text-muted-foreground">
                      {t.pickupText}
                    </span>
                  </span>
                </li>
                <li className="flex gap-4">
                  <span className={deliveryIcon}>
                    <Phone className="size-5" strokeWidth={1.5} aria-hidden />
                  </span>
                  <span className="pt-0.5">
                    <span className="block text-[15px] font-medium text-foreground">{t.questionsTitle}</span>
                    <a
                      href={t.phoneHref}
                      className="mt-1 block text-[15px] tabular text-muted-foreground transition-colors duration-500 hover:text-primary"
                    >
                      {t.phoneLabel}
                    </a>
                  </span>
                </li>
              </ul>
            </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <section className="pt-20 sm:pt-28" aria-labelledby="related-heading">
            <div className="reveal flex flex-wrap items-end justify-between gap-6">
              <h2
                id="related-heading"
                className="max-w-[18ch] text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-none tracking-[-0.045em] text-foreground"
              >
                {fmt(t.moreIn, { category: categoryName || t.fallbackCategory })}
              </h2>
              {category && (
                <Link to="/category/$slug" params={{ slug: category.slug }} className={ctaSecondary}>
                  {t.seeAll}
                </Link>
              )}
            </div>

            <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {related.map((p, idx) => (
                <div key={`${p.slug}-${idx}`} className="reveal">
                  <ProductCard product={p} showCategory={false} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </SiteLayout>
  );
}
