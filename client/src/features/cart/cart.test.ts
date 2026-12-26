import { expect, it } from "vitest";
import cartReducer, {
  addItem,
  clearCart,
  removeItem,
  updateQuantity,
} from "./cartSlice";
import { selectSubtotalCents, selectTotalCents } from "./cartSelectors";

const mug = {
  id: 1,
  name: "Moss Mug",
  priceCents: 2400,
  imageUrl: null,
  description: "",
};
const vase = { ...mug, id: 3, name: "Clay Bud Vase", priceCents: 1800 };

it("derives both totals in cents as the basket changes", () => {
  let cart = cartReducer(undefined, clearCart());
  function expectTotals(cents: number) {
    expect(selectSubtotalCents({ cart })).toBe(cents);
    expect(selectTotalCents({ cart })).toBe(cents);
  }
  expectTotals(0);
  cart = cartReducer(cart, addItem(mug));
  cart = cartReducer(cart, addItem(mug));
  cart = cartReducer(cart, addItem(vase));
  expect(cart.items).toHaveLength(2);
  expectTotals(6600);
  cart = cartReducer(cart, updateQuantity({ id: 1, quantity: 3 }));
  expectTotals(9000);
  cart = cartReducer(cart, removeItem(3));
  expectTotals(7200);
  cart = cartReducer(cart, clearCart());
  expectTotals(0);
});
