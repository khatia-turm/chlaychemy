import type { Transactions } from "../../db/transaction.types.js";
import type {
  ProductCatalog,
  ProductQuery,
  ProductService,
} from "./product.types.js";

export function createProductService(
  catalog: ProductCatalog,
  transactions: Transactions,
): ProductService {
  function listProducts({ page, pageSize }: ProductQuery) {
    const offset = (page - 1) * pageSize;

    // Keep the page and its count on the same database snapshot.
    return transactions.read(() => {
      const totalItems = catalog.count();
      const products = catalog.list(pageSize, offset);
      return {
        currency: "USD" as const,
        products,
        pagination: {
          page,
          pageSize,
          totalItems,
          totalPages: Math.ceil(totalItems / pageSize),
        },
      };
    });
  }

  return { listProducts };
}
