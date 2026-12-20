import type { Product } from "@/data/products";

/**
 * Shop search. A query may hold several terms separated by commas; a product matches
 * when any term appears in its name, slug or spec values (case-insensitive).
 */
export function productMatchesQuery(p: Product, query: string): boolean {
  const terms = query
    .toLowerCase()
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  if (terms.length === 0) return true;
  const name = p.name.toLowerCase();
  const slug = p.slug.toLowerCase();
  const specs = p.specs.map((s) => s.value.toLowerCase());
  return terms.some(
    (t) => name.includes(t) || slug.includes(t) || specs.some((v) => v.includes(t)),
  );
}
