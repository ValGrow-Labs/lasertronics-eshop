import { Link } from "@tanstack/react-router";
import { useStoreCategories } from "@/data/products";
import { displayCategoryName } from "@/lib/format";

const linkClass = "text-[15px] text-ink-muted transition-colors duration-300 hover:text-white";

export function Footer() {
  const categories = useStoreCategories();

  return (
    <footer className="mt-16 px-3 pb-28 sm:mt-20 sm:px-6 md:pb-6">
      <div className="mx-auto max-w-[105rem] relative isolate overflow-hidden rounded-[2.5rem] bg-ink text-ink-foreground">
        <span className="absolute -left-40 -top-48 -z-10 size-[36rem] rounded-full bg-[radial-gradient(closest-side,oklch(0.57_0.185_254/0.28),transparent)]" aria-hidden />
        <div className="grid gap-14 px-8 pb-8 pt-14 sm:px-14 sm:pt-16 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr] lg:gap-10">
          <div>
            <p className="max-w-[22ch] text-2xl font-semibold leading-tight tracking-tight text-white">
              Parts, boards and tools for people who build and repair.
            </p>
          </div>

          <div>
            <h2 className="text-[13px] font-medium text-signal">Shop</h2>
            <ul className="mt-5 space-y-3">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link to="/category/$slug" params={{ slug: c.slug }} className={linkClass}>
                    {displayCategoryName(c.name)}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/shop" className={linkClass}>
                  All products
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-[13px] font-medium text-signal">Company</h2>
            <ul className="mt-5 space-y-3">
              <li>
                <Link to="/about" className={linkClass}>
                  About us
                </Link>
              </li>
              <li>
                <a href="/#services" className={linkClass}>
                  Engineering services
                </a>
              </li>
              <li>
                <Link to="/contact" className={linkClass}>
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/cart" className={linkClass}>
                  Cart
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-[13px] font-medium text-signal">Visit or call</h2>
            <address className="mt-5 space-y-3 text-[15px] not-italic text-ink-muted">
              <p>
                91 1st Cross St
                <br />
                Colombo 00110, Sri Lanka
              </p>
              <p>Mon to Sat, 9 AM to 7 PM</p>
              <p>
                <a href="tel:+94777882156" className="text-white transition-colors hover:text-signal">
                  +94 77 788 2156
                </a>
              </p>
              <p>
                <a href="mailto:lasertronicss@gmail.com" className={`${linkClass} break-all`}>
                  lasertronicss@gmail.com
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="px-8 sm:px-14">
          <p
            aria-hidden
            className="select-none bg-gradient-to-b from-white/[0.12] to-white/[0.02] bg-clip-text text-[clamp(3.5rem,14vw,12.75rem)] font-semibold leading-[0.8] tracking-[-0.06em] text-transparent"
          >
            Lasertronics
          </p>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 px-8 py-6 text-[13px] text-ink-muted sm:flex-row sm:justify-between sm:px-14">
          <p>© 2026 Lasertronics (Pvt) Ltd</p>
          <p>All prices in Sri Lankan rupees (LKR)</p>
        </div>
      </div>
    </footer>
  );
}
