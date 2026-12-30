import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { cartReducer } from "@/entities/cart";
import { shopApi } from "@/shared/api";

export const store = configureStore({
  reducer: { cart: cartReducer, [shopApi.reducerPath]: shopApi.reducer },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(shopApi.middleware),
});

setupListeners(store.dispatch);
