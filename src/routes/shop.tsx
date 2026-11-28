import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpDown, ChevronLeft, ChevronRight, Search, Wallet, X } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ProductCard } from "@/components/ProductCard";
import { MenuSelect, SegmentedControl } from "@/components/shop/FilterControls";
import { ctaSecondary } from "@/components/Cta";
import {
  products as defaultFallbackProducts,
  registerLiveProducts,
  registerLiveCategories,
  useStoreCategories,
} from "@/data/products";
import { fetchAllProductsFn, fetchAllCategoriesFn } from "@/lib/server-products";
import { displayCategoryName, featuredOrder } from "@/lib/format";

type Sort = "featured" | "price-asc" | "price-desc";

type ShopSearch = {
  q?: string | undefined;
  category?: string | undefined;
  sort?: Sort | undefined;
  priceRange?: string | undefined;
};

const SORTS: Sort[] = ["featured", "price-asc", "price-desc"];

export const Route = createFileRoute("/shop")({
  validateSearch: (search: Record<string, unknown>): ShopSearch => ({
    q: typeof search["q"] === "string" ? search["q"] : undefined,
    category: typeof search["category"] === "string" ? search["category"] : undefined,
    sort: SORTS.includes(search["sort"] as Sort) ? (search["sort"] as Sort) : undefined,
    priceRange: typeof search["priceRange"] === "string" ? search["priceRange"] : undefined,
  }),
  loader: async () => {
    try {
      const [live, liveCats] = await Promise.all([
        fetchAllProductsFn().catch(() => null),
        fetchAllCategoriesFn().catch(() => null),
      ]);
      if (liveCats && liveCats.length > 0) {
        registerLiveCategories(liveCats);
      }
      if (live && live.length > 0) {
        registerLiveProducts(live);
        return { liveProducts: live };
      }
    } catch (err) {
      console.error("Failed to fetch live products in /shop loader:", err);
    }
    return { liveProducts: defaultFallbackProducts };
  },
  head: () => ({
    meta: [
      { title: "All Products | LASERTRONICS PVT LTD Sri Lanka" },
      {
        name: "description",
        content:
          "Browse LASERTRONICS PVT LTD genuine live inventory: mobile accessories, components, TV accessories, IoT boards and repair kits with live LKR pricing and stock.",
      },
      { property: "og:title", content: "All Products | LASERTRONICS PVT LTD" },
      {
        property: "og:description",
        content: "The full LASERTRONICS PVT LTD electronics, components, and tools catalogue.",
      },
    ],
  }),
  component: ShopPage,
});

const PAGE_SIZE = 32;

const PRICE_BUCKETS = [
  { id: "all", label: "Any price", min: 0, max: Infinity },
  { id: "under-1k", label: "Under LKR 1,000", min: 0, max: 1000 },
  { id: "1k-5k", label: "LKR 1,000 to 5,000", min: 1000, max: 5000 },
  { id: "5k-15k", label: "LKR 5,000 to 15,000", min: 5000, max: 15000 },
  { id: "over-15k", label: "Over LKR 15,000", min: 15000, max: Infinity },
];

const DEFAULT_BUCKET = PRICE_BUCKETS[0]!;

const fmt = (n: number) => n.toLocaleString("en-LK");

const wrap = "mx-auto max-w-[105rem] px-4 sm:px-6";

const roundButton =
  "grid size-12 shrink-0 place-items-center rounded-full bg-surface text-foreground shadow-soft ring-1 ring-foreground/[0.06] transition-transform duration-500 ease-[var(--ease-out-expo)] hover:scale-105 active:scale-95 disabled:pointer-events-none disabled:opacity-35";


function ShopPage() {
  const { liveProducts } = Route.useLoaderData();
  // Loaders only run on the server for a direct visit; register in the browser too, once per mount.
  useState(() => liveProducts && registerLiveProducts(liveProducts));
  const searchParams = Route.useSearch();
  const categories = useStoreCategories();

  const allProducts = useMemo(() => {
    const raw = liveProducts && liveProducts.length > 0 ? liveProducts : defaultFallbackProducts;
    return raw.filter((p) => (p.stock || 0) > 0);
  }, [liveProducts]);

  // State initialized from search params or defaults
  const [query, setQuery] = useState(searchParams.q || "");
  const [activeCategory, setActiveCategory] = useState<string>(searchParams.category || "all");
  const [sort, setSort] = useState<Sort>(searchParams.sort || "featured");
  const [priceBucket, setPriceBucket] = useState<string>(searchParams.priceRange || "all");
  const [page, setPage] = useState(1);

  // Sync state if URL search query or filters change (e.g. from Header search bar or navigation)
  useEffect(() => {
    if (searchParams.q !== undefined && searchParams.q !== query) {
      setQuery(searchParams.q);
      setPage(1);
    }
    if (searchParams.category !== undefined && searchParams.category !== activeCategory) {
      setActiveCategory(searchParams.category);
      setPage(1);
    }
    if (searchParams.sort !== undefined && searchParams.sort !== sort) {
      setSort(searchParams.sort);
      setPage(1);
    }
    if (searchParams.priceRange !== undefined && searchParams.priceRange !== priceBucket) {
      setPriceBucket(searchParams.priceRange);
      setPage(1);
    }
  }, [searchParams.q, searchParams.category, searchParams.sort, searchParams.priceRange]);

  // Compute category product counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allProducts.length };
    for (const cat of categories) {
      counts[cat.slug] = allProducts.filter((p) => p.category === cat.slug).length;
    }
    return counts;
  }, [allProducts, categories]);

  // Hide empty categories from the facet list, unless one is the active selection
  const facetCategories = useMemo(
    () => categories.filter((c) => (categoryCounts[c.slug] ?? 0) > 0 || c.slug === activeCategory),
    [categories, categoryCounts, activeCategory]
  );

  const activeBucket = useMemo(
    () => PRICE_BUCKETS.find((b) => b.id === priceBucket) ?? DEFAULT_BUCKET,
    [priceBucket]
  );

  // Products matching category + search query (before the price filter)
  const baseList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allProducts.filter((p) => {
      if (activeCategory !== "all" && p.category !== activeCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.specs.some((s) => s.value.toLowerCase().includes(q))
      );
    });
  }, [allProducts, query, activeCategory]);

  const priceCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of PRICE_BUCKETS) {
      counts[b.id] = baseList.filter((p) => {
        const price = Number(p.price) || 0;
        return price >= b.min && price <= b.max;
      }).length;
    }
    return counts;
  }, [baseList]);

  const filtered = useMemo(() => {
    let list = baseList.filter((p) => {
      const price = Number(p.price) || 0;
      return price >= activeBucket.min && price <= activeBucket.max;
    });
    if (sort === "featured") list = featuredOrder(list);
    if (sort === "price-asc") {
      list = [...list].sort((a, b) => {
        const pa = Number(a.price) || 0;
        const pb = Number(b.price) || 0;
        if (pa <= 0 && pb > 0) return 1;
        if (pb <= 0 && pa > 0) return -1;
        return pa - pb;
      });
    }
    if (sort === "price-desc") {
      list = [...list].sort((a, b) => {
        const pa = Number(a.price) || 0;
        const pb = Number(b.price) || 0;
        return pb - pa;
      });
    }
    return list;
  }, [baseList, activeBucket, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const paginatedResults = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const handleCategoryChange = (catSlug: string) => {
    setActiveCategory(catSlug);
    setPage(1);
  };

  const handlePriceChange = (bucketId: string) => {
    setPriceBucket(bucketId);
    setPage(1);
  };

  const handleQueryChange = (val: string) => {
    setQuery(val);
    setPage(1);
  };

  const resetAllFilters = () => {
    setQuery("");
    setActiveCategory("all");
    setPriceBucket("all");
    setSort("featured");
    setPage(1);
  };

  const goToPage = (n: number) => {
    setPage(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const activeCategoryName = displayCategoryName(categories.find((c) => c.slug === activeCategory)?.name);
  const activeFilterCount =
    (activeCategory !== "all" ? 1 : 0) + (priceBucket !== "all" ? 1 : 0) + (query.trim() !== "" ? 1 : 0);
  const hasActiveFilters = activeFilterCount > 0 || sort !== "featured";
  const headerCount = activeCategory === "all" ? allProducts.length : (categoryCounts[activeCategory] ?? 0);

  return (
    <SiteLayout>
      {/* Page header */}
      <header className={`${wrap} pt-10 sm:pt-14`}>
        <h1 className="animate-rise text-[clamp(2.75rem,6vw,5rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-foreground">
          {activeCategory === "all" ? "All products." : activeCategoryName || "Catalogue"}
        </h1>
        <p
          className="animate-rise mt-6 max-w-[44ch] text-lg leading-relaxed text-muted-foreground"
          style={{ animationDelay: "80ms" }}
        >
          <span className="font-medium tabular text-foreground">{fmt(headerCount)}</span> items in stock, priced in
          rupees and updated from our store inventory.
        </p>

      </header>

      <div className={`${wrap} pt-8 sm:pt-10`}>
        {/* Control bar: search, price, sort, then categories. Sticks under the nav while browsing. */}
        <div className="sticky top-[4.75rem] z-30 animate-rise sm:top-[5.75rem]" style={{ animationDelay: "160ms" }}>
          <div className="rounded-[2rem] bg-surface/85 p-2 shadow-soft ring-1 ring-foreground/[0.05] backdrop-blur-xl backdrop-saturate-150">
            <div className="flex flex-col gap-2 md:flex-row">
              <div className="relative flex-1">
                <label htmlFor="shop-search" className="sr-only">
                  Search this catalogue
                </label>
                <Search
                  className="pointer-events-none absolute left-5 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground"
                  strokeWidth={1.75}
                  aria-hidden
                />
                <input
                  id="shop-search"
                  type="search"
                  value={query}
                  onChange={(e) => handleQueryChange(e.target.value)}
                  placeholder="Search by part number, IC or tool"
                  className="h-12 w-full rounded-full bg-foreground/[0.04] pl-12 pr-12 text-[15px] text-foreground outline-none transition-[background-color,box-shadow] duration-500 placeholder:text-muted-foreground/80 hover:bg-foreground/[0.06] focus:bg-surface focus:ring-2 focus:ring-ring/40 [&::-webkit-search-cancel-button]:hidden"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => handleQueryChange("")}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-foreground/[0.06] text-foreground transition-colors hover:bg-foreground/10"
                  >
                    <X className="size-4" strokeWidth={1.75} />
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <MenuSelect
                  label="Price"
                  icon={<Wallet className="size-4" strokeWidth={1.75} />}
                  value={priceBucket}
                  defaultValue="all"
                  onChange={handlePriceChange}
                  options={PRICE_BUCKETS.map((b) => ({
                    value: b.id,
                    label: b.label,
                    meta: b.id === "all" ? undefined : fmt(priceCounts[b.id] ?? 0),
                  }))}
                />
                <MenuSelect
                  label="Sort"
                  icon={<ArrowUpDown className="size-4" strokeWidth={1.75} />}
                  value={sort}
                  defaultValue="featured"
                  onChange={(v) => {
                    setSort(v as Sort);
                    setPage(1);
                  }}
                  options={[
                    { value: "featured", label: "Featured" },
                    { value: "price-asc", label: "Price, low to high" },
                    { value: "price-desc", label: "Price, high to low" },
                  ]}
                />
              </div>
            </div>
            <div className="mt-2">
              <SegmentedControl
                label="Category"
                value={activeCategory}
                onChange={handleCategoryChange}
                items={[
                  { value: "all", label: "All", count: categoryCounts["all"] ?? 0 },
                  ...facetCategories.map((c) => ({
                    value: c.slug,
                    label: displayCategoryName(c.name),
                    count: categoryCounts[c.slug] ?? 0,
                  })),
                ]}
              />
            </div>
          </div>
        </div>

        {/* Result line */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-2">
          <p className="text-[15px] text-muted-foreground">
            Showing <span className="font-medium tabular text-foreground">{fmt(paginatedResults.length)}</span> of{" "}
            <span className="font-medium tabular text-foreground">{fmt(filtered.length)}</span>
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[14px] font-medium text-foreground transition-colors hover:bg-foreground/[0.05]"
            >
              <X className="size-3.5" strokeWidth={2} aria-hidden />
              Clear filters
            </button>
          )}
        </div>

        {/* Product grid */}
        {paginatedResults.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            {paginatedResults.map((p, idx) => (
              <div key={`${p.id || p.slug}-${idx}`} className="reveal">
                <ProductCard product={p} showCategory={activeCategory === "all"} />
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-[2rem] bg-surface px-8 py-24 text-center shadow-soft ring-1 ring-foreground/[0.04] sm:py-32">
            <h2 className="text-[clamp(1.75rem,3.5vw,2.75rem)] font-semibold leading-tight tracking-[-0.04em] text-foreground">
              Nothing matches that.
            </h2>
            <p className="mx-auto mt-5 max-w-[40ch] text-lg leading-relaxed text-muted-foreground">
              Try a shorter search term, a part number or a different category.
            </p>
            <button type="button" onClick={resetAllFilters} className={`${ctaSecondary} mt-10`}>
              Clear filters
            </button>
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
                const isCurrent = pNum === currentPage;
                return (
                  <button
                    key={pNum}
                    type="button"
                    onClick={() => goToPage(pNum)}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`h-11 min-w-11 rounded-full px-3 text-[15px] font-medium tabular transition-colors duration-500 ease-[var(--ease-out-expo)] ${isCurrent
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
      </div>
    </SiteLayout>
  );
}
