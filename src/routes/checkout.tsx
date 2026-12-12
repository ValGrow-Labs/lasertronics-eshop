import { useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Banknote, Check, CreditCard, Landmark, Package, ShoppingBag, WifiOff, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ArrowChip, ctaPrimary } from "@/components/Cta";
import { formatLKR } from "@/data/products";
import { useCart, FREE_SHIPPING_THRESHOLD } from "@/lib/cart";
import { usePWA } from "@/hooks/usePWA";
import { createOrderFn } from "@/lib/catalog-store";
import { fmt } from "@/lib/site-content";
import { useSiteContent, siteContentFromMatches } from "@/lib/site-content-context";

export const Route = createFileRoute("/checkout")({
  head: ({ matches }) => {
    const seo = siteContentFromMatches(matches as never).store.checkout.seo;
    return {
      meta: [
        { title: seo.title },
        { name: "description", content: seo.description },
        { property: "og:title", content: seo.title },
        { property: "og:description", content: seo.description },
      ],
    };
  },
  component: CheckoutPage,
});

const fields = [
  { id: "name", type: "text", autoComplete: "name" },
  { id: "email", type: "email", autoComplete: "email" },
  { id: "phone", type: "tel", autoComplete: "tel" },
  { id: "address", type: "text", autoComplete: "street-address" },
  { id: "city", type: "text", autoComplete: "address-level2" },
  { id: "postal", type: "text", autoComplete: "postal-code" },
];

/** Fields that take the full row in the two-column form grid. */
const WIDE_FIELDS = new Set(["name", "address"]);

/** Splits an editable text around one {slot} so that part can be styled. */
function withSlot(template: string, slot: string, node: React.ReactNode) {
  const parts = template.split(slot);
  if (parts.length !== 2) return template;
  return (
    <>
      {parts[0]}
      {node}
      {parts[1]}
    </>
  );
}

type PaymentMethod = "cod" | "bank" | "card";

const paymentOptions: { id: PaymentMethod; icon: LucideIcon }[] = [
  { id: "cod", icon: Banknote },
  { id: "bank", icon: Landmark },
  { id: "card", icon: CreditCard },
];

const inputClass =
  "mt-2 h-12 w-full rounded-2xl bg-surface px-4 text-[15px] text-foreground outline-none ring-1 ring-foreground/10 transition-shadow duration-500 ease-[var(--ease-out-expo)] placeholder:text-muted-foreground/60 hover:ring-foreground/20 focus:ring-2 focus:ring-ring/40 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-destructive/50";

const panelClass = "rounded-[2rem] bg-surface shadow-soft ring-1 ring-foreground/[0.04]";

/** ctaAccent at the larger full-width h-14 size. */
const placeOrderButton =
  "flex h-14 w-full items-center justify-center gap-2 rounded-full bg-primary px-8 text-[16px] font-medium text-primary-foreground transition-[transform,background-color] duration-500 ease-[var(--ease-out-expo)] hover:bg-primary-dark active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-foreground/[0.08] disabled:text-muted-foreground disabled:active:scale-100";

const pageWrap = "mx-auto max-w-[105rem] px-4 pb-4 pt-10 sm:px-6 sm:pt-14";

function CheckoutPage() {
  const { isOnline } = usePWA();
  const { store } = useSiteContent();
  const c = store.checkout;
  const common = store.common;
  const thresholdText = `LKR ${FREE_SHIPPING_THRESHOLD.toLocaleString("en-LK")}`;
  const fieldDefs = fields.map((f) => ({ ...f, ...c.fields[f.id as keyof typeof c.fields] }));
  const paymentList = paymentOptions.map((o) => ({ ...o, ...c.payment[o.id] }));
  const { items, subtotal, shipping, total, clear } = useCart();
  const [placed, setPlaced] = useState(false);
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string>("");
  const [confirmedTotal, setConfirmedTotal] = useState<number>(0);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postal: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const focusedInvalid = useRef(false);

  const handleInvalid = (e: React.InvalidEvent<HTMLInputElement>, id: string, label: string) => {
    e.preventDefault();
    const v = e.currentTarget.validity;
    const message = v.valueMissing
      ? fmt(c.validation.missing, { field: label.toLowerCase() })
      : v.typeMismatch
        ? fmt(c.validation.invalid, { field: label.toLowerCase() })
        : e.currentTarget.validationMessage;
    setErrors((prev) => ({ ...prev, [id]: message }));
    // Invalid events fire in DOM order during submit; focus the first one only.
    if (!focusedInvalid.current) {
      focusedInvalid.current = true;
      e.currentTarget.focus();
      requestAnimationFrame(() => {
        focusedInvalid.current = false;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || isSubmitting) return;

    try {
      setIsSubmitting(true);
      const orderItems = items.map((it) => ({
        sku: it.product.specs?.find((s) => s.label === "SKU")?.value || it.product.slug,
        slug: it.product.slug,
        name: it.product.name,
        price: it.product.price,
        quantity: it.qty,
        image: it.product.image,
      }));

      const res = await createOrderFn({
        data: {
          customer: formData,
          items: orderItems,
          subtotal,
          shipping,
          total,
          paymentMethod: payment,
        },
      });

      setConfirmedOrderId(res.id);
      setConfirmedTotal(total);
      clear();
      setPlaced(true);
      toast.success(fmt(c.toastSuccess, { id: res.id }));
    } catch (err: unknown) {
      console.error("Order submission error:", err);
      toast.error(err instanceof Error ? err.message : c.toastFail);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (placed) {
    return (
      <SiteLayout>
        <div className={pageWrap}>
          <div className={`animate-rise mx-auto max-w-3xl px-8 py-20 text-center sm:px-14 sm:py-24 ${panelClass}`}>
            <span className="relative mx-auto grid size-24 place-items-center text-success" aria-hidden>
              <span className="absolute inset-0 rounded-full bg-success/15 animate-[success-ripple_1.6s_var(--ease-out-expo)_0.9s_both]" />
              <svg viewBox="0 0 52 52" className="relative size-24">
                <circle
                  cx="26"
                  cy="26"
                  r="24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  pathLength={1}
                  className="[stroke-dasharray:1] animate-[draw-stroke_0.8s_var(--ease-out-expo)_0.15s_both]"
                />
                <path
                  d="M15 27 l7.5 7.5 L37 19"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={1}
                  className="[stroke-dasharray:1] animate-[draw-stroke_0.55s_var(--ease-out-expo)_0.75s_both]"
                />
              </svg>
            </span>
            <h1 className="mt-10 text-[clamp(2.5rem,6vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-foreground">
              {c.confirmation.heading}
            </h1>
            {confirmedOrderId && (
              <p className="mt-6 text-[15px] text-muted-foreground">
                {withSlot(c.confirmation.orderNumber, "{id}", <span className="font-mono text-foreground">{confirmedOrderId}</span>)}
              </p>
            )}

            <p className="mx-auto mt-6 max-w-[44ch] text-lg leading-relaxed text-muted-foreground">
              {withSlot(
                fmt(c.confirmation.thanks, { name: formData.name || "customer" }),
                "{amount}",
                <span className="font-semibold tabular text-foreground">{formatLKR(confirmedTotal)}</span>,
              )}
            </p>

            <dl className="mx-auto mt-12 max-w-md rounded-[1.5rem] bg-foreground/[0.03] px-6 py-2 text-left text-[15px]">
              <div className="flex justify-between gap-6 py-4">
                <dt className="shrink-0 text-muted-foreground">{c.confirmation.phoneLabel}</dt>
                <dd className="text-right tabular text-foreground">{formData.phone}</dd>
              </div>
              <div className="flex justify-between gap-6 border-t border-foreground/[0.06] py-4">
                <dt className="shrink-0 text-muted-foreground">{c.confirmation.deliverTo}</dt>
                <dd className="min-w-0 break-words text-right text-foreground">
                  {formData.address}, {formData.city}
                </dd>
              </div>
            </dl>
            <p className="mt-6 text-[15px] text-muted-foreground">{c.confirmation.callNote}</p>

            <Link to="/shop" className={`${ctaPrimary} mt-10`}>
              {common.continueShopping}
              <ArrowChip />
            </Link>
          </div>
        </div>
      </SiteLayout>
    );
  }

  if (items.length === 0) {
    return (
      <SiteLayout>
        <div className={pageWrap}>
          <div className={`animate-rise mx-auto max-w-3xl px-8 py-24 text-center sm:py-28 ${panelClass}`}>
            <span className="mx-auto grid size-20 place-items-center rounded-full bg-foreground/[0.04] text-foreground">
              <ShoppingBag className="size-8" strokeWidth={1.25} aria-hidden />
            </span>
            <h1 className="mt-10 text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-none tracking-[-0.045em] text-foreground">
              {c.empty.heading}
            </h1>
            <p className="mx-auto mt-6 max-w-[40ch] text-lg leading-relaxed text-muted-foreground">
              {c.empty.text}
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
      <div className={pageWrap}>
        <div className="animate-rise">
          <h1 className="text-[clamp(2.75rem,6vw,5rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-foreground">
            {c.heading}
          </h1>
          <p className="mt-6 max-w-[44ch] text-lg leading-relaxed text-muted-foreground">
            {fmt(c.intro, { threshold: thresholdText })}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-10 grid items-start gap-6 sm:mt-12 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-8"
        >
          <div className="space-y-6">
            <section
              aria-labelledby="delivery-heading"
              className={`animate-rise p-8 sm:p-10 ${panelClass}`}
              style={{ animationDelay: "120ms" }}
            >
              <h2 id="delivery-heading" className="text-2xl font-semibold tracking-tight text-foreground">
                {c.deliveryDetails}
              </h2>
              <div className="mt-8 grid gap-x-4 gap-y-6 sm:grid-cols-2">
                {fieldDefs.map((f) => {
                  const error = errors[f.id];
                  const errorId = `checkout-${f.id}-error`;
                  return (
                    <label key={f.id} className={`block min-w-0 ${WIDE_FIELDS.has(f.id) ? "sm:col-span-2" : ""}`}>
                      <span className="text-[13px] font-medium text-foreground">{f.label}</span>
                      <input
                        required
                        type={f.type}
                        placeholder={f.placeholder}
                        value={formData[f.id as keyof typeof formData]}
                        onChange={(e) => {
                          setFormData((prev) => ({ ...prev, [f.id]: e.target.value }));
                          if (errors[f.id])
                            setErrors((prev) => {
                              const next = { ...prev };
                              delete next[f.id];
                              return next;
                            });
                        }}
                        onInvalid={(e) => handleInvalid(e, f.id, f.label)}
                        autoComplete={f.autoComplete}
                        aria-invalid={error ? true : undefined}
                        aria-describedby={error ? errorId : undefined}
                        className={`${inputClass} ${f.type === "tel" || f.id === "postal" ? "tabular" : ""}`}
                      />
                      {error && (
                        <span id={errorId} className="mt-2 block text-[13px] text-destructive">
                          {error}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </section>

            <section
              aria-labelledby="payment-heading"
              className={`reveal p-8 sm:p-10 ${panelClass}`}
            >
              <h2 id="payment-heading" className="text-2xl font-semibold tracking-tight text-foreground">
                {c.paymentMethod}
              </h2>
              <div className="mt-8 space-y-3" role="radiogroup" aria-labelledby="payment-heading">
                {paymentList.map((o) => {
                  const selected = payment === o.id;
                  const Icon = o.icon;
                  return (
                    <label
                      key={o.id}
                      className={`flex cursor-pointer items-center gap-4 rounded-[1.5rem] bg-surface p-5 transition-[box-shadow,background-color] duration-500 ease-[var(--ease-out-expo)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring sm:p-6 ${
                        selected ? "ring-2 ring-primary" : "ring-1 ring-foreground/10 hover:bg-foreground/[0.02] hover:ring-foreground/20"
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={o.id}
                        checked={selected}
                        onChange={() => setPayment(o.id)}
                        className="sr-only"
                      />
                      <span
                        className={`hidden size-12 shrink-0 place-items-center rounded-full transition-colors duration-500 sm:grid ${
                          selected ? "bg-primary/10 text-primary" : "bg-foreground/[0.04] text-foreground"
                        }`}
                        aria-hidden
                      >
                        <Icon className="size-5" strokeWidth={1.5} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[16px] font-medium tracking-tight text-foreground">{o.label}</span>
                        <span className="mt-1 block text-[14px] leading-relaxed text-muted-foreground">{o.note}</span>
                      </span>
                      <span
                        className={`grid size-6 shrink-0 place-items-center rounded-full transition-colors duration-500 ${
                          selected ? "bg-primary text-primary-foreground" : "ring-1 ring-foreground/20"
                        }`}
                        aria-hidden
                      >
                        {selected && <Check className="size-3.5" strokeWidth={2.5} />}
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>
          </div>

          <aside
            className={`animate-rise p-8 sm:p-10 lg:sticky lg:top-28 ${panelClass}`}
            style={{ animationDelay: "200ms" }}
          >
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">{c.yourOrder}</h2>
            <ul className="mt-8 space-y-5">
              {items.map(({ product, qty }) => (
                <li key={product.slug} className="flex items-center gap-4">
                  <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-muted">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt=""
                        width={128}
                        height={128}
                        loading="lazy"
                        className="size-full object-contain p-2 mix-blend-multiply"
                      />
                    ) : (
                      <Package className="size-6 text-muted-foreground/50" strokeWidth={1.25} aria-hidden />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-[15px] font-medium leading-snug tracking-tight text-foreground">
                      {product.name}
                    </span>
                    <span className="mt-1 block text-[13px] text-muted-foreground">
                      {fmt(c.qty, { qty })}
                    </span>
                  </span>
                  <span className="shrink-0 whitespace-nowrap text-[15px] font-medium tabular text-foreground">
                    {formatLKR(product.price * qty)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-8 space-y-4 border-t border-foreground/[0.06] pt-8 text-[15px]">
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

            {!isOnline && (
              <p className="mt-6 flex items-start gap-3 rounded-2xl bg-foreground/[0.04] px-5 py-4 text-[14px] text-foreground">
                <WifiOff className="mt-0.5 size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} aria-hidden />
                <span>{c.offlineNote}</span>
              </p>
            )}

            <button type="submit" disabled={!isOnline || isSubmitting} className={`${placeOrderButton} mt-8`}>
              {!isOnline ? c.offlineButton : isSubmitting ? c.placing : c.placeOrder}
            </button>
            <p className="mt-4 text-center text-[13px] text-muted-foreground">
              {c.callNote}
            </p>
          </aside>
        </form>
      </div>
    </SiteLayout>
  );
}
