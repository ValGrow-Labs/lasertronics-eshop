import { Link, useNavigate } from "@tanstack/react-router";
import { ShoppingBag, Search, ChevronDown, Home, LayoutGrid, Phone } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import logoAsset from "@/assets/logo.jpg";
import { useCart } from "@/lib/cart";
import { AddedToCartPanel } from "./AddedToCartPanel";
import { useStoreCategories, formatLKR } from "@/data/products";
import { displayCategoryName } from "@/lib/format";

const PHONE_DISPLAY = "+94 77 788 2156";
const PHONE_HREF = "tel:+94777882156";

const navLink =
  "rounded-full px-3.5 py-2 text-[14px] text-foreground/70 transition-colors duration-300 hover:text-foreground";
const navLinkActive = { className: "!text-foreground font-medium" };

export function Header() {
  const categories = useStoreCategories();
  const { count, subtotal } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const categoryMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (categoryMenuRef.current && !categoryMenuRef.current.contains(e.target as Node)) {
        setCategoryMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCategoryMenuOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setMenuOpen(false);
    navigate({ to: "/shop", search: (q ? { q } : {}) as any });
  };

  const close = () => setMenuOpen(false);

  return (
    <>
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-5">
        <div className="relative mx-auto flex h-14 max-w-[105rem] items-center gap-2 rounded-full bg-surface/80 pl-3 pr-2 shadow-[0_1px_1px_oklch(0.25_0.03_255/0.03),0_12px_40px_-16px_oklch(0.25_0.03_255/0.22)] ring-1 ring-foreground/[0.06] backdrop-blur-xl backdrop-saturate-150 sm:h-16 sm:pl-4">
          <Link
            to="/"
            className="group flex shrink-0 items-center gap-2.5 pr-2"
            aria-label="Lasertronics home"
            onClick={close}
          >
            <img
              src={logoAsset}
              alt="Lasertronics logo"
              width={34}
              height={34}
              className="size-8 sm:size-8.5 rounded-full object-cover ring-2 ring-blue-500/20 shadow-xs transition-transform duration-300 group-hover:scale-105"
            />
            <div className="flex flex-col leading-none">
              <span className="font-display text-[14px] sm:text-[16px] font-extrabold tracking-tight text-blue-600 leading-tight">
                LASERTRONICS
              </span>
              <span className="text-[7.5px] sm:text-[8.5px] font-bold uppercase tracking-[0.16em] text-blue-600 leading-tight mt-0.5">
                PVT LTD • ELECTRONICS & TECH
              </span>
            </div>
          </Link>

          <nav aria-label="Primary" className="ml-2 hidden items-center lg:flex">
            <Link to="/shop" activeProps={navLinkActive} className={navLink}>
              Shop
            </Link>
            <div className="relative" ref={categoryMenuRef}>
              <button
                type="button"
                aria-expanded={categoryMenuOpen}
                aria-haspopup="true"
                onClick={() => setCategoryMenuOpen(!categoryMenuOpen)}
                className={`${navLink} inline-flex items-center gap-1`}
              >
                Categories
                <ChevronDown
                  className={`size-3.5 transition-transform duration-500 ease-[var(--ease-out-expo)] ${categoryMenuOpen ? "rotate-180" : ""}`}
                  strokeWidth={1.75}
                  aria-hidden
                />
              </button>
              {categoryMenuOpen && (
                <div className="absolute left-1/2 top-full z-50 mt-4 w-72 -translate-x-1/2 animate-fade-up rounded-[1.75rem] bg-popover p-2 shadow-lift ring-1 ring-foreground/[0.06]">
                  {categories.map((c) => (
                    <Link
                      key={c.slug}
                      to="/category/$slug"
                      params={{ slug: c.slug }}
                      onClick={() => setCategoryMenuOpen(false)}
                      className="block rounded-[1.25rem] px-4 py-3 transition-colors hover:bg-muted"
                    >
                      <span className="block text-[15px] font-medium text-foreground">{displayCategoryName(c.name)}</span>
                      {c.tagline && <span className="mt-0.5 block text-[13px] text-muted-foreground">{c.tagline}</span>}
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <a href="/#services" className={navLink}>
              Services
            </a>
            <Link to="/about" activeProps={navLinkActive} className={navLink}>
              About
            </Link>
            <Link to="/contact" activeProps={navLinkActive} className={navLink}>
              Contact
            </Link>
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <form onSubmit={submitSearch} role="search" className="hidden lg:block">
              <label htmlFor="header-search" className="sr-only">
                Search products
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  strokeWidth={1.75}
                  aria-hidden
                />
                <input
                  id="header-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search parts"
                  className="h-10 w-44 rounded-full bg-foreground/[0.045] pl-10 pr-4 text-[14px] text-foreground outline-none transition-[width,background-color] duration-500 ease-[var(--ease-out-expo)] placeholder:text-muted-foreground focus:w-64 focus:bg-foreground/[0.07] xl:w-56 xl:focus:w-72"
                />
              </div>
            </form>

            <Link
              to="/shop"
              aria-label="Search products"
              className="grid size-10 place-items-center rounded-full text-foreground transition-colors hover:bg-foreground/[0.05] lg:hidden"
            >
              <Search className="size-[18px]" strokeWidth={1.75} />
            </Link>

            <Link
              to="/cart"
              data-cart-target
              aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
              className="flex h-10 items-center gap-2 rounded-full bg-foreground pl-3.5 pr-4 text-[14px] font-medium text-background transition-transform duration-500 ease-[var(--ease-out-expo)] active:scale-[0.97]"
            >
              <ShoppingBag className="size-[17px]" strokeWidth={1.75} aria-hidden />
              <span key={`m-${count}`} className="whitespace-nowrap tabular animate-[badge-pop_0.6s_var(--ease-out-expo)] sm:hidden">{count > 0 ? count : "Cart"}</span>
              <span key={`d-${subtotal}`} className="hidden whitespace-nowrap tabular animate-[badge-pop_0.6s_var(--ease-out-expo)] sm:inline-block">{count > 0 ? formatLKR(subtotal) : "Cart"}</span>
            </Link>

            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
              className="relative grid size-10 place-items-center rounded-full transition-colors hover:bg-foreground/[0.05] lg:hidden"
            >
              <span
                className={`absolute h-[1.5px] w-4.5 rounded-full bg-foreground transition-transform duration-500 ease-[var(--ease-out-expo)] ${
                  menuOpen ? "rotate-45" : "-translate-y-[4px]"
                }`}
              />
              <span
                className={`absolute h-[1.5px] w-4.5 rounded-full bg-foreground transition-transform duration-500 ease-[var(--ease-out-expo)] ${
                  menuOpen ? "-rotate-45" : "translate-y-[4px]"
                }`}
              />
            </button>
          </div>
          <AddedToCartPanel />
        </div>
      </header>

      {/* Full-screen mobile menu */}
      <div
        className={`fixed inset-0 z-30 bg-background/95 backdrop-blur-2xl transition-opacity duration-500 ease-[var(--ease-out-expo)] lg:hidden ${
          menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!menuOpen}
      >
        <div className="h-full overflow-y-auto px-6 pb-16 pt-28">
          <form onSubmit={submitSearch} role="search">
            <label htmlFor="mobile-search" className="sr-only">
              Search products
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
                strokeWidth={1.75}
                aria-hidden
              />
              <input
                id="mobile-search"
                type="search"
                tabIndex={menuOpen ? 0 : -1}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search parts and tools"
                className="h-14 w-full rounded-full bg-surface pl-13 pr-5 text-base shadow-soft outline-none ring-1 ring-foreground/[0.06] focus:ring-2 focus:ring-ring/40"
              />
            </div>
          </form>

          <nav aria-label="Mobile" className="mt-10">
            {[
              { to: "/shop", label: "Shop all" },
              ...categories.map((c) => ({ to: `/category/${c.slug}`, label: displayCategoryName(c.name) })),
              { to: "/about", label: "About" },
              { to: "/contact", label: "Contact" },
            ].map((item, i) => (
              <a
                key={item.to}
                href={item.to}
                tabIndex={menuOpen ? 0 : -1}
                onClick={(e) => {
                  e.preventDefault();
                  close();
                  navigate({ to: item.to as any });
                }}
                style={{ transitionDelay: menuOpen ? `${80 + i * 40}ms` : "0ms" }}
                className={`block py-2.5 text-[28px] font-semibold tracking-tight text-foreground transition-[transform,opacity] duration-700 ease-[var(--ease-out-expo)] ${
                  menuOpen ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <a
            href={PHONE_HREF}
            tabIndex={menuOpen ? 0 : -1}
            className="mt-10 inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-6 text-[15px] font-medium text-background"
          >
            <Phone className="size-4" strokeWidth={1.75} aria-hidden />
            {PHONE_DISPLAY}
          </a>
        </div>
      </div>

      {/* Floating phone dock */}
      <nav aria-label="Quick" className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:hidden">
        <div className="mx-auto grid max-w-sm grid-cols-4 rounded-full bg-surface/85 p-1.5 shadow-lift ring-1 ring-foreground/[0.06] backdrop-blur-xl">
          {[
            { to: "/", label: "Home", icon: Home },
            { to: "/shop", label: "Shop", icon: LayoutGrid },
            { to: "/cart", label: "Cart", icon: ShoppingBag },
            { to: "/contact", label: "Contact", icon: Phone },
          ].map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === "/" }}
              activeProps={{ className: "!bg-foreground !text-background" }}
              className="relative flex flex-col items-center gap-0.5 rounded-full py-1.5 text-[10px] font-medium text-muted-foreground transition-colors"
            >
              <span className="relative" {...(to === "/cart" ? { "data-cart-target": "" } : {})}>
                <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden />
                {to === "/cart" && count > 0 && (
                  <span key={count} className="absolute -right-2.5 -top-1.5 grid h-4 min-w-4 animate-[badge-pop_0.6s_var(--ease-out-expo)] place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold tabular text-primary-foreground">
                    {count}
                  </span>
                )}
              </span>
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
