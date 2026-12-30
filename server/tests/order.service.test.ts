import { expect, it, vi } from "vitest";
import type { Transactions } from "../src/db/transaction.types.js";
import {
  InsufficientStockError,
  OrderAlreadyClosedError,
  OrderNotFoundError,
} from "../src/modules/orders/order.errors.js";
import { createOrderService } from "../src/modules/orders/order.service.js";
import type { OrderRepository } from "../src/modules/orders/order.types.js";
import type { Inventory } from "../src/modules/products/product.types.js";

function setup() {
  const orders = {
    findById: vi.fn<OrderRepository["findById"]>(),
    insert: vi.fn(),
    updateStatus: vi.fn(),
  };
  const inventory = {
    findById: vi.fn<Inventory["findById"]>(),
    deductStock: vi.fn<Inventory["deductStock"]>(),
    restoreStock: vi.fn(),
  };
  const transactions: Transactions = {
    read: (run) => run(),
    write: (run) => run(),
  };
  const service = createOrderService(orders, inventory, transactions);
  return { service, orders, inventory };
}

it("reports a missing receipt as a domain error", () => {
  const { service } = setup();
  expect(() => service.getOrder("missing")).toThrow(OrderNotFoundError);
});

it("stops checkout when the inventory deduction fails", () => {
  const { service, orders, inventory } = setup();
  inventory.findById.mockReturnValue({
    id: 1,
    name: "Moss Mug",
    priceCents: 2400,
    stock: 1,
  });
  inventory.deductStock.mockReturnValue(false);

  const request = { items: [{ productId: 1, quantity: 2 }] };
  expect(() => service.createOrder(request)).toThrow(InsufficientStockError);
  expect(inventory.deductStock).toHaveBeenCalledWith(1, 2);
  expect(orders.insert).not.toHaveBeenCalled();
});

it("leaves a fulfilled order and its stock untouched on cancellation", () => {
  const { service, orders, inventory } = setup();
  orders.findById.mockReturnValue({
    id: "saved",
    status: "fulfilled",
    currency: "USD",
    createdAt: "2026-12-01T00:00:00.000Z",
    subtotalCents: 2400,
    totalCents: 2400,
    items: [
      {
        productId: 1,
        productName: "Moss Mug",
        unitPriceCents: 2400,
        quantity: 1,
        lineTotalCents: 2400,
      },
    ],
  });

  expect(() => service.finishOrder("saved", "cancelled")).toThrow(
    OrderAlreadyClosedError,
  );
  expect(orders.updateStatus).not.toHaveBeenCalled();
  expect(inventory.restoreStock).not.toHaveBeenCalled();
});
