import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { ctaPrimary, ctaSecondary } from "@/components/Cta";
import { useSiteContent } from "@/lib/site-content-context";

export const FEED_BATCH_SIZE = 32;
export const FEED_SCROLL_STEP_CAP = 500;

/**
 * Progressive scroll-loading state: automatically reveals batches of `FEED_BATCH_SIZE`
 * as the user scrolls, up to `FEED_SCROLL_STEP_CAP` (500) products at a time, then
 * pauses for an explicit "Show more" action. Resets whenever `resetKey` changes.
 */
export function useProgressiveFeed(totalCount: number, resetKey: string) {
  const [visibleCount, setVisibleCount] = useState(FEED_BATCH_SIZE);
  const [scrollCap, setScrollCap] = useState(FEED_SCROLL_STEP_CAP);
  const prevResetKey = useRef(resetKey);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prevResetKey.current !== resetKey) {
      prevResetKey.current = resetKey;
      setVisibleCount(FEED_BATCH_SIZE);
      setScrollCap(FEED_SCROLL_STEP_CAP);
    }
  }, [resetKey]);

  const effectiveVisible = Math.min(visibleCount, totalCount);
  const effectiveCap = Math.min(scrollCap, totalCount);
  const canAutoLoad = effectiveVisible < effectiveCap;
  const hasMore = effectiveVisible < totalCount;
  const reachedCap = !canAutoLoad && hasMore;

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !canAutoLoad || typeof window === "undefined" || !("IntersectionObserver" in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((prev) => Math.min(prev + FEED_BATCH_SIZE, effectiveCap));
        }
      },
      { rootMargin: "0px 0px 450px 0px", threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [canAutoLoad, effectiveCap, effectiveVisible]);

  const showMore = () => {
    const nextCap = effectiveVisible >= scrollCap ? scrollCap + FEED_SCROLL_STEP_CAP : scrollCap;
    if (nextCap !== scrollCap) {
      setScrollCap(nextCap);
    }
    setVisibleCount((prevCount) => Math.min(prevCount + FEED_BATCH_SIZE, totalCount, nextCap));
  };

  return {
    visibleCount: effectiveVisible,
    hasMore,
    canAutoLoad,
    reachedCap,
    sentinelRef,
    showMore,
  };
}

interface ProductFeedFooterProps {
  hasMore: boolean;
  canAutoLoad: boolean;
  reachedCap: boolean;
  sentinelRef: React.RefObject<HTMLDivElement | null>;
  onShowMore: () => void;
}

export function ProductFeedFooter({
  hasMore,
  canAutoLoad,
  reachedCap,
  sentinelRef,
  onShowMore,
}: ProductFeedFooterProps) {
  const showMoreLabel = useSiteContent().store.common.showMore;
  if (!canAutoLoad && !hasMore) return null;

  return (
    <div className="mt-12 flex flex-col items-center gap-4 text-center sm:mt-14">
      {canAutoLoad && <div ref={sentinelRef} className="h-2 w-full" aria-hidden />}

      {hasMore && (
        <button
          type="button"
          onClick={onShowMore}
          className={reachedCap ? `${ctaPrimary} pr-5` : ctaSecondary}
        >
          <span>{showMoreLabel}</span>
          <ChevronDown className="size-4" strokeWidth={1.75} aria-hidden />
        </button>
      )}
    </div>
  );
}
