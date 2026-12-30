import type { Order } from "@/shared/api";
import { money } from "@/shared/lib/money";
import { Totals } from "@/shared/ui";

export default function OrderSummary({ order }: { order: Order }) {
  return (
    <>
      <ul>
        {order.items.map((item) => (
          <li key={item.productId}>
            <div>
              <h2>{item.productName}</h2>
              <small>
                {item.quantity} × {money(item.unitPriceCents)}
              </small>
            </div>
            <strong>{money(item.lineTotalCents)}</strong>
          </li>
        ))}
      </ul>
      <Totals
        subtotalCents={order.subtotalCents}
        totalCents={order.totalCents}
      />
    </>
  );
}
