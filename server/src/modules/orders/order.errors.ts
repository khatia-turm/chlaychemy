import type { StockItem } from "../products/product.types.js";
import type {
  FinalOrderStatus,
  OrderErrorCode,
  StockDetails,
} from "./order.types.js";

export class OrderError extends Error {
  constructor(
    readonly code: OrderErrorCode,
    message: string,
    readonly details?: StockDetails,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class OrderNotFoundError extends OrderError {
  constructor() {
    super("ORDER_NOT_FOUND", "Order not found.");
  }
}

export class OrderAlreadyClosedError extends OrderError {
  constructor(status: FinalOrderStatus) {
    super("ORDER_ALREADY_CLOSED", `This order is already ${status}.`);
  }
}

export class ProductNotFoundError extends OrderError {
  constructor(id: number) {
    super(
      "PRODUCT_NOT_FOUND",
      `Product ${id} is no longer available. Remove it from your basket.`,
    );
  }
}

export class InsufficientStockError extends OrderError {
  constructor({ id, name, stock }: StockItem) {
    const message =
      stock === 0
        ? `${name} is sold out. Remove it from your basket.`
        : `Only ${stock} left for ${name}. Please reduce the quantity.`;

    super("INSUFFICIENT_STOCK", message, { productId: id, available: stock });
  }
}

export class OrderTotalOutOfRangeError extends OrderError {
  constructor() {
    super(
      "ORDER_TOTAL_OUT_OF_RANGE",
      "This order exceeds the supported price range.",
    );
  }
}
