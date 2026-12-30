import { useDispatch, useSelector } from "react-redux";
import {
  removeItem,
  selectCart,
  selectSubtotalCents,
  selectTotalCents,
  updateQuantity,
} from "@/entities/cart";
import { cacheOrder, receiptHref } from "@/entities/order";
import { useCreateOrderMutation } from "@/shared/api";
import { checkoutError } from "./checkoutError";

export function useCheckout() {
  const dispatch = useDispatch();
  const { items, lastOrderId } = useSelector(selectCart);
  const subtotalCents = useSelector(selectSubtotalCents);
  const totalCents = useSelector(selectTotalCents);
  const [createOrder, { isLoading, error, data, reset }] = useCreateOrderMutation();

  const failure = checkoutError(error);
  const validTotal = Number.isSafeInteger(totalCents);
  const overStock = items.some((item) => item.quantity > item.stock);
  const canSubmit = items.length > 0 && validTotal && !overStock && !isLoading;

  function changeQuantity(id: number, quantity: number) {
    if (
      failure?.code === "ORDER_TOTAL_OUT_OF_RANGE" ||
      failure?.code === "INSUFFICIENT_STOCK"
    ) {
      reset();
    }
    dispatch(updateQuantity({ id, quantity }));
  }

  function remove(id: number) {
    reset();
    dispatch(removeItem(id));
  }

  async function placeOrder() {
    if (!canSubmit) {
      return;
    }

    const result = await createOrder({
      items: items.map(({ id, quantity }) => ({ productId: id, quantity })),
    });
    if (result.data) {
      const { order } = result.data;
      dispatch(cacheOrder(order));
      window.location.hash = receiptHref(order.id);
    }
  }

  return {
    items,
    lastOrderId,
    subtotalCents,
    totalCents,
    validTotal,
    overStock,
    canSubmit,
    isLoading,
    orderPlaced: Boolean(data),
    failure,
    changeQuantity,
    remove,
    placeOrder,
  };
}

export type Checkout = ReturnType<typeof useCheckout>;
