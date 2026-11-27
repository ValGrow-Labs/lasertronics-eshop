# Lasertronics storefront design system

Written for anyone changing the customer-facing pages (routes other than `/admin`).

## Direction

Premium and calm, in the spirit of Apple's store pages: a soft grey page, white panels that float on it,
very large tight headlines, big product imagery and a lot of empty space. Parts are still easy to find
(search is always one click away), but every page should feel spacious, never crowded.

Reference implementation: `src/components/home/HomePage.tsx`, `src/components/home/Hero.tsx`,
`src/components/layout/Header.tsx`, `src/components/layout/Footer.tsx`, `src/components/ProductCard.tsx`,
`src/components/Cta.tsx`.

## Colour (colour psychology for a tech retailer)

| Role | Meaning | Class |
| --- | --- | --- |
| Navy `ink` | expertise, depth, premium hardware | `bg-ink`, `text-ink-foreground`, `text-ink-muted` (hero, numbers band, footer, video panels) |
| Blue `primary` | trust and reliability, the logo blue | `bg-primary`, `hover:bg-primary-dark`. The only action colour: buy, add to cart, checkout |
| Cyan `signal` | "powered on", innovation | `bg-signal`, `text-signal`. Small highlights on navy only (live dot, footer headings, stat rules) |
| Green `success` | in stock, go | `text-success`, `bg-success` |
| Amber `warning` | low stock, mild urgency | `text-warning` ("Only 3 left") |
| Cool white `background` / `surface` | clean, technical | page is `bg-background`, panels and cards `bg-surface` |

Text: `text-foreground` / `text-muted-foreground`. Hairlines: `ring-1 ring-foreground/[0.05]`.
Shadows: `shadow-soft` (resting), `shadow-card` (hover), `shadow-lift` (menus). Easing: `ease-[var(--ease-out-expo)]`.
No raw Tailwind palette colours. Hex values only for tile backgrounds sampled from a product photo.

## Type

- Geist everywhere. Geist Mono only for SKUs and part numbers.
- Prices and counts: Geist with `tabular`, `font-semibold tracking-tight`.
- Page title (h1): `text-[clamp(2.75rem,6vw,5rem)] font-semibold leading-[0.98] tracking-[-0.045em]`.
- Section heading (h2): `text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-none tracking-[-0.045em]`.
- Panel heading (h3): `text-xl` to `text-2xl font-semibold tracking-tight`.
- Lead paragraph: `text-lg leading-relaxed text-muted-foreground max-w-[44ch]`.
- Body: `text-[15px] leading-relaxed`. Weights 400, 500, 600 only.
- Sentence case. Headlines may end with a period ("Build anything.").

## Space

Spacious but not empty. Sections are separated by `pt-20 sm:pt-28` (up to `sm:pt-32` on the home page).
Page top below the floating nav: `pt-10 sm:pt-14`. Inside panels: `p-7 sm:p-9`. Content width `max-w-7xl`.
If a gap looks like a hole rather than breathing room, it is too big.

## Shape

- Buttons, chips, search fields, steppers, tabs: `rounded-full`.
- Form inputs and selects: `rounded-2xl`, `h-12`.
- Cards and panels: `rounded-[2rem]`. Product cards `rounded-[1.75rem]` with a `rounded-[1.35rem]` image well inside.
- Feature panels use the double bezel: outer `rounded-[2rem] bg-foreground/[0.03] p-1.5 ring-1 ring-foreground/[0.05]`,
  inner `rounded-[calc(2rem-0.375rem)] bg-surface`.

## Components

- Buttons: use the class strings in `src/components/Cta.tsx` (`ctaPrimary`, `ctaAccent`, `ctaSecondary`, `ctaOnDark`).
  A primary button with an arrow nests it in `<ArrowChip />`. Shopping actions (Add to cart, Checkout, Place order) use `ctaAccent` (blue).
- Inputs: label above (`text-[13px] font-medium`), `h-12 rounded-2xl bg-surface ring-1 ring-foreground/10 px-4 focus:ring-2 focus:ring-ring/40 outline-none`.
  Error text below in `text-[13px] text-destructive`. No placeholder-as-label.
- Panels: `rounded-[2rem] bg-surface shadow-soft ring-1 ring-foreground/[0.04]` (or the `panel` utility).
- Product tile: always `src/components/ProductCard.tsx`.
- Category names: always through `displayCategoryName()` in `src/lib/format.ts`.
- Icons: lucide with `strokeWidth={1.5}` (1.25 for large decorative icons, 1.75 for small UI icons).

## Motion

- `reveal` on every block below the fold. `src/components/RevealObserver.tsx` (mounted in SiteLayout) fades and lifts it in
  when it scrolls into view. Stagger siblings with `style={{ "--reveal-delay": "90ms" }}`.
- `animate-rise` with staggered `animationDelay` for page headers on load; `animate-word` for hero headline words.
- `<CountUp>` for real numbers, `<AutoVideo>` for muted looping background video (files in `public/videos/`).
- Add to cart: call `flyToCart(imageElement)` from `src/lib/fly-to-cart.ts` (image arcs into the element marked `data-cart-target`, which then bounces) and show a sonner toast with a "View cart" action. Toasts sit bottom-right so they never cover the cart.
- Order placed: the success check draws itself (`draw-stroke`) with a soft ripple.
- Hero: department slideshow (`HeroSlideshow.tsx`), crossfade plus slow zoom, pauses on hover.
- Hover: slow lift and image zoom (900 to 1400ms); press: `active:scale-[0.98]`.
- Everything respects `prefers-reduced-motion` (videos show their poster, numbers do not count, reveals are instant).

## Banned

- Glass panels on scrolling content, gradient blobs, glows, gradient buttons, gradient icon tiles.
- Small uppercase eyebrow labels (one quiet pill in the home hero is the only exception).
- Star ratings and review counts on products (the ERP has no review data). Invented testimonials, statistics or guarantees.
  Real Google Business reviews (`src/data/google-reviews.ts`, verbatim) are the only reviews shown, in `GoogleReviewsSection`.
- Decorative status dots, em dashes in visible copy, AI marketing words (elevate, seamless, unleash, next-gen, curated).
- Crowded layouts: if a section feels full, remove something before shrinking spacing.
