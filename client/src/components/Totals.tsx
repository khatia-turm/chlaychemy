import { money } from "../lib/collection";
import type { Order } from "../types/shop";

export default function Totals({
  subtotalCents,
  totalCents,
}: Pick<Order, "subtotalCents" | "totalCents">) {
  return (
    <div className="totals" aria-live="polite">
      <p className="subtotal">
        Subtotal <span>{money(subtotalCents)}</span>
      </p>
      <p className="total">
        Total <strong>{money(totalCents)}</strong>
      </p>
    </div>
  );
}
