import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { HomePage } from "@/components/home/HomePage";
import {
  products as defaultFallbackProducts,
  registerLiveProducts,
  registerLiveCategories,
} from "@/data/products";
import { fetchAllProductsFn, fetchAllCategoriesFn } from "@/lib/server-products";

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
  head: () => ({
    meta: [
      { title: "LASERTRONICS PVT LTD | Electronics, IoT & Repair Store Sri Lanka" },
      {
        name: "description",
        content:
          "Shop mobile accessories, electronic components, TV accessories, IoT boards and repair kits in Sri Lanka. Genuine stock, LKR pricing, island-wide delivery.",
      },
      { property: "og:title", content: "LASERTRONICS PVT LTD | Electronics Store Sri Lanka" },
      {
        property: "og:description",
        content:
          "Components, accessories and bench tools for makers, technicians and businesses across Sri Lanka.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const { liveProducts } = Route.useLoaderData();
  const allProducts = (liveProducts && liveProducts.length > 0 ? liveProducts : defaultFallbackProducts).filter(
    (p) => (p.stock || 0) > 0,
  );
  registerLiveProducts(allProducts);

  return (
    <SiteLayout>
      <HomePage products={allProducts} />
    </SiteLayout>
  );
}
