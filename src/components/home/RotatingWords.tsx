/**
 * Shows one phrase at a time. Every phrase sits in the same grid cell, so the block is
 * always as tall as the longest phrase and the page never jumps when it changes.
 * Hidden from screen readers: the hero reads the whole list once instead.
 */
export function RotatingWords({
  words,
  index,
  className = "",
}: {
  words: string[];
  index: number;
  className?: string;
}) {
  const count = Math.max(words.length, 1);
  const active = ((index % count) + count) % count;
  return (
    <span aria-hidden className={`grid ${className}`}>
      {words.map((word, i) => {
        const state = i === active ? "in" : i === (active - 1 + count) % count ? "out" : "next";
        return (
          <span
            key={`${i}-${word}`}
            data-state={state}
            className="col-start-1 row-start-1 transition-[opacity,transform,filter] duration-700 ease-[var(--ease-out-expo)] data-[state=in]:translate-y-0 data-[state=in]:opacity-100 data-[state=in]:blur-0 data-[state=next]:translate-y-[0.35em] data-[state=next]:opacity-0 data-[state=next]:blur-[6px] data-[state=out]:-translate-y-[0.35em] data-[state=out]:opacity-0 data-[state=out]:blur-[6px]"
          >
            {word}
          </span>
        );
      })}
    </span>
  );
}
