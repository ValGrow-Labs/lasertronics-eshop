/**
 * Display helpers for ERP-sourced strings. The InTouch ERP returns some
 * category names in lowercase ("accessories"); show them capitalised.
 */
export function displayCategoryName(name: string | undefined | null): string {
  if (!name) return "";
  const trimmed = name.trim();
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

/** Returns the SKU spec value for a product, if present. */
export function productSku(specs: { label: string; value: string }[] | undefined): string | undefined {
  return specs?.find((s) => s.label.toUpperCase() === "SKU")?.value;
}

/**
 * "Featured" ordering for listings. The ERP reuses a handful of placeholder photos
 * across thousands of items, so items with their own photo come first, shared
 * placeholders after, and test entries with junk names (e.g. "FS") last.
 * Stable: original order is kept inside each group.
 */
export function featuredOrder<T extends { name: string; image?: string }>(list: T[]): T[] {
  const imageUse = new Map<string, number>();
  for (const p of list) if (p.image) imageUse.set(p.image, (imageUse.get(p.image) ?? 0) + 1);
  const rank = (p: T) => {
    if (p.name.trim().length < 4) return 3;
    const uses = p.image ? (imageUse.get(p.image) ?? 0) : Infinity;
    if (uses <= 3) return 0;
    if (uses <= 25) return 1;
    return 2;
  };
  return list
    .map((p, i) => ({ p, i, r: rank(p) }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((x) => x.p);
}
