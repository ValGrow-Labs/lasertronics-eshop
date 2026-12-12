import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { getSiteContentFn } from "@/lib/site-content-store";
import { defaultSiteContent } from "@/lib/site-content";
import { useSiteContent } from "@/lib/site-content-context";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { CartProvider } from "../lib/cart";
import { Toaster } from "../components/ui/sonner";
import { PWAProvider } from "../lib/pwa-context";
import { PWAUpdateBanner } from "../components/pwa/PWAStatusBanners";
import { fetchAllCategoriesFn } from "../lib/server-products";
import { registerLiveCategories, categories } from "../data/products";


function NotFoundComponent() {
  const nf = useSiteContent().store.notFound;
  return (
    <div className="flex min-h-[100dvh] items-center bg-background px-6">
      <div className="mx-auto w-full max-w-2xl text-center">
        <p className="animate-rise text-[13px] text-muted-foreground">{nf.code}</p>
        <h1
          className="animate-rise mt-6 text-[clamp(2.75rem,7vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.05em] text-foreground"
          style={{ animationDelay: "80ms" }}
        >
          {nf.heading}
        </h1>
        <p
          className="animate-rise mx-auto mt-8 max-w-[40ch] text-lg leading-relaxed text-muted-foreground"
          style={{ animationDelay: "160ms" }}
        >
          {nf.text}
        </p>
        <div
          className="animate-rise mt-11 flex flex-col items-center justify-center gap-3 sm:flex-row"
          style={{ animationDelay: "240ms" }}
        >
          <Link
            to="/shop"
            className="inline-flex h-12 items-center rounded-full bg-foreground px-7 text-[15px] font-medium text-background transition-transform duration-500 active:scale-[0.98]"
          >
            {nf.browse}
          </Link>
          <Link
            to="/"
            className="inline-flex h-12 items-center rounded-full px-7 text-[15px] font-medium text-foreground ring-1 ring-foreground/10 transition-colors hover:bg-foreground/[0.04]"
          >
            {nf.home}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error as any, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "LASERTRONICS PVT LTD | Electronics Store Sri Lanka" },
      {
        name: "description",
        content:
          "Mobile accessories, components, TV accessories, IoT boards and repair kits with LKR pricing and island-wide delivery.",
      },
      { name: "author", content: "LASERTRONICS PVT LTD" },
      { property: "og:title", content: "LASERTRONICS PVT LTD | Electronics Store Sri Lanka" },
      {
        property: "og:description",
        content: "Genuine electronics, IoT and repair supplies delivered across Sri Lanka.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#F6F7F9" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "Lasertronics" },
      { name: "application-name", content: "Lasertronics E-Shop" },
    ],
    links: [
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap",
      },
      { rel: "icon", href: "/icon-192.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),

  loader: async () => {
    const siteContent = await getSiteContentFn().catch(() => defaultSiteContent);
    try {
      const liveCats = await fetchAllCategoriesFn();
      if (liveCats && liveCats.length > 0) {
        registerLiveCategories(liveCats);
        return { liveCategories: liveCats, siteContent };
      }
    } catch (err) {
      console.warn("Root loader failed to fetch categories:", err);
    }
    return { liveCategories: categories, siteContent };
  },

  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <PWAProvider>
        <CartProvider>
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <Outlet />
          <PWAUpdateBanner />
          <Toaster position="bottom-right" richColors closeButton mobileOffset={{ bottom: 96 }} />
        </CartProvider>
      </PWAProvider>
    </QueryClientProvider>
  );
}

