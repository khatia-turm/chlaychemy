import { randomUUID } from "node:crypto";
import type { Transactions } from "../../db/transaction.types.js";
import type { Inventory } from "../products/product.types.js";
import {
  InsufficientStockError,
  OrderAlreadyClosedError,
  OrderNotFoundError,
  OrderTotalOutOfRangeError,
  ProductNotFoundError,
} from "./order.errors.js";
import type {
  CreateOrderRequest,
  FinalOrderStatus,
  OrderItem,
  OrderRepository,
  OrderService,
} from "./order.types.js";

function checkedCents(amount: number) {
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new OrderTotalOutOfRangeError();
  }
  return amount;
}

export function createOrderService(
  orders: OrderRepository,
  inventory: Inventory,
  transactions: Transactions,
): OrderService {
  function readOrder(id: string) {
    const order = orders.findById(id);
    if (!order) {
      throw new OrderNotFoundError();
    }
    return order;
  }

  function getOrder(id: string) {
    return transactions.read(() => readOrder(id));
  }

  function purchaseItem(productId: number, quantity: number): OrderItem {
    const product = inventory.findById(productId);
    if (!product) {
      throw new ProductNotFoundError(productId);
    }
    if (!inventory.deductStock(productId, quantity)) {
      throw new InsufficientStockError(product);
    }

    return {
      productId,
      productName: product.name,
      unitPriceCents: product.priceCents,
      quantity,
      lineTotalCents: checkedCents(product.priceCents * quantity),
    };
  }

  function createOrder({ items }: CreateOrderRequest) {
    return transactions.write(() => {
      const lines: OrderItem[] = [];
      let subtotalCents = 0;
      for (const { productId, quantity } of items) {
        const line = purchaseItem(productId, quantity);
        subtotalCents = checkedCents(subtotalCents + line.lineTotalCents);
        lines.push(line);
      }

      const id = randomUUID();
      orders.insert({
        id,
        subtotalCents,
        totalCents: subtotalCents,
        items: lines,
      });

      const order = readOrder(id);
      if (order.items.length !== lines.length) {
        throw new Error("Incomplete order write");
      }
      return order;
    });
  }

  function finishOrder(id: string, status: FinalOrderStatus) {
    return transactions.write(() => {
      const order = readOrder(id);
      if (order.status !== "confirmed") {
        throw new OrderAlreadyClosedError(order.status);
      }

      orders.updateStatus(id, status);
      if (status === "cancelled") {
        for (const item of order.items) {
          inventory.restoreStock(item.productId, item.quantity);
        }
      }
      return { ...order, status };
    });
  }

  return { getOrder, createOrder, finishOrder };
}
