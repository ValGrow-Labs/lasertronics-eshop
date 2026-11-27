import { Link } from "@tanstack/react-router";
import { ArrowChip, ctaOnDark } from "@/components/Cta";
import deliveryImage from "@/assets/promo/delivery-charging.jpg";
import workshopImage from "@/assets/promo/bulk-workshop.jpg";

// Photos: Pexels (free licence). Blue wash = trust and action (buying), navy wash = expertise (engineering).
export function PromoBanners() {
  return (
    <section aria-label="Offers" className="px-4 pt-20 sm:px-6 sm:pt-28">
      <div className="mx-auto grid max-w-[105rem] gap-4 lg:grid-cols-2">
        <article
          className="reveal group relative isolate flex min-h-[19rem] items-end overflow-hidden rounded-[2rem] bg-primary sm:min-h-[22rem]"
          style={{ ["--reveal-delay" as string]: "0ms" }}
        >
          <img
            src={deliveryImage}
            alt="Smartphone charging from a power bank on a wooden desk"
            loading="lazy"
            className="absolute inset-0 -z-20 size-full object-cover object-[70%_50%] transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.05]"
          />
          <span className="absolute inset-0 -z-10 bg-gradient-to-r from-primary via-primary/80 to-primary/10" aria-hidden />
          <div className="max-w-md p-8 sm:p-10">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-white">
              Free island-wide delivery.
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-white/80">
              On every order over LKR 15,000. Pay cash on delivery if you prefer.
            </p>
            <Link to="/shop" className={`${ctaOnDark} mt-7`}>
              Start shopping
              <ArrowChip tone="dark" />
            </Link>
          </div>
        </article>

        <article
          className="reveal group relative isolate flex min-h-[19rem] items-end overflow-hidden rounded-[2rem] bg-ink sm:min-h-[22rem]"
          style={{ ["--reveal-delay" as string]: "120ms" }}
        >
          <img
            src={workshopImage}
            alt="Technician soldering a circuit board at a workshop bench"
            loading="lazy"
            className="absolute inset-0 -z-20 size-full object-cover object-[70%_40%] transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.05]"
          />
          <span className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/80 to-ink/10" aria-hidden />
          <div className="max-w-md p-8 sm:p-10">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-white">
              Bulk prices for labs and workshops.
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-white/75">
              Send your parts list and our engineers will quote within one working day.
            </p>
            <Link to="/contact" className={`${ctaOnDark} mt-7`}>
              Request a quote
              <ArrowChip tone="dark" />
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
