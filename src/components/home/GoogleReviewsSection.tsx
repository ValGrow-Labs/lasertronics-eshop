import { Star, ExternalLink, Quote } from "lucide-react";
import {
  authenticGoogleReviews,
  googleBusinessProfile,
  type GoogleReview,
} from "@/data/google-reviews";

/**
 * Official Google 'G' Icon
 */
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

/**
 * Generates neutral, clean initials for a customer name without fake portraits
 */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  if (!first) return "CU";
  if (parts.length === 1) return first.slice(0, 2).toUpperCase();
  const last = parts[parts.length - 1] ?? first;
  const fChar = first[0] ?? "";
  const lChar = last[0] ?? "";
  return (fChar + lChar).toUpperCase() || "CU";
}

export function GoogleReviewsSection() {
  return (
    <section className="container-page py-10 sm:py-14 lg:py-20">
      {/* Header & Overall Google Rating Badge */}
      <div className="flex flex-col items-center text-center">
        {/* Source Badge with Google Icon */}
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-3.5 py-1 text-xs font-semibold text-slate-700 shadow-xs backdrop-blur-md">
          <GoogleIcon className="size-4 shrink-0" />
          <span>Google Customer Reviews</span>
          <span className="text-slate-300">•</span>
          <span className="font-bold text-slate-900">{googleBusinessProfile.rating}</span>
          <div className="flex gap-0.5 text-amber-400">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="size-3 fill-amber-400 text-amber-400" />
            ))}
          </div>
          <span className="text-slate-400 text-[11px]">({googleBusinessProfile.totalReviews})</span>
        </div>

        {/* Section Title */}
        <h2 className="mt-3.5 font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground">
          Real Experiences. Genuine Trust.
        </h2>

        {/* Section Subtitle */}
        <p className="mx-auto mt-2 max-w-2xl text-xs sm:text-sm text-muted-foreground leading-relaxed">
          See what customers say about their experience with Lasertronics.
        </p>
      </div>

      {/* Reviews Grid */}
      <div className="mt-8 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 items-stretch">
        {authenticGoogleReviews.map((review) => (
          <GoogleReviewCard key={review.id} review={review} />
        ))}
      </div>

      {/* CTA Button: Read All Google Reviews */}
      <div className="mt-10 sm:mt-14 flex flex-col sm:flex-row items-center justify-center gap-3">
        <a
          href={googleBusinessProfile.googleProfileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="apple-btn-glass group inline-flex items-center justify-center gap-2 rounded-full border border-slate-300/80 bg-white px-6 py-3 text-xs sm:text-sm font-bold text-slate-800 shadow-xs hover:border-blue-400 hover:text-blue-600 hover:shadow-md transition-all duration-200"
        >
          <GoogleIcon className="size-4.5" />
          <span>Read All Google Reviews</span>
          <ExternalLink className="size-3.5 text-slate-400 group-hover:text-blue-600 transition-colors" />
        </a>
      </div>
    </section>
  );
}

function GoogleReviewCard({ review }: { review: GoogleReview }) {
  const initials = getInitials(review.authorName);

  return (
    <article className="glass-card flex flex-col justify-between rounded-2xl sm:rounded-3xl border border-white/80 bg-white/75 p-5 sm:p-6 shadow-[0_4px_20px_-2px_rgba(12,32,68,0.06),inset_0_1px_0_0_rgba(255,255,255,0.95)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-blue-200/80 hover:shadow-lg">
      <div>
        {/* Card Header: Rating, Date & Google Source Indicator */}
        <div className="flex items-center justify-between gap-2">
          {/* 5-Star Rating */}
          <div className="flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
            {Array.from({ length: review.rating }).map((_, i) => (
              <Star key={i} className="size-3.5 sm:size-4 fill-amber-400 text-amber-400" />
            ))}
          </div>

          {/* Google Logo & Relative Date */}
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-medium">
            <span>{review.relativeDate}</span>
            <span className="text-slate-300" aria-hidden="true">•</span>
            <GoogleIcon className="size-3.5 shrink-0" />
          </div>
        </div>

        {/* Verbatim Review Text */}
        <p className="mt-4 text-xs sm:text-sm leading-relaxed text-foreground/85">
          "{review.text}"
        </p>

        {/* Owner response if present */}
        {review.ownerResponse && (
          <div className="mt-3.5 rounded-xl border border-blue-100 bg-blue-50/50 p-2.5 text-[11px] text-slate-600 leading-relaxed">
            <span className="font-semibold text-blue-900">Response from Lasertronics: </span>
            <span>"{review.ownerResponse.text}"</span>
          </div>
        )}
      </div>

      {/* Reviewer Details (Footer) */}
      <div className="mt-5 sm:mt-6 flex items-center gap-3 border-t border-slate-200/60 pt-3.5 sm:pt-4">
        {/* Monogram initials badge */}
        <div
          className="grid size-8 sm:size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-slate-100 to-slate-200 text-xs font-bold text-slate-700 border border-slate-300/60 shadow-2xs select-none"
          aria-hidden="true"
        >
          {initials}
        </div>

        <div className="min-w-0">
          <h4 className="truncate text-xs sm:text-sm font-bold text-foreground">
            {review.authorName}
          </h4>
          {review.authorTag ? (
            <p className="truncate text-[10px] sm:text-[11px] text-muted-foreground font-medium">
              {review.authorTag}
            </p>
          ) : (
            <p className="text-[10px] sm:text-[11px] text-muted-foreground font-medium">
              Verified Google Customer
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
