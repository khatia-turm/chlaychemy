import type Database from "better-sqlite3";
import express from "express";
import { errorHandler } from "./middleware/error-handler.js";
import { createOrdersRouter } from "./modules/orders/order.routes.js";
import { createProductsRouter } from "./modules/products/product.routes.js";
import { createServices } from "./services.js";

export function createApp(db: Database.Database) {
  const app = express();
  const { orders, products } = createServices(db);

  app.set("query parser", "simple");
  // Orders validate the media type before parsing the request body.
  app.use("/api/orders", createOrdersRouter(orders));
  app.use(express.json({ limit: "32kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/products", createProductsRouter(products));

  app.use((_req, res) => {
    res.status(404).json({
      error: { code: "NOT_FOUND", message: "API route not found." },
    });
  });

  app.use(errorHandler);

  return app;
}
