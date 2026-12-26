import type Database from "better-sqlite3";
import express from "express";
import { errorHandler } from "./middleware/error-handler.js";
import { createOrdersRouter } from "./orders/order.routes.js";
import { createProductsRouter } from "./products/product.routes.js";

export function createApp(db: Database.Database) {
  const app = express();

  app.set("query parser", "simple");
  // Orders validate the media type before parsing the request body.
  app.use("/api/orders", createOrdersRouter(db));
  app.use(express.json({ limit: "32kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/products", createProductsRouter(db));

  app.use((_req, res) => {
    res.status(404).json({
      error: { code: "NOT_FOUND", message: "API route not found." },
    });
  });

  app.use(errorHandler);

  return app;
}
