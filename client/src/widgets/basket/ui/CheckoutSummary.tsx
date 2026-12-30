import type { Checkout } from "@/features/checkout";
import { Icon, Totals } from "@/shared/ui";

type CheckoutSummaryProps = {
  checkout: Checkout;
  onClose: () => void;
};

export default function CheckoutSummary({
  checkout,
  onClose,
}: CheckoutSummaryProps) {
  const { validTotal, subtotalCents, totalCents, isLoading, canSubmit, placeOrder } =
    checkout;
  const stockWarning = checkout.overStock
    ? "Stock has changed. Reduce the quantity or remove sold-out pieces."
    : undefined;
  const message = checkout.failure?.message ?? stockWarning;

  return (
    <>
      {validTotal ? (
        <Totals subtotalCents={subtotalCents} totalCents={totalCents} />
      ) : (
        <p role="alert">This basket exceeds the supported price range.</p>
      )}
      <p className="hint">
        Final prices are checked when you place your order. No payment is
        taken.
      </p>
      {message && <p role="alert">{message}</p>}
      <button
        className="cta"
        disabled={!canSubmit}
        onClick={placeOrder}
      >
        {isLoading ? "Placing order…" : "Place order"} <Icon name="arrow" />
      </button>
      <button
        className="underlink keep-browsing"
        disabled={isLoading}
        onClick={onClose}
      >
        Keep browsing
      </button>
    </>
  );
}
