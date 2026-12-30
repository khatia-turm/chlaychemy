import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";

type StockError = { code: string; productId: number; available: number };

export function getStockError(response: FetchBaseQueryError | undefined) {
  if (response?.status !== 409) {
    return;
  }

  const data = response.data as { error?: StockError } | null;
  const error = data?.error;
  if (
    error?.code === "INSUFFICIENT_STOCK" &&
    Number.isSafeInteger(error.available)
  ) {
    return error;
  }
}
