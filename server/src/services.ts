import type Database from "better-sqlite3";
import type { Transactions } from "./db/transaction.types.js";
import { createOrderRepository } from "./modules/orders/order.repository.js";
import { createOrderService } from "./modules/orders/order.service.js";
import { createProductRepository } from "./modules/products/product.repository.js";
import { createProductService } from "./modules/products/product.service.js";

export function createServices(db: Database.Database) {
  // Both repositories must participate in the same connection's transaction.
  const products = createProductRepository(db);
  const orders = createOrderRepository(db);
  const transactions: Transactions = {
    read: (operation) => db.transaction(operation)(),
    // Acquire the writer lock before checking stock or order status.
    write: (operation) => db.transaction(operation).immediate(),
  };

  return {
    products: createProductService(products, transactions),
    orders: createOrderService(orders, products, transactions),
  };
}
