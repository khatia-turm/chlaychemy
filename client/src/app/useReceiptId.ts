import { useSyncExternalStore } from "react";

function subscribeToRoute(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function readReceiptId() {
  return /^#\/orders\/([0-9a-f-]+)$/i.exec(window.location.hash)?.[1];
}

export function useReceiptId() {
  return useSyncExternalStore(subscribeToRoute, readReceiptId);
}
