import type Database from "better-sqlite3";
import type {
  Inventory,
  Product,
  ProductCatalog,
  StockItem,
} from "./product.types.js";

export function createProductRepository(
  db: Database.Database,
): ProductCatalog & Inventory {
  // Prepare on first use and reuse the statements across basket lines.
  let lookup: Database.Statement<[number], StockItem>;
  let deduct: Database.Statement;
  let restore: Database.Statement;

  return {
    count() {
      const count = db.prepare<[], number>("SELECT COUNT(*) FROM products");
      return count.pluck().get()!;
    },

    list(limit, offset) {
      const page = db.prepare<[number, number], Product>(`
        SELECT id, name, description, stock,
               price_cents AS priceCents, image_url AS imageUrl
        FROM products
        ORDER BY id ASC
        LIMIT ? OFFSET ?
      `);
      return page.all(limit, offset);
    },

    findById(id) {
      lookup ??= db.prepare<[number], StockItem>(`
        SELECT id, name, price_cents AS priceCents, stock
        FROM products WHERE id = ?
      `);
      return lookup.get(id);
    },

    deductStock(productId, quantity) {
      deduct ??= db.prepare(`
        UPDATE products SET stock = stock - @quantity
        WHERE id = @productId AND stock >= @quantity
      `);
      return deduct.run({ productId, quantity }).changes === 1;
    },

    restoreStock(productId, quantity) {
      restore ??= db.prepare(
        "UPDATE products SET stock = stock + ? WHERE id = ?",
      );
      if (restore.run(quantity, productId).changes !== 1) {
        throw new Error("Could not restore stock");
      }
    },
  };
}
