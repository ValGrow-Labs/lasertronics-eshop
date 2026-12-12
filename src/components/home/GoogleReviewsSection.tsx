import { ArrowUpRight, Star } from "lucide-react";
import {
  authenticGoogleReviews,
  googleBusinessProfile,
  type GoogleReview,
} from "@/data/google-reviews";

/** Official multi-colour Google "G" mark (brand asset, kept in its own colours). */
export function GoogleIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  if (!first) return "CU";
  if (parts.length === 1) return first.slice(0, 2).toUpperCase();
  const last = parts[parts.length - 1] ?? first;
  return ((first[0] ?? "") + (last[0] ?? "")).toUpperCase() || "CU";
}

function Stars({ value, className = "size-4" }: { value: number; className?: string }) {
  return (
    <span className="flex gap-0.5" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`${className} ${i < Math.round(value) ? "fill-[#FBBC05] text-[#FBBC05]" : "fill-foreground/10 text-foreground/10"}`}
          strokeWidth={1.5}
          aria-hidden
        />
      ))}
    </span>
  );
}

/**
 * Real Google Business Profile reviews (data in src/data/google-reviews.ts, kept verbatim).
 * Rating summary on the left, reviews as a staggered two-column wall on the right.
 */
export function GoogleReviewsSection({ content }: { content: { heading: string; buttonLabel: string } }) {
  const { rating, totalReviews, googleProfileUrl } = googleBusinessProfile;

  return (
    <section className="px-3 pt-24 sm:px-6 sm:pt-32" aria-labelledby="reviews-heading">
      <div className="mx-auto grid max-w-[105rem] gap-10 px-1 lg:grid-cols-[0.8fr_1.6fr] lg:gap-16">
        {/* Summary */}
        <div className="reveal lg:sticky lg:top-32 lg:self-start">
          <h2
            id="reviews-heading"
            className="max-w-[12ch] text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-foreground"
          >
            {content.heading}
          </h2>

          <div className="mt-8 flex items-end gap-5">
            <span className="text-[clamp(3.5rem,7vw,5.5rem)] font-semibold leading-[0.85] tracking-[-0.05em] tabular text-foreground">
              {rating.toFixed(1)}
            </span>
            <span className="pb-1">
              <Stars value={rating} className="size-5" />
              <span className="mt-2 flex items-center gap-2 text-[14px] text-muted-foreground">
                <GoogleIcon className="size-4" />
                {totalReviews} reviews on Google
              </span>
            </span>
          </div>

          <a
            href={googleProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-9 inline-flex h-12 items-center gap-3 rounded-full bg-surface pl-5 pr-2 text-[15px] font-medium text-foreground shadow-soft ring-1 ring-foreground/[0.06] transition-transform duration-500 ease-[var(--ease-out-expo)] active:scale-[0.98]"
          >
            {content.buttonLabel}
            <span className="grid size-8 place-items-center rounded-full bg-foreground/[0.06] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-px group-hover:translate-x-0.5">
              <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden />
            </span>
          </a>
        </div>

        {/* Reviews wall */}
        <div className="columns-1 gap-4 sm:columns-2 [&>*]:mb-4">
          {authenticGoogleReviews.map((review, i) => (
            <GoogleReviewCard key={review.id} review={review} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function GoogleReviewCard({ review, index }: { review: GoogleReview; index: number }) {
  return (
    <article
      className="reveal break-inside-avoid rounded-[2rem] bg-surface p-7 shadow-soft ring-1 ring-foreground/[0.04] sm:p-8"
      style={{ ["--reveal-delay" as string]: `${(index % 4) * 80}ms` }}
    >
      <div className="flex items-center justify-between gap-3">
        <Stars value={review.rating} />
        <span className="text-[13px] text-muted-foreground">{review.relativeDate}</span>
      </div>

      <p className="mt-5 text-[16px] leading-relaxed text-foreground">{review.text}</p>

      {review.ownerResponse && (
        <div className="mt-5 rounded-[1.25rem] bg-accent/60 p-4 text-[14px] leading-relaxed text-muted-foreground">
          <span className="block text-[13px] font-medium text-accent-foreground">Reply from Lasertronics</span>
          <span className="mt-1 block">{review.ownerResponse.text}</span>
        </div>
      )}

      <div className="mt-6 flex items-center gap-3">
        <span
          className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-[13px] font-semibold text-accent-foreground"
          aria-hidden
        >
          {getInitials(review.authorName)}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-medium text-foreground">{review.authorName}</span>
          <span className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
            <GoogleIcon className="size-3.5" />
            {review.authorTag ?? "Google review"}
          </span>
        </span>
      </div>
    </article>
  );
}
