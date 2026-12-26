import type Database from "better-sqlite3";
import { json, Router } from "express";
import { HttpError } from "../errors/http-error.js";
import { createOrderSchema } from "./order.schema.js";
import { createOrder } from "./order.service.js";

export function createOrdersRouter(db: Database.Database) {
  const router = Router();

  router.post(
    "/",
    (req, _res, next) => {
      if (!req.is("application/json")) {
        throw new HttpError(
          415,
          "UNSUPPORTED_MEDIA_TYPE",
          "Send the order as application/json.",
        );
      }
      next();
    },
    json({ limit: "32kb", strict: false }),
    (req, res) => {
      const order = createOrderSchema.safeParse(req.body);
      if (!order.success) {
        throw new HttpError(
          400,
          "INVALID_ORDER",
          "Send 1 to 100 distinct items with only a positive product ID and a quantity from 1 to 99.",
        );
      }

      const savedOrder = createOrder(db, order.data);
      res.status(201).json({ order: savedOrder });
    },
  );

  return router;
}
