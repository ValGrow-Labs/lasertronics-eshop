import { useEffect } from "react";

/**
 * Drives the `.reveal` utility: marks elements with `data-inview` as they scroll into view.
 * Elements already on screen at hydration are marked before `.reveal-ready` is set on <html>,
 * so above-the-fold content never flashes. New `.reveal` nodes (pagination, tab switches,
 * route changes) are picked up by a MutationObserver and animate in as they appear.
 */
export function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement;
    if (!("IntersectionObserver" in window)) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-inview", "");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px 0px 0px", threshold: 0 },
    );

    const track = (el: Element) => {
      if (el.hasAttribute("data-inview")) return;
      if (!root.classList.contains("reveal-ready")) {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) {
          el.setAttribute("data-inview", "");
          return;
        }
      }
      io.observe(el);
    };

    document.querySelectorAll(".reveal").forEach(track);
    root.classList.add("reveal-ready");

    const mo = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches(".reveal")) track(node);
          node.querySelectorAll(".reveal").forEach(track);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
