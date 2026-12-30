import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { shopApi, type Product } from "@/shared/api";
import { getAddStatus, quantityLimit, type CartState } from "./cartRules";
import { getStockError } from "./getStockError";

type QuantityChange = { id: number; quantity: number };
const initialState: CartState = { items: [] };

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    clearCart(state) {
      state.items = [];
    },

    addItem(state, action: PayloadAction<Product>) {
      const product = action.payload;
      const { existingItem, canAdd } = getAddStatus(state.items, product);
      if (!canAdd) {
        return;
      }

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({ ...product, quantity: 1 });
      }
    },

    removeItem(state, action: PayloadAction<number>) {
      const productId = action.payload;
      state.items = state.items.filter((item) => item.id !== productId);
    },

    updateQuantity(state, action: PayloadAction<QuantityChange>) {
      const { id, quantity } = action.payload;
      if (!Number.isInteger(quantity) || quantity < 1) {
        return;
      }

      const item = state.items.find((item) => item.id === id);
      if (item && quantity <= quantityLimit(item)) {
        item.quantity = quantity;
      }
    },
  },

  extraReducers(builder) {
    const { createOrder, getProducts } = shopApi.endpoints;

    builder.addMatcher(createOrder.matchFulfilled, (state, action) => {
      state.items = [];
      state.lastOrderId = action.payload.order.id;
    });

    builder.addMatcher(getProducts.matchFulfilled, (state, action) => {
      const { products } = action.payload;
      for (const item of state.items) {
        const product = products.find((product) => product.id === item.id);
        if (product) {
          item.stock = product.stock;
        }
      }
    });

    builder.addMatcher(createOrder.matchRejected, (state, action) => {
      const stockError = getStockError(action.payload);
      if (!stockError) {
        return;
      }

      const { productId, available } = stockError;
      const item = state.items.find((item) => item.id === productId);
      if (item) {
        item.stock = available;
      }
    });
  },
});

export const { addItem, removeItem, updateQuantity, clearCart } =
  cartSlice.actions;
export default cartSlice.reducer;
