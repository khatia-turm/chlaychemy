import type Database from "better-sqlite3";
import type { OrderHeader, OrderItem, OrderRepository } from "./order.types.js";

export function createOrderRepository(db: Database.Database): OrderRepository {
  return {
    findById(id) {
      const header = db.prepare<[string], OrderHeader>(`
        SELECT id, status, currency, subtotal_cents AS subtotalCents,
               total_cents AS totalCents, created_at AS createdAt
        FROM orders WHERE id = ?
      `).get(id);
      if (!header) {
        return undefined;
      }

      const items = db.prepare<[string], OrderItem>(`
        SELECT product_id AS productId, product_name AS productName,
               unit_price_cents AS unitPriceCents, quantity,
               line_total_cents AS lineTotalCents
        FROM order_items WHERE order_id = ? ORDER BY product_id
      `).all(id);
      return { ...header, items };
    },

    insert({ id, subtotalCents, totalCents, items }) {
      const insertOrder = db.prepare(`
        INSERT INTO orders (id, subtotal_cents, total_cents) VALUES (?, ?, ?)
      `);
      insertOrder.run(id, subtotalCents, totalCents);

      const insertItem = db.prepare(`
        INSERT INTO order_items (
          order_id, product_id, product_name, unit_price_cents, quantity, line_total_cents
        ) VALUES (
          @orderId, @productId, @productName, @unitPriceCents, @quantity, @lineTotalCents
        )
      `);
      for (const item of items) {
        insertItem.run({ orderId: id, ...item });
      }
    },

    updateStatus(id, status) {
      const update = db.prepare("UPDATE orders SET status = ? WHERE id = ?");
      if (update.run(status, id).changes !== 1) {
        throw new Error("Could not update order status");
      }
    },
  };
}
