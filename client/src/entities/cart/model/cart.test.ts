import { expect, it } from "vitest";
import cartReducer, {
  addItem,
  clearCart,
  removeItem,
  updateQuantity,
} from "./cartSlice";
import {
  selectCanAdd,
  selectSubtotalCents,
  selectTotalCents,
} from "./cartSelectors";

const mug = {
  id: 1,
  name: "Moss Mug",
  priceCents: 2400,
  stock: 3,
  imageUrl: null,
  description: "",
};
const vase = { ...mug, id: 3, name: "Clay Bud Vase", priceCents: 1800 };

it.each([0, -1, 1.5, NaN, Infinity, 100])(
  "rejects an invalid quantity of %s",
  (quantity) => {
    const cart = cartReducer(undefined, addItem({ ...mug, stock: 120 }));
    expect(cartReducer(cart, updateQuantity({ id: mug.id, quantity }))).toEqual(
      cart,
    );
  },
);

it("caps repeat additions at 99 and ignores edits to a missing line", () => {
  const product = { ...mug, stock: 120 };
  const cart = cartReducer(
    cartReducer(undefined, addItem(product)),
    updateQuantity({ id: mug.id, quantity: 99 }),
  );
  expect(cartReducer(cart, addItem(product)).items[0].quantity).toBe(99);
  expect(
    cartReducer(cart, updateQuantity({ id: vase.id, quantity: 2 })),
  ).toEqual(cart);
});

it("limits a basket to 100 distinct pieces and frees a slot on removal", () => {
  let cart = cartReducer(undefined, clearCart());
  for (let id = 1; id <= 101; id++)
    cart = cartReducer(cart, addItem({ ...mug, id }));
  expect(cart.items).toHaveLength(100);
  expect(cart.items.some((line) => line.id === 101)).toBe(false);
  cart = cartReducer(cart, removeItem(1));
  cart = cartReducer(cart, addItem({ ...mug, id: 101 }));
  expect(cart.items.at(-1)?.id).toBe(101);
});

it("blocks sold-out pieces and caps additions and edits at available stock", () => {
  let cart = cartReducer(undefined, addItem({ ...mug, stock: 0 }));
  expect(cart.items).toHaveLength(0);
  for (let i = 0; i < 4; i++) cart = cartReducer(cart, addItem(mug));
  expect(cart.items[0].quantity).toBe(3);
  cart = cartReducer(cart, updateQuantity({ id: mug.id, quantity: 4 }));
  expect(cart.items[0].quantity).toBe(3);
});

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

it.each([[1, 3], [3, 1]])(
  "uses the lower stock count when cart stock is %i and catalog stock is %i",
  (cartStock, catalogStock) => {
    const cart = cartReducer(undefined, addItem({ ...mug, stock: cartStock }));
    const product = { ...mug, stock: catalogStock };
    expect(selectCanAdd(product)({ cart })).toBe(false);
    expect(cartReducer(cart, addItem(product))).toEqual(cart);
  },
);
