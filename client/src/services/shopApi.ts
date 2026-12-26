import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  CreateOrderRequest,
  Order,
  ProductsResponse,
} from "../types/shop";

export const shopApi = createApi({
  reducerPath: "shopApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/api/", timeout: 10000 }),
  endpoints: (builder) => ({
    getProducts: builder.query<
      ProductsResponse,
      { page: number; pageSize: number }
    >({
      query: (params) => ({ url: "products", params }),
    }),
    createOrder: builder.mutation<{ order: Order }, CreateOrderRequest>({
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

export const { useGetProductsQuery, useCreateOrderMutation } = shopApi;
