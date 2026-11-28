import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type SegmentItem = { value: string; label: string; count?: number };

/**
 * Segmented control with a sliding highlight. Scrolls sideways when the options do not fit,
 * and keeps the active option in view.
 */
export function SegmentedControl({
  items,
  value,
  onChange,
  label,
}: {
  items: SegmentItem[];
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef(new Map<string, HTMLButtonElement>());
  const [indicator, setIndicator] = useState<{ x: number; w: number } | null>(null);

  const measure = useCallback(() => {
    const btn = buttonRefs.current.get(value);
    if (!btn) return setIndicator(null);
    setIndicator({ x: btn.offsetLeft, w: btn.offsetWidth });
  }, [value]);

  useIsoLayoutEffect(() => {
    measure();
    const btn = buttonRefs.current.get(value);
    btn?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [measure, value, items.length]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  return (
    <div ref={scrollerRef} className="no-scrollbar overflow-x-auto" role="radiogroup" aria-label={label}>
      <div className="relative inline-flex min-w-full gap-1 rounded-full bg-foreground/[0.04] p-1.5">
        {indicator && (
          <span
            aria-hidden
            className="absolute bottom-1.5 left-0 top-1.5 rounded-full bg-surface shadow-[0_1px_2px_oklch(0.3_0.08_260/0.08),0_6px_16px_-6px_oklch(0.3_0.08_260/0.22)] ring-1 ring-foreground/[0.04] transition-[transform,width] duration-500 ease-[var(--ease-out-expo)]"
            style={{ width: indicator.w, transform: `translateX(${indicator.x}px)` }}
          />
        )}
        {items.map((item) => {
          const selected = item.value === value;
          return (
            <button
              key={item.value}
              ref={(el) => {
                if (el) buttonRefs.current.set(item.value, el);
                else buttonRefs.current.delete(item.value);
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(item.value)}
              className={`relative z-10 inline-flex h-11 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full px-5 text-[15px] font-medium transition-colors duration-500 ${
                selected ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
              {item.count !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[12px] font-medium tabular transition-colors duration-500 ${
                    selected ? "bg-primary/10 text-primary" : "bg-foreground/[0.05] text-muted-foreground"
                  }`}
                >
                  {item.count.toLocaleString("en-LK")}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

type MenuOption = { value: string; label: string; meta?: ReactNode };

/** Pill button that opens a floating option list. Highlights itself when a non-default value is set. */
export function MenuSelect({
  label,
  value,
  defaultValue,
  options,
  onChange,
  icon,
}: {
  label: string;
  value: string;
  defaultValue: string;
  options: MenuOption[];
  onChange: (value: string) => void;
  icon?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value) ?? options[0]!;
  const active = value !== defaultValue;

  const select = (val: string) => {
    onChange(val);
    setOpen(false);
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={`group inline-flex h-12 min-w-0 flex-1 items-center justify-between gap-3 rounded-full px-5 text-[15px] transition-[background-color,box-shadow] duration-500 md:flex-none ${
            active
              ? "bg-primary/10 text-primary ring-1 ring-primary/20"
              : "bg-foreground/[0.04] text-foreground hover:bg-foreground/[0.07]"
          }`}
        >
          <span className="flex min-w-0 items-center gap-2.5">
            {icon && <span className={active ? "text-primary" : "text-muted-foreground"}>{icon}</span>}
            <span className={`hidden lg:inline ${active ? "text-primary/70" : "text-muted-foreground"}`}>{label}</span>
            <span className="truncate font-medium">{current.label}</span>
          </span>
          <ChevronDown
            className={`size-4 shrink-0 transition-transform duration-500 ease-[var(--ease-out-expo)] ${open ? "rotate-180" : ""}`}
            strokeWidth={1.75}
            aria-hidden
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-72 rounded-[1.5rem] border-0 bg-popover p-2 shadow-lift ring-1 ring-foreground/[0.06]"
      >
        <p className="px-4 pb-1 pt-2 text-[12px] font-medium text-muted-foreground">{label}</p>
        <div role="listbox" aria-label={label}>
          {options.map((o) => {
            const selected = o.value === value;
            return (
              <DropdownMenuItem
                key={o.value}
                onSelect={() => select(o.value)}
                onClick={() => select(o.value)}
                className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-[1rem] px-4 py-3 text-left text-[15px] outline-none transition-colors duration-300 ${
                  selected ? "bg-primary/[0.08] font-medium text-primary" : "text-foreground hover:bg-foreground/[0.04]"
                }`}
              >
                <span>{o.label}</span>
                <span className="flex items-center gap-2">
                  {o.meta !== undefined && (
                    <span className={`text-[13px] tabular ${selected ? "text-primary/70" : "text-muted-foreground"}`}>{o.meta}</span>
                  )}
                  {selected && <Check className="size-4" strokeWidth={2} aria-hidden />}
                </span>
              </DropdownMenuItem>
            );
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
