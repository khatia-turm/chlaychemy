import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  CreateOrderRequest,
  Order,
  ProductsResponse,
} from "../types/shop";

export const shopApi = createApi({
  reducerPath: "shopApi",
  tagTypes: ["Products"],
  baseQuery: fetchBaseQuery({ baseUrl: "/api/", timeout: 10000 }),
  endpoints: (builder) => ({
    getProducts: builder.query<
      ProductsResponse,
      { page: number; pageSize: number }
    >({
      query: (params) => ({ url: "products", params }),
      providesTags: ["Products"],
    }),
    getOrder: builder.query<{ order: Order }, string>({
      query: (id) => "orders/" + encodeURIComponent(id),
    }),
    cancelOrder: builder.mutation<{ order: Order }, string>({
      query: (id) => ({
        url: "orders/" + encodeURIComponent(id) + "/cancel",
        method: "POST",
      }),
      invalidatesTags: ["Products"],
    }),
    createOrder: builder.mutation<{ order: Order }, CreateOrderRequest>({
      invalidatesTags: ["Products"],
      query: (body) => ({
        url: "orders",
        method: "POST",
        body,
        validateStatus: (response, result) => {
          const order = result?.order;
          return (
            response.status === 201 &&
            typeof order?.id === "string" &&
            order.id.length > 0 &&
            order.status === "confirmed" &&
            Array.isArray(order.items) &&
            order.items.length === body.items.length &&
            Number.isSafeInteger(order.subtotalCents) &&
            Number.isSafeInteger(order.totalCents)
          );
        },
      }),
    }),
  }),
});

export const {
  useGetProductsQuery,
  useCreateOrderMutation,
  useGetOrderQuery,
  useCancelOrderMutation,
} = shopApi;
