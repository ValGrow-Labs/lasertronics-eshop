import { useEffect, type ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { RevealObserver } from "@/components/RevealObserver";
import { fetchAllCategoriesFn } from "@/lib/server-products";
import { registerLiveCategories } from "@/data/products";

export function SiteLayout({ children }: { children: ReactNode }) {
  useEffect(() => {
    fetchAllCategoriesFn()
      .then((cats) => {
        if (cats && cats.length > 0) {
          registerLiveCategories(cats);
        }
      })
      .catch((err) => {
        console.warn("Could not sync live categories in SiteLayout:", err);
      });
  }, []);

  return (
    <div className="relative flex min-h-[100dvh] flex-col overflow-x-clip bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-background"
      >
        Skip to content
      </a>
      <RevealObserver />
      <Header />
      <main id="main" className="flex-1 pb-20 md:pb-0">
        {children}
      </main>
      <Footer />
    </div>
  );
}
