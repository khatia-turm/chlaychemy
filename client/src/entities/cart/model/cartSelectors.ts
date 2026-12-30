import type { Product } from "@/shared/api";
import { getAddStatus, type CartState } from "./cartRules";

type StateWithCart = { cart: CartState };

export const selectCart = (state: StateWithCart) => state.cart;

export function selectCanAdd(product: Product) {
  return ({ cart }: StateWithCart) => getAddStatus(cart.items, product).canAdd;
}

export const selectItemCount = ({ cart }: StateWithCart) =>
  cart.items.reduce((count, item) => count + item.quantity, 0);

export const selectSubtotalCents = ({ cart }: StateWithCart) =>
  cart.items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);

export const selectTotalCents = selectSubtotalCents;
