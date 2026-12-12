import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { HomePage } from "@/components/home/HomePage";
import {
  products as defaultFallbackProducts,
  registerLiveProducts,
  registerLiveCategories,
} from "@/data/products";
import { fetchAllProductsFn, fetchAllCategoriesFn } from "@/lib/server-products";
import { useSiteContent, siteContentFromMatches } from "@/lib/site-content-context";

export const Route = createFileRoute("/store")({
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
      console.error("Index route live fetch error:", err);
    }
    return { liveProducts: defaultFallbackProducts };
  },
  head: ({ matches }) => {
    const seo = siteContentFromMatches(matches as never).home.seo;
    return {
      meta: [
        { title: seo.title },
        { name: "description", content: seo.description },
        { property: "og:title", content: seo.title },
        { property: "og:description", content: seo.description },
      ],
    };
  },
  component: Index,
});

function Index() {
  const { liveProducts } = Route.useLoaderData();
  const { home: homeContent } = useSiteContent();
  const allProducts = (liveProducts && liveProducts.length > 0 ? liveProducts : defaultFallbackProducts).filter(
    (p) => (p.stock || 0) > 0,
  );
  registerLiveProducts(allProducts);

  return (
    <SiteLayout>
      <HomePage products={allProducts} content={homeContent} />
    </SiteLayout>
  );
}
