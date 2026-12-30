import { useDispatch, useSelector } from "react-redux";
import { addItem, selectCanAdd } from "@/entities/cart";
import type { Product } from "@/entities/product";
import { Icon } from "@/shared/ui";

export default function AddToBasketButton({
  product,
  onAdded,
  compact = false,
}: {
  product: Product;
  onAdded: () => void;
  compact?: boolean;
}) {
  const dispatch = useDispatch();
  const canAdd = useSelector(selectCanAdd(product));
  const soldOut = product.stock === 0;
  const label = soldOut
    ? "Sold out"
    : canAdd ? "Add to basket" : "Basket limit reached";
  const description = soldOut
    ? product.name + " sold out"
    : canAdd
      ? "Add " + product.name + " to basket"
      : label;

  return (
    <button
      className={compact ? "quick-add" : "cta"}
      aria-label={description}
      title={description}
      disabled={!canAdd}
      onClick={() => {
        dispatch(addItem(product));
        onAdded();
      }}
    >
      {!compact && label}{" "}
      {!soldOut && <Icon name="plus" />}
    </button>
  );
}
