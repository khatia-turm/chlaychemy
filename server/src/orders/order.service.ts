import type Database from "better-sqlite3";
import { randomUUID } from "node:crypto";
import { HttpError } from "../errors/http-error.js";
import type { CreateOrderRequest } from "./order.schema.js";

type Order = {
  id: string;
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

export function createOrder(
  db: Database.Database,
  { items }: CreateOrderRequest,
) {
  const saveOrder = db.transaction(() => {
    const findProduct = db.prepare<[number], ProductSnapshot>(`
      SELECT id AS productId, name AS productName, price_cents AS unitPriceCents
      FROM products WHERE id = ?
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
      const lineTotalCents = checkedCents(product.unitPriceCents * quantity);
      subtotalCents = checkedCents(subtotalCents + lineTotalCents);
      return { ...product, quantity, lineTotalCents };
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

    const order = db
      .prepare<[string], Order>(
        `
      SELECT id, currency, subtotal_cents AS subtotalCents,
             total_cents AS totalCents, created_at AS createdAt
      FROM orders WHERE id = ?
    `,
      )
      .get(id);
    const savedItems = db
      .prepare<[string], OrderItem>(
        `
      SELECT product_id AS productId, product_name AS productName,
             unit_price_cents AS unitPriceCents, quantity, line_total_cents AS lineTotalCents
      FROM order_items WHERE order_id = ? ORDER BY product_id
    `,
      )
      .all(id);

    if (!order || savedItems.length !== lines.length) {
      throw new Error("Incomplete order write");
    }
    return { ...order, items: savedItems };
  });

  return saveOrder.immediate();
}
