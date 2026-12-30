import type { z } from "zod";
import type { productQuerySchema } from "./product.schema.js";

export type ProductQuery = z.infer<typeof productQuerySchema>;

export type Product = {
  id: number;
  name: string;
  description: string;
  priceCents: number;
  stock: number;
  imageUrl: string | null;
};

export type StockItem = Pick<Product, "id" | "name" | "priceCents" | "stock">;

export interface ProductCatalog {
  count(): number;
  list(limit: number, offset: number): Product[];
}

export interface Inventory {
  findById(id: number): StockItem | undefined;
  deductStock(productId: number, quantity: number): boolean;
  restoreStock(productId: number, quantity: number): void;
}

export type ProductPage = {
  currency: "USD";
  products: Product[];
  pagination: ProductQuery & { totalItems: number; totalPages: number };
};

export interface ProductService {
  listProducts(query: ProductQuery): ProductPage;
}
