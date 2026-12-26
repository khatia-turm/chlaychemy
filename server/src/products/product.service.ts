import type Database from "better-sqlite3";
import type { ProductQuery } from "./product.schema.js";

type Product = {
  id: number;
  name: string;
  description: string;
  priceCents: number;
  stock: number;
  imageUrl: string | null;
};

export function listProducts(db: Database.Database, query: ProductQuery) {
  const { page, pageSize } = query;
  const offset = (page - 1) * pageSize;

  // Read the count and page from the same database snapshot.
  const readPage = db.transaction(() => {
    const count = db
      .prepare<
        [],
        { totalItems: number }
      >("SELECT COUNT(*) AS totalItems FROM products")
      .get()!;

    const products = db
      .prepare<[number, number], Product>(
        `
        SELECT id, name, description, stock,
               price_cents AS priceCents, image_url AS imageUrl
        FROM products
        ORDER BY id ASC
        LIMIT ? OFFSET ?
      `,
      )
      .all(pageSize, offset);

    return {
      currency: "USD" as const,
      products,
      pagination: {
        page,
        pageSize,
        totalItems: count.totalItems,
        totalPages: Math.ceil(count.totalItems / pageSize),
      },
    };
  });

  return readPage();
}
