import { useState } from "react";
import { useDispatch } from "react-redux";
import { cacheOrder } from "@/entities/order";
import { useCancelOrderMutation, type Order } from "@/shared/api";
import { Icon } from "@/shared/ui";
import CancelConfirmation from "./CancelConfirmation";

type OrderActionsProps = {
  order?: Order;
  isFetching: boolean;
  refetch: () => void;
};

export default function OrderActions({
  order,
  isFetching,
  refetch,
}: OrderActionsProps) {
  const dispatch = useDispatch();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancel, cancellation] = useCancelOrderMutation();
  const busy = cancellation.isLoading || isFetching;
  const canCancel = order?.status === "confirmed";

  async function cancelOrder() {
    if (!order || !canCancel || busy) {
      return;
    }

    setConfirmCancel(false);
    const result = await cancel(order.id);
    if (result.data) {
      dispatch(cacheOrder(result.data.order));
    } else {
      refetch();
    }
  }

  function refreshStatus() {
    cancellation.reset();
    refetch();
  }

  return (
    <>
      {cancellation.isError && canCancel && (
        <p role="alert">
          We couldn’t confirm the cancellation. Refresh the status before trying
          again.
        </p>
      )}
      <a className="cta" href="#top">
        Keep browsing <Icon name="arrow" />
      </a>
      {(!order || canCancel) && (
        <div className="order-actions">
          {canCancel && confirmCancel ? (
            <CancelConfirmation
              disabled={busy}
              onKeep={() => setConfirmCancel(false)}
              onConfirm={cancelOrder}
            />
          ) : (
            <>
              <button className="underlink" disabled={busy} onClick={refreshStatus}>
                {isFetching ? "Checking…" : "Refresh status"}
              </button>
              {canCancel && (
                <button
                  className="underlink"
                  disabled={busy}
                  onClick={() => setConfirmCancel(true)}
                >
                  {cancellation.isLoading ? "Cancelling…" : "Cancel order"}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </>
  );
}
