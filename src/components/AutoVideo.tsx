import { useEffect, useRef } from "react";

/**
 * Muted, looping background video. React does not render the `muted` attribute on the server,
 * so playback is started explicitly after hydration. Reduced-motion users get the poster frame.
 */
export function AutoVideo({ src, poster, className }: { src: string; poster: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.pause();
      return;
    }
    video.muted = true;
    video.play().catch(() => {
      /* Autoplay blocked (e.g. data saver). The poster stays visible. */
    });
  }, []);

  return (
    <video
      ref={ref}
      className={className}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden
      tabIndex={-1}
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}
