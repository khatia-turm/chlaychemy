import { useCheckout } from "@/features/checkout";
import { receiptHref } from "@/entities/order";
import { CollectionLink, Daisy, Dialog, Totals } from "@/shared/ui";
import BasketItem from "./BasketItem";
import CheckoutSummary from "./CheckoutSummary";

export default function Basket({ onClose }: { onClose: () => void }) {
  const checkout = useCheckout();
  const { items, lastOrderId, isLoading, orderPlaced } = checkout;

  if (orderPlaced) {
    return (
      <Dialog onClose={onClose}>
        <h2 id="dialog-title">Opening receipt…</h2>
      </Dialog>
    );
  }

  return (
    <Dialog onClose={onClose} locked={isLoading}>
      <h2 id="dialog-title">
        Your <em>basket.</em>
      </h2>
      {items.length === 0 ? (
        <div className="empty">
          <Daisy />
          <p>Your basket is empty.</p>
          <Totals subtotalCents={0} totalCents={0} />
          <CollectionLink onClick={onClose} />
        </div>
      ) : (
        <>
          <div className="lines">
            {items.map((item) => (
              <BasketItem
                key={item.id}
                item={item}
                disabled={isLoading}
                showProductId={checkout.failure?.code === "PRODUCT_NOT_FOUND"}
                onChange={checkout.changeQuantity}
                onRemove={checkout.remove}
              />
            ))}
          </div>
          <CheckoutSummary checkout={checkout} onClose={onClose} />
        </>
      )}
      {lastOrderId && !isLoading && (
        <a className="underlink keep-browsing" href={receiptHref(lastOrderId)}>
          View last order
        </a>
      )}
    </Dialog>
  );
}
