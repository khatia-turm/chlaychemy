import type Database from "better-sqlite3";
import { randomUUID } from "node:crypto";
import { HttpError } from "../errors/http-error.js";
import type { CreateOrderRequest } from "./order.schema.js";

type Order = {
  id: string;
  status: "confirmed" | "fulfilled" | "cancelled";
  currency: "USD";
  subtotalCents: number;
  totalCents: number;
  createdAt: string;
};

type ProductSnapshot = {
  productId: number;
  productName: string;
  unitPriceCents: number;
};

type OrderItem = ProductSnapshot & { quantity: number; lineTotalCents: number };

function checkedCents(amount: number) {
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new HttpError(
      422,
      "ORDER_TOTAL_OUT_OF_RANGE",
      "This order exceeds the supported price range.",
    );
  }
  return amount;
}

function readOrder(db: Database.Database, id: string) {
  const order = db
    .prepare<[string], Order>(
      `
    SELECT id, status, currency, subtotal_cents AS subtotalCents,
           total_cents AS totalCents, created_at AS createdAt
    FROM orders WHERE id = ?
  `,
    )
    .get(id);
  if (!order) throw new HttpError(404, "ORDER_NOT_FOUND", "Order not found.");

  const items = db
    .prepare<[string], OrderItem>(
      `
    SELECT product_id AS productId, product_name AS productName,
           unit_price_cents AS unitPriceCents, quantity, line_total_cents AS lineTotalCents
    FROM order_items WHERE order_id = ? ORDER BY product_id
  `,
    )
    .all(id);
  return { ...order, items };
}

export function getOrder(db: Database.Database, id: string) {
  return db.transaction(() => readOrder(db, id))();
}

export function finishOrder(
  db: Database.Database,
  id: string,
  status: "fulfilled" | "cancelled",
) {
  return db
    .transaction(() => {
      const order = readOrder(db, id);
      if (order.status !== "confirmed") {
        throw new HttpError(
          409,
          "ORDER_ALREADY_CLOSED",
          `This order is already ${order.status}.`,
        );
      }
      db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, id);
      if (status === "cancelled") {
        const restore = db.prepare(
          "UPDATE products SET stock = stock + ? WHERE id = ?",
        );
        for (const item of order.items) {
          if (restore.run(item.quantity, item.productId).changes !== 1) {
            throw new Error("Could not restore stock");
          }
        }
      }
      return { ...order, status };
    })
    .immediate();
}

export function createOrder(
  db: Database.Database,
  { items }: CreateOrderRequest,
) {
  const saveOrder = db.transaction(() => {
    const findProduct = db.prepare<
      [number],
      ProductSnapshot & { stock: number }
    >(`
      SELECT id AS productId, name AS productName, price_cents AS unitPriceCents, stock
      FROM products WHERE id = ?
    `);
    const deduct = db.prepare(`
      UPDATE products SET stock = stock - @quantity
      WHERE id = @productId AND stock >= @quantity
    `);

    let subtotalCents = 0;
    const lines = items.map(({ productId, quantity }) => {
      const product = findProduct.get(productId);
      if (!product) {
        throw new HttpError(
          422,
          "PRODUCT_NOT_FOUND",
          `Product ${productId} is no longer available. Remove it from your basket.`,
        );
      }
      if (deduct.run({ productId, quantity }).changes !== 1) {
        throw new HttpError(
          409,
          "INSUFFICIENT_STOCK",
          product.stock === 0
            ? `${product.productName} is sold out. Remove it from your basket.`
            : `Only ${product.stock} left for ${product.productName}. Please reduce the quantity.`,
          { productId, available: product.stock },
        );
      }
      const lineTotalCents = checkedCents(product.unitPriceCents * quantity);
      subtotalCents = checkedCents(subtotalCents + lineTotalCents);
      return {
        productId,
        productName: product.productName,
        unitPriceCents: product.unitPriceCents,
        quantity,
        lineTotalCents,
      };
    });

    const id = randomUUID();
    const totalCents = subtotalCents;
    db.prepare(
      `
      INSERT INTO orders (id, subtotal_cents, total_cents) VALUES (?, ?, ?)
    `,
    ).run(id, subtotalCents, totalCents);

    const insertItem = db.prepare(`
      INSERT INTO order_items (
        order_id, product_id, product_name, unit_price_cents, quantity, line_total_cents
      ) VALUES (
        @orderId, @productId, @productName, @unitPriceCents, @quantity, @lineTotalCents
      )
    `);
    for (const line of lines) {
      insertItem.run({ orderId: id, ...line });
    }

    const order = readOrder(db, id);
    if (order.items.length !== lines.length) {
      throw new Error("Incomplete order write");
    }
    return order;
  });

  // Acquire SQLite's write lock before reading prices or competing for stock.
  return saveOrder.immediate();
}
