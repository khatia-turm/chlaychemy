import { useEffect } from "react";
import { OrderActions } from "@/features/manage-order";
import { OrderSummary } from "@/entities/order";
import { useGetOrderQuery } from "@/shared/api";
import { Daisy, Logo } from "@/shared/ui";

export default function Receipt({ orderId }: { orderId: string }) {
  const { data, isFetching, isError, refetch } = useGetOrderQuery(orderId, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
  });
  const order = data?.order;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    const previousTitle = document.title;
    document.title = "Order receipt · Claychemy";
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <div className="site receipt-page">
      <header>
        <Logo />
      </header>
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
          Order ID <span>{orderId}</span>
        </p>
        {order && <OrderSummary order={order} />}
        {isError && (
          <p role="alert">
            We couldn’t load the latest receipt. Check the order ID or try again.
          </p>
        )}
        <OrderActions
          order={order}
          isFetching={isFetching}
          refetch={refetch}
        />
      </main>
    </div>
  );
}
