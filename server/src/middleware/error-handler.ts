import type { ErrorRequestHandler } from "express";
import { HttpError } from "../errors/http-error.js";
import { OrderError } from "../modules/orders/order.errors.js";
import type { OrderErrorCode } from "../modules/orders/order.types.js";

const orderErrorStatus: Record<OrderErrorCode, number> = {
  ORDER_NOT_FOUND: 404,
  ORDER_ALREADY_CLOSED: 409,
  PRODUCT_NOT_FOUND: 422,
  INSUFFICIENT_STOCK: 409,
  ORDER_TOTAL_OUT_OF_RANGE: 422,
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof HttpError) {
    res.status(error.status).json({
      error: { code: error.code, message: error.message },
    });
    return;
  }

  if (error instanceof OrderError) {
    res.status(orderErrorStatus[error.code]).json({
      error: { code: error.code, message: error.message, ...error.details },
    });
    return;
  }

  if (
    error instanceof Error &&
    "code" in error &&
    error.code === "SQLITE_BUSY"
  ) {
    res.status(503).json({
      error: {
        code: "DATABASE_BUSY",
        message: "The shop is busy. Please try again shortly.",
      },
    });
    return;
  }

  if (error instanceof Error && "type" in error) {
    if (
      error.type === "charset.unsupported" ||
      error.type === "encoding.unsupported"
    ) {
      res.status(415).json({
        error: {
          code: "UNSUPPORTED_MEDIA_TYPE",
          message: "Send the order as UTF-8 JSON.",
        },
      });
      return;
    }

    if (error.type === "entity.parse.failed") {
      res.status(400).json({
        error: {
          code: "INVALID_JSON",
          message: "Request body must be valid JSON.",
        },
      });
      return;
    }

    if (error.type === "entity.too.large") {
      res.status(413).json({
        error: {
          code: "PAYLOAD_TOO_LARGE",
          message: "Request body must not exceed 32 KB.",
        },
      });
      return;
    }
  }

  console.error("Unhandled API error:", error);
  res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "Unable to complete the request.",
    },
  });
};
