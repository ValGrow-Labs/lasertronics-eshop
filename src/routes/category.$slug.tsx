import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ProductCard } from "@/components/ProductCard";
import { ArrowChip, ctaPrimary, ctaSecondary } from "@/components/Cta";
import {
  getCategory,
  productsByCategory,
  registerLiveProducts,
  registerLiveCategories,
  useStoreCategories,
} from "@/data/products";
import { fetchCategoryProductsFn, fetchAllCategoriesFn } from "@/lib/server-products";
import { displayCategoryName, featuredOrder } from "@/lib/format";

export const Route = createFileRoute("/category/$slug")({
  loader: async ({ params }) => {
    let category = getCategory(params.slug);
    if (!category) {
      try {
        const liveCats = await fetchAllCategoriesFn();
        if (liveCats && liveCats.length > 0) {
          registerLiveCategories(liveCats);
          category = getCategory(params.slug);
        }
      } catch (err) {
        console.error("Failed to fetch live categories in /category loader:", err);
      }
    }
    if (!category) throw notFound();

    let live: any[] = [];
    try {
      const res = await fetchCategoryProductsFn({ data: params.slug });
      if (res && res.length > 0) {
        live = res;
        registerLiveProducts(res);
      }
    } catch (err) {
      console.error("Failed to load category products in loader:", err);
    }
    return { category, liveProducts: live };
  },
  head: ({ loaderData }) => {
    const name = loaderData?.category.name ?? "Category";
    const desc = loaderData?.category.description ?? "Browse LASERTRONICS PVT LTD products.";
    return {
      meta: [
        { title: `${name} | LASERTRONICS PVT LTD Sri Lanka` },
        { name: "description", content: desc },
        { property: "og:title", content: `${name} | LASERTRONICS PVT LTD` },
        { property: "og:description", content: desc },
      ],
    };
  },
  component: CategoryPage,
});

import { useMemo, useState } from "react";

const PAGE_SIZE = 32;

type Sort = "featured" | "price-asc" | "price-desc";

const fmt = (n: number) => n.toLocaleString("en-LK");

const wrap = "mx-auto max-w-[105rem] px-4 sm:px-6";

const roundButton =
  "grid size-12 shrink-0 place-items-center rounded-full bg-surface text-foreground shadow-soft ring-1 ring-foreground/[0.06] transition-transform duration-500 ease-[var(--ease-out-expo)] hover:scale-105 active:scale-95 disabled:pointer-events-none disabled:opacity-35";

/** Spans for the "Other categories" grid (6 columns on desktop) so no row is left with a hole. */
function tileSpan(index: number, total: number): string {
  const lastOdd = total % 2 === 1 && index === total - 1 ? "sm:col-span-2 lg:col-span-2" : "";
  const rest = total % 3;
  if (total === 1) return "sm:col-span-2 lg:col-span-6";
  if (rest === 2 && index < 2) return "lg:col-span-3";
  if (rest === 1 && index < 4) return "lg:col-span-3";
  return lastOdd || "lg:col-span-2";
}

function CategoryPage() {
  const { category, liveProducts } = Route.useLoaderData();
  useState(() => liveProducts && registerLiveProducts(liveProducts));
  const categories = useStoreCategories();
  const [sort, setSort] = useState<Sort>("featured");
  const [page, setPage] = useState<number>(1);

  const allCategoryProducts = useMemo(() => {
    const raw =
      liveProducts && liveProducts.length > 0
        ? liveProducts
        : productsByCategory(category.slug);
    return raw.filter((p) => (p.stock || 0) > 0);
  }, [liveProducts, category.slug]);

  const sortedProducts = useMemo(() => {
    let list = sort === "featured" ? featuredOrder(allCategoryProducts) : [...allCategoryProducts];
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    return list;
  }, [allCategoryProducts, sort]);

  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return sortedProducts.slice(start, start + PAGE_SIZE);
  }, [sortedProducts, currentPage]);

  const handleSortChange = (newSort: Sort) => {
    setSort(newSort);
    setPage(1);
  };

  const goToPage = (n: number) => {
    setPage(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const firstShown = sortedProducts.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const lastShown = Math.min(currentPage * PAGE_SIZE, sortedProducts.length);
  const name = displayCategoryName(category.name);
  const otherCategories = categories.filter((c) => c.slug !== category.slug);

  return (
    <SiteLayout>
      {/* Page header */}
      <header className={`${wrap} pt-10 sm:pt-14`}>
        <nav aria-label="Breadcrumb" className="animate-rise text-[13px] text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link to="/" className="transition-colors hover:text-foreground">
                Home
              </Link>
            </li>
            <li aria-hidden className="text-foreground/25">
              /
            </li>
            <li>
              <Link to="/shop" className="transition-colors hover:text-foreground">
                Shop
              </Link>
            </li>
            <li aria-hidden className="text-foreground/25">
              /
            </li>
            <li aria-current="page" className="text-foreground/80">
              {name}
            </li>
          </ol>
        </nav>

        <h1
          className="animate-rise mt-8 text-[clamp(2.75rem,6vw,5rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-foreground"
          style={{ animationDelay: "80ms" }}
        >
          {name}
        </h1>
        {category.description && (
          <p
            className="animate-rise mt-6 max-w-[48ch] text-lg leading-relaxed text-muted-foreground"
            style={{ animationDelay: "160ms" }}
          >
            {category.description}
          </p>
        )}
        <p className="animate-rise mt-5 text-[15px] text-muted-foreground" style={{ animationDelay: "200ms" }}>
          <span className="font-medium tabular text-foreground">{fmt(sortedProducts.length)}</span> items in stock
        </p>
      </header>

      <div className={`${wrap} pt-10 sm:pt-14`}>
        {/* Toolbar */}
        <div
          className="animate-rise flex flex-wrap items-center justify-between gap-x-6 gap-y-4"
          style={{ animationDelay: "260ms" }}
        >
          <p className="text-[15px] text-muted-foreground">
            {sortedProducts.length > PAGE_SIZE ? (
              <>
                Showing <span className="font-medium tabular text-foreground">{fmt(firstShown)}</span> to{" "}
                <span className="font-medium tabular text-foreground">{fmt(lastShown)}</span> of{" "}
                <span className="font-medium tabular text-foreground">{fmt(sortedProducts.length)}</span>
              </>
            ) : (
              <>
                Showing all <span className="font-medium tabular text-foreground">{fmt(sortedProducts.length)}</span>
              </>
            )}
          </p>

          <div className="flex items-center gap-3">
            <label htmlFor="category-sort" className="hidden text-[15px] text-muted-foreground sm:inline">
              Sort by
            </label>
            <div className="relative">
              <select
                id="category-sort"
                value={sort}
                onChange={(e) => handleSortChange(e.target.value as Sort)}
                className="h-11 cursor-pointer appearance-none rounded-full bg-surface pl-5 pr-11 text-[15px] font-medium text-foreground shadow-soft outline-none ring-1 ring-foreground/[0.06] transition-shadow focus:ring-2 focus:ring-ring/40"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price, low to high</option>
                <option value="price-desc">Price, high to low</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                strokeWidth={1.75}
                aria-hidden
              />
            </div>
          </div>
        </div>

        {/* Product grid */}
        {paginatedProducts.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            {paginatedProducts.map((p, idx) => (
              <div key={`${p.id || p.slug}-${idx}`} className="reveal">
                <ProductCard product={p} showCategory={false} />
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-[2rem] bg-surface px-8 py-24 text-center shadow-soft ring-1 ring-foreground/[0.04] sm:py-32">
            <h2 className="text-[clamp(1.75rem,3.5vw,2.75rem)] font-semibold leading-tight tracking-[-0.04em] text-foreground">
              Nothing on the shelf here today.
            </h2>
            <p className="mx-auto mt-5 max-w-[40ch] text-lg leading-relaxed text-muted-foreground">
              New stock arrives every week. Everything else is in the full catalogue.
            </p>
            <Link to="/shop" className={`${ctaPrimary} mt-10`}>
              Browse all products
              <ArrowChip />
            </Link>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-3 sm:mt-14">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => goToPage(Math.max(1, currentPage - 1))}
              aria-label="Previous page"
              className={roundButton}
            >
              <ChevronLeft className="size-5" strokeWidth={1.5} aria-hidden />
            </button>

            <p className="px-4 text-[15px] text-muted-foreground sm:hidden">
              Page <span className="font-medium tabular text-foreground">{currentPage}</span> of{" "}
              <span className="tabular">{fmt(totalPages)}</span>
            </p>

            <div className="hidden items-center gap-1.5 px-2 sm:flex">
              {[...Array(totalPages)].map((_, i) => {
                const pNum = i + 1;
                if (
                  totalPages > 6 &&
                  pNum !== 1 &&
                  pNum !== totalPages &&
                  Math.abs(pNum - currentPage) > 1
                ) {
                  if (pNum === 2 || pNum === totalPages - 1) {
                    return (
                      <span key={pNum} className="px-1.5 text-[15px] text-muted-foreground" aria-hidden>
                        ...
                      </span>
                    );
                  }
                  return null;
                }
                const isCurrent = currentPage === pNum;
                return (
                  <button
                    key={pNum}
                    type="button"
                    onClick={() => goToPage(pNum)}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`h-11 min-w-11 rounded-full px-3 text-[15px] font-medium tabular transition-colors duration-500 ease-[var(--ease-out-expo)] ${
                      isCurrent
                        ? "bg-foreground text-background shadow-soft"
                        : "text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground"
                    }`}
                  >
                    {fmt(pNum)}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => goToPage(Math.min(totalPages, currentPage + 1))}
              aria-label="Next page"
              className={roundButton}
            >
              <ChevronRight className="size-5" strokeWidth={1.5} aria-hidden />
            </button>
          </nav>
        )}

        {/* Other categories */}
        {otherCategories.length > 0 && (
          <section aria-labelledby="other-categories-heading" className="pt-20 sm:pt-28">
            <div className="reveal flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
              <h2
                id="other-categories-heading"
                className="text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-none tracking-[-0.045em] text-foreground"
              >
                Other categories.
              </h2>
              <Link to="/shop" className={ctaSecondary}>
                All products
              </Link>
            </div>

            <ul className="mt-14 grid gap-4 sm:mt-16 sm:grid-cols-2 lg:grid-cols-6">
              {otherCategories.map((c, i) => (
                <li key={c.slug} className={`reveal ${tileSpan(i, otherCategories.length)}`}>
                  <Link
                    to="/category/$slug"
                    params={{ slug: c.slug }}
                    className="group flex h-full min-h-[13rem] flex-col justify-between gap-10 rounded-[2rem] bg-surface p-8 ring-1 ring-foreground/[0.05] transition-[box-shadow,transform] duration-700 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:shadow-card sm:p-10"
                  >
                    <span className="flex items-start justify-between gap-6">
                      <span className="text-[1.75rem] font-semibold leading-tight tracking-[-0.03em] text-foreground">
                        {displayCategoryName(c.name)}
                      </span>
                      <span
                        className="grid size-11 shrink-0 place-items-center rounded-full bg-foreground/[0.05] text-foreground transition-[transform,background-color,color] duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:bg-foreground group-hover:text-background"
                        aria-hidden
                      >
                        <ArrowRight className="size-[18px] -rotate-45" strokeWidth={1.5} />
                      </span>
                    </span>
                    {c.tagline && (
                      <span className="block max-w-[32ch] text-[15px] leading-relaxed text-muted-foreground">
                        {c.tagline}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </SiteLayout>
  );
}
