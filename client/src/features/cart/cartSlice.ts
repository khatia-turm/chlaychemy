import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Product } from "../../types/shop";

export type CartLine = Product & { quantity: number };
type CartState = { items: CartLine[] };
const initialState: CartState = { items: [] };

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    clearCart() {
      return initialState;
    },
    addItem(state, { payload }: PayloadAction<Product>) {
      const item = state.items.find((line) => line.id === payload.id);
      if (item) {
        if (item.quantity < 99) item.quantity += 1;
      } else if (state.items.length < 100) {
        state.items.push({ ...payload, quantity: 1 });
      }
    },
    removeItem(state, { payload }: PayloadAction<number>) {
      state.items = state.items.filter((item) => item.id !== payload);
    },
    updateQuantity(
      state,
      { payload }: PayloadAction<{ id: number; quantity: number }>,
    ) {
      if (
        !Number.isInteger(payload.quantity) ||
        payload.quantity < 1 ||
        payload.quantity > 99
      )
        return;
      const item = state.items.find((line) => line.id === payload.id);
      if (item) item.quantity = payload.quantity;
    },
  },
});

export const { addItem, removeItem, updateQuantity, clearCart } =
  cartSlice.actions;
export default cartSlice.reducer;
