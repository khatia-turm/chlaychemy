import { money } from "../lib/money";

type TotalsProps = {
  subtotalCents: number;
  totalCents: number;
};

export default function Totals({
  subtotalCents,
  totalCents,
}: TotalsProps) {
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
