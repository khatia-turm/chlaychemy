import type { Product } from "@/shared/api";

export type CartLine = Product & { quantity: number };
export type CartState = { items: CartLine[]; lastOrderId?: string };

const MAX_DISTINCT_PRODUCTS = 100;
export const MAX_QUANTITY_PER_PRODUCT = 99;

export function quantityLimit(product: Product) {
  return Math.min(MAX_QUANTITY_PER_PRODUCT, product.stock);
}

// The cart and catalog can have different stock counts after checkout.
export function getAddStatus(items: CartLine[], product: Product) {
  const existingItem = items.find((item) => item.id === product.id);
  if (!existingItem) {
    const canAdd = product.stock > 0 && items.length < MAX_DISTINCT_PRODUCTS;
    return { existingItem, canAdd };
  }

  const limit = Math.min(existingItem.stock, quantityLimit(product));
  return { existingItem, canAdd: existingItem.quantity < limit };
}
