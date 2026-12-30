import { Router } from "express";
import { HttpError } from "../../errors/http-error.js";
import { productQuerySchema } from "./product.schema.js";
import type { ProductService } from "./product.types.js";

export function createProductsRouter(products: ProductService) {
  const router = Router();

  router.get("/", (req, res) => {
    const query = productQuerySchema.safeParse(req.query);

    if (!query.success) {
      throw new HttpError(
        400,
        "INVALID_PAGINATION",
        "page and pageSize must each be a single positive integer without leading zeros. pageSize must be at most 50, and page and its offset must be safe integers.",
      );
    }

    res.json(products.listProducts(query.data));
  });

  return router;
}
