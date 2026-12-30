import type { z } from "zod";
import type { createOrderSchema } from "./order.schema.js";

export type CreateOrderRequest = z.infer<typeof createOrderSchema>;
export type FinalOrderStatus = "fulfilled" | "cancelled";

export type OrderItem = {
  productId: number;
  productName: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
};

export type NewOrder = {
  id: string;
  subtotalCents: number;
  totalCents: number;
  items: OrderItem[];
};

export type Order = NewOrder & {
  status: "confirmed" | FinalOrderStatus;
  currency: "USD";
  createdAt: string;
};

export type OrderHeader = Omit<Order, "items">;

export interface OrderRepository {
  findById(id: string): Order | undefined;
  insert(order: NewOrder): void;
  updateStatus(id: string, status: FinalOrderStatus): void;
}

export interface OrderService {
  getOrder(id: string): Order;
  createOrder(request: CreateOrderRequest): Order;
  finishOrder(id: string, status: FinalOrderStatus): Order;
}

export type OrderErrorCode =
  | "ORDER_NOT_FOUND"
  | "ORDER_ALREADY_CLOSED"
  | "PRODUCT_NOT_FOUND"
  | "INSUFFICIENT_STOCK"
  | "ORDER_TOTAL_OUT_OF_RANGE";

export type StockDetails = { productId: number; available: number };
