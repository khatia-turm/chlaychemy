import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { SerializedError } from "@reduxjs/toolkit";

export function checkoutError(error: FetchBaseQueryError | SerializedError | undefined) {
  if (!error) {
    return;
  }
  if ("data" in error) {
    const data = error.data as {
      error?: { code?: string; message?: string };
    } | null;
    if (typeof data?.error?.message === "string") {
      return data.error;
    }
  }

  return {
    code: "UNKNOWN",
    message:
      "We couldn't confirm your order. It may already have been saved. Trying again could place a second order.",
  };
}
