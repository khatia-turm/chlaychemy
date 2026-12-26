import { useEffect, useState } from "react";
import { useAppDispatch } from "../app/hooks";
import { money } from "../lib/collection";
import {
  shopApi,
  useGetOrderQuery,
  useCancelOrderMutation,
} from "../services/shopApi";
import { Daisy, Icon } from "./Illustrations";
import Totals from "./Totals";

export default function OrderConfirmation({ id }: { id: string }) {
  const dispatch = useAppDispatch();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancel, cancellation] = useCancelOrderMutation();
  const { data, isFetching, isError, refetch } = useGetOrderQuery(id, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
  });
  const order = data?.order;
  const busy = cancellation.isLoading || isFetching;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    const previousTitle = document.title;
    document.title = "Order receipt · Claychemy";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  async function cancelOrder() {
    setConfirmCancel(false);
    const result = await cancel(id);
    if (result.data) {
      dispatch(
        shopApi.util.upsertQueryEntries([
          { endpointName: "getOrder", arg: id, value: result.data },
        ]),
      );
    } else {
      refetch();
    }
  }

  return (
    <main className="receipt">
      <Daisy />
      <h1 aria-live="polite">
        {order ? (
          <>
            Order <em>{order.status}.</em>
          </>
        ) : isError ? (
          "Receipt unavailable"
        ) : (
          "Loading receipt…"
        )}
      </h1>
      <p className="order-id">
        Order ID <span>{id}</span>
      </p>
      {order && (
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
      )}
      {isError && (
        <p role="alert">
          We couldn’t load the latest receipt. Check the order ID or try again.
        </p>
      )}
      {cancellation.isError && order?.status === "confirmed" && (
        <p role="alert">
          We couldn’t confirm the cancellation. Refresh the status before trying
          again.
        </p>
      )}
      <a className="cta" href="#top">
        Keep browsing <Icon name="arrow" />
      </a>
      {(!order || order.status === "confirmed") && (
        <div className="order-actions">
          {order && confirmCancel ? (
            <>
              <p>Cancel this order and return the pieces to stock?</p>
              <button
                className="underlink"
                onClick={() => setConfirmCancel(false)}
              >
                Keep order
              </button>
              <button
                className="underlink"
                disabled={busy}
                onClick={cancelOrder}
              >
                Yes, cancel order
              </button>
            </>
          ) : (
            <>
              <button
                className="underlink"
                disabled={busy}
                onClick={() => {
                  cancellation.reset();
                  refetch();
                }}
              >
                {isFetching ? "Checking…" : "Refresh status"}
              </button>
              {order && (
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
    </main>
  );
}
