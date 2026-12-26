import { useAppDispatch, useAppSelector } from "../app/hooks";
import { removeItem, updateQuantity } from "../features/cart/cartSlice";
import {
  selectSubtotalCents,
  selectTotalCents,
} from "../features/cart/cartSelectors";
import { money } from "../lib/collection";
import { shopApi, type useCreateOrderMutation } from "../services/shopApi";
import Totals from "./Totals";
import { Availability, ProductImage } from "./Collection";
import { Daisy, Icon } from "./Illustrations";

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
  const { items, lastOrderId } = useAppSelector((state) => state.cart);
  const subtotalCents = useAppSelector(selectSubtotalCents);
  const totalCents = useAppSelector(selectTotalCents);
  const dispatch = useAppDispatch();
  const [createOrder, { isLoading, error, data, reset }] = checkout;
  const failure = checkoutError(error);
  const validTotal = Number.isSafeInteger(totalCents);
  const overStock = items.some((item) => item.quantity > item.stock);

  function changeQuantity(id: number, quantity: number) {
    if (
      failure?.code === "ORDER_TOTAL_OUT_OF_RANGE" ||
      failure?.code === "INSUFFICIENT_STOCK"
    )
      reset();
    dispatch(updateQuantity({ id, quantity }));
  }

  async function placeOrder() {
    if (isLoading || !items.length || !validTotal || overStock) return;
    const result = await createOrder({
      items: items.map(({ id, quantity }) => ({ productId: id, quantity })),
    });
    if (!result.data) return;
    const id = result.data.order.id;
    dispatch(
      shopApi.util.upsertQueryEntries([
        { endpointName: "getOrder", arg: id, value: result.data },
      ]),
    );
    window.location.hash = "/orders/" + id;
  }

  if (data) return <h2 id="dialog-title">Opening receipt…</h2>;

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
                  <Availability stock={item.stock} />
                  {failure?.code === "PRODUCT_NOT_FOUND" && (
                    <small>Product {item.id}</small>
                  )}
                  <div className="quantity">
                    <button
                      aria-label={"Decrease " + item.name}
                      disabled={
                        isLoading || item.quantity <= 1 || item.stock === 0
                      }
                      onClick={() =>
                        changeQuantity(
                          item.id,
                          Math.min(item.stock, item.quantity - 1),
                        )
                      }
                    >
                      <Icon name="minus" />
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      aria-label={"Increase " + item.name}
                      disabled={
                        isLoading || item.quantity >= Math.min(99, item.stock)
                      }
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
          {failure ? (
            <p role="alert">{failure.message}</p>
          ) : (
            overStock && (
              <p role="alert">
                Stock has changed. Reduce the quantity or remove sold-out
                pieces.
              </p>
            )
          )}
          <button
            className="cta"
            disabled={isLoading || !validTotal || overStock}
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
      {lastOrderId && !isLoading && (
        <a className="underlink keep-browsing" href={"#/orders/" + lastOrderId}>
          View last order
        </a>
      )}
    </>
  );
}
