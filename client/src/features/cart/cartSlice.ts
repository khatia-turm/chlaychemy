import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Product } from "../../types/shop";
import { shopApi } from "../../services/shopApi";

export type CartLine = Product & { quantity: number };
type CartState = { items: CartLine[]; lastOrderId?: string };
const initialState: CartState = { items: [] };

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    clearCart(state) {
      state.items = [];
    },
    addItem(state, { payload }: PayloadAction<Product>) {
      const item = state.items.find((line) => line.id === payload.id);
      if (item) {
        if (item.quantity < Math.min(99, item.stock, payload.stock))
          item.quantity += 1;
      } else if (payload.stock > 0 && state.items.length < 100) {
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
      if (item && payload.quantity <= item.stock)
        item.quantity = payload.quantity;
    },
  },
  extraReducers(builder) {
    builder
      .addMatcher(
        shopApi.endpoints.createOrder.matchFulfilled,
        (state, { payload }) => {
          state.items = [];
          state.lastOrderId = payload.order.id;
        },
      )
      .addMatcher(
        shopApi.endpoints.getProducts.matchFulfilled,
        (state, { payload }) => {
          // Update availability without silently changing the buyer's quantities.
          for (const item of state.items) {
            const product = payload.products.find((p) => p.id === item.id);
            if (product) item.stock = product.stock;
          }
        },
      )
      .addMatcher(
        shopApi.endpoints.createOrder.matchRejected,
        (state, { payload }) => {
          if (payload?.status !== 409) return;
          const { error } = (payload.data ?? {}) as {
            error?: { code: string; productId: number; available: number };
          };
          if (
            error?.code !== "INSUFFICIENT_STOCK" ||
            !Number.isSafeInteger(error.available)
          )
            return;
          const item = state.items.find((line) => line.id === error.productId);
          if (item) item.stock = error.available;
        },
      );
  },
});

export const { addItem, removeItem, updateQuantity, clearCart } =
  cartSlice.actions;
export default cartSlice.reducer;
