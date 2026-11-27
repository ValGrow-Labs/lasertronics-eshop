/**
 * Tiny event channel so any "Add to cart" button can open the header's
 * "added to your cart" panel without prop drilling or a global store.
 */
export type AddedItem = { name: string; image?: string; price: number; qty: number };

const EVENT = "lasertronics:cart-added";

export function announceAdded(item: AddedItem) {
  window.dispatchEvent(new CustomEvent<AddedItem>(EVENT, { detail: item }));
}

export function onAdded(handler: (item: AddedItem) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<AddedItem>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
