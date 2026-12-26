import type { RootState } from "../../app/store";

export const selectSubtotalCents = ({ cart }: Pick<RootState, "cart">) =>
  cart.items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);

export const selectTotalCents = selectSubtotalCents;
