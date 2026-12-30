import { shopApi, type Order } from "@/shared/api";

export function cacheOrder(order: Order) {
  return shopApi.util.upsertQueryEntries([
    { endpointName: "getOrder", arg: order.id, value: { order } },
  ]);
}
