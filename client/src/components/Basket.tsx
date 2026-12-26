import { useAppDispatch, useAppSelector } from "../app/hooks";
import {
  clearCart,
  removeItem,
  updateQuantity,
} from "../features/cart/cartSlice";
import {
  selectSubtotalCents,
  selectTotalCents,
} from "../features/cart/cartSelectors";
import { money } from "../lib/collection";
import type { useCreateOrderMutation } from "../services/shopApi";
import type { Order } from "../types/shop";
import { ProductImage } from "./Collection";
import { Daisy, Icon } from "./Illustrations";

function Totals({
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

function Confirmation({ order, close }: { order: Order; close: () => void }) {
  return (
    <>
      <h2 id="dialog-title">
        Order <em>confirmed.</em>
      </h2>
      <p className="hint">
        Order ID <span className="order-id">{order.id}</span>
      </p>
      {order.items.map((item) => (
        <div className="line" key={item.productId}>
          <div>
            <h3>{item.productName}</h3>
            <small>
              {item.quantity} × {money(item.unitPriceCents)}
            </small>
          </div>
          <strong>{money(item.lineTotalCents)}</strong>
        </div>
      ))}
      <Totals
        subtotalCents={order.subtotalCents}
        totalCents={order.totalCents}
      />
      <button className="cta" onClick={close}>
        Keep browsing <Icon name="arrow" />
      </button>
    </>
  );
}

type Checkout = ReturnType<typeof useCreateOrderMutation>;

function checkoutError(error: Checkout[1]["error"]) {
  if (!error) return;
  if ("data" in error) {
    const data = error.data as {
      error?: { code?: string; message?: string };
    } | null;
    if (typeof data?.error?.message === "string") return data.error;
  }
  return {
    code: "UNKNOWN",
    message:
      "We couldn't confirm your order. It may already have been saved. Trying again could place a second order.",
  };
}

export default function Basket({
  close,
  checkout,
}: {
  close: () => void;
  checkout: Checkout;
}) {
  const items = useAppSelector((state) => state.cart.items);
  const subtotalCents = useAppSelector(selectSubtotalCents);
  const totalCents = useAppSelector(selectTotalCents);
  const dispatch = useAppDispatch();
  const [createOrder, { isLoading, error, data, reset }] = checkout;
  const failure = checkoutError(error);
  const validTotal = Number.isSafeInteger(totalCents);

  function changeQuantity(id: number, quantity: number) {
    if (failure?.code === "ORDER_TOTAL_OUT_OF_RANGE") reset();
    dispatch(updateQuantity({ id, quantity }));
  }

  async function placeOrder() {
    if (isLoading || !items.length || !validTotal) return;
    const result = await createOrder({
      items: items.map(({ id, quantity }) => ({ productId: id, quantity })),
    });
    if (result.data) dispatch(clearCart());
  }

  if (data) return <Confirmation order={data.order} close={close} />;

  return (
    <>
      <h2 id="dialog-title">
        Your <em>basket.</em>
      </h2>
      {!items.length ? (
        <div className="empty">
          <Daisy />
          <p>Your basket is empty.</p>
          <Totals subtotalCents={subtotalCents} totalCents={totalCents} />
          <a className="cta" href="#collection" onClick={close}>
            Shop the collection <Icon name="arrow" />
          </a>
        </div>
      ) : (
        <>
          <div className="lines">
            {items.map((item) => (
              <div className="line" key={item.id}>
                <ProductImage product={item} />
                <div>
                  <h3>{item.name}</h3>
                  {failure?.code === "PRODUCT_NOT_FOUND" && (
                    <small>Product {item.id}</small>
                  )}
                  <div className="quantity">
                    <button
                      aria-label={"Decrease " + item.name}
                      disabled={isLoading || item.quantity <= 1}
                      onClick={() => changeQuantity(item.id, item.quantity - 1)}
                    >
                      <Icon name="minus" />
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      aria-label={"Increase " + item.name}
                      disabled={isLoading || item.quantity >= 99}
                      onClick={() => changeQuantity(item.id, item.quantity + 1)}
                    >
                      <Icon name="plus" />
                    </button>
                  </div>
                </div>
                <div>
                  {Number.isSafeInteger(item.priceCents * item.quantity)
                    ? money(item.priceCents * item.quantity)
                    : "Out of range"}
                  <button
                    className="remove"
                    aria-label={"Remove " + item.name}
                    disabled={isLoading}
                    onClick={() => {
                      reset();
                      dispatch(removeItem(item.id));
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
          {validTotal ? (
            <Totals subtotalCents={subtotalCents} totalCents={totalCents} />
          ) : (
            <p role="alert">This basket exceeds the supported price range.</p>
          )}
          <p className="hint">
            Final prices are checked when you place your order. No payment is
            taken.
          </p>
          {failure && <p role="alert">{failure.message}</p>}
          <button
            className="cta"
            disabled={isLoading || !validTotal}
            onClick={placeOrder}
          >
            {isLoading ? "Placing order…" : "Place order"} <Icon name="arrow" />
          </button>
          <button
            className="underlink keep-browsing"
            disabled={isLoading}
            onClick={close}
          >
            Keep browsing
          </button>
        </>
      )}
    </>
  );
}
