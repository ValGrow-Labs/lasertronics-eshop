import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Plus, Package } from "lucide-react";
import { formatLKR, getCategory, type Product } from "@/data/products";
import { useCart } from "@/lib/cart";
import { displayCategoryName, productSku } from "@/lib/format";
import { flyToCart } from "@/lib/fly-to-cart";
import { announceAdded } from "@/lib/cart-added";
import { fmt } from "@/lib/site-content";
import { useSiteContent } from "@/lib/site-content-context";

export function ProductCard({ product, showCategory = true }: { product: Product; showCategory?: boolean }) {
  const { add } = useCart();
  const card = useSiteContent().store.productCard;
  const imageWellRef = useRef<HTMLAnchorElement>(null);
  const [imgError, setImgError] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  const category = getCategory(product.category);
  const sku = productSku(product.specs);
  const lowStock = product.stock > 0 && product.stock <= 10;

  const discountPercent =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : null;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    add(product.slug, 1, product);
    flyToCart(imageWellRef.current);
    setIsAdded(true);
    window.setTimeout(() => setIsAdded(false), 1600);
    announceAdded({ name: product.name, image: product.image, price: product.price, qty: 1 });
  };

  return (
    <article className="group relative flex h-full flex-col rounded-[1.75rem] bg-surface p-2 ring-1 ring-foreground/[0.05] transition-[box-shadow,transform] duration-700 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:shadow-card">
      <Link
        ref={imageWellRef}
        to="/product/$slug"
        params={{ slug: product.slug }}
        className="relative block aspect-square overflow-hidden rounded-[1.35rem] bg-muted"
        tabIndex={-1}
        aria-hidden
      >
        {imgError || !product.image ? (
          <span className="grid size-full place-items-center text-muted-foreground/50">
            <Package className="size-10" strokeWidth={1} />
          </span>
        ) : (
          <img
            src={product.image}
            alt=""
            width={480}
            height={480}
            loading="lazy"
            onError={() => setImgError(true)}
            className="size-full object-contain mix-blend-multiply transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
          />
        )}
        {product.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-surface/90 px-2.5 py-1 text-[11px] font-medium text-foreground shadow-soft">
            {product.badge}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col px-3 pb-3 pt-4">
        {showCategory && (
          <p className="truncate text-[12px] text-muted-foreground">
            {displayCategoryName(category?.name || product.category)}
          </p>
        )}

        <h3 className="mt-1 line-clamp-2 min-h-[2.75rem] text-[15px] font-medium leading-snug tracking-tight text-foreground">
          <Link
            to="/product/$slug"
            params={{ slug: product.slug }}
            className="after:absolute after:inset-0 after:rounded-[1.75rem] after:content-[''] focus-visible:outline-none"
          >
            {product.name}
          </Link>
        </h3>

        {sku && <p className="mt-1 truncate font-mono text-[11px] text-muted-foreground/80">{sku}</p>}

        <div className="mt-auto flex items-end justify-between gap-2 pt-5">
          <div className="min-w-0">
            <p className="text-[17px] font-semibold tabular tracking-tight text-foreground">{formatLKR(product.price)}</p>
            <p className="mt-0.5 h-4 text-[12px]">
              {discountPercent ? (
                <>
                  <span className="text-muted-foreground line-through">{formatLKR(product.oldPrice!)}</span>
                  <span className="ml-1.5 font-medium text-destructive">-{discountPercent}%</span>
                </>
              ) : lowStock ? (
                <span className="font-medium text-warning">{fmt(card.lowStock, { stock: product.stock })}</span>
              ) : null}
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            aria-label={fmt(isAdded ? card.addedAria : card.addAria, { name: product.name })}
            className={`group/add relative z-10 grid size-10 shrink-0 place-items-center rounded-full transition-[transform,background-color,color] duration-500 ease-[var(--ease-out-expo)] active:scale-90 ${
              isAdded
                ? "bg-success text-white"
                : "bg-foreground/[0.05] text-foreground hover:bg-primary hover:text-primary-foreground"
            }`}
          >
            {isAdded ? (
              <Check className="size-4 animate-[badge-pop_0.6s_var(--ease-out-expo)]" strokeWidth={2.25} />
            ) : (
              <Plus className="size-[18px] transition-transform duration-500 group-hover/add:rotate-90" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
