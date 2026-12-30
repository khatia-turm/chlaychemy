import { quantityLimit, type CartLine } from "@/entities/cart";
import { Availability, ProductImage } from "@/entities/product";
import { money } from "@/shared/lib/money";
import { Icon } from "@/shared/ui";

type BasketItemProps = {
  item: CartLine;
  disabled: boolean;
  showProductId: boolean;
  onChange: (id: number, quantity: number) => void;
  onRemove: (id: number) => void;
};

export default function BasketItem({
  item,
  disabled,
  showProductId,
  onChange,
  onRemove,
}: BasketItemProps) {
  const { id, name, quantity, stock } = item;
  const lineTotal = item.priceCents * quantity;
  const decreasedQuantity = Math.min(stock, quantity - 1);

  return (
    <div className="line">
      <ProductImage product={item} />
      <div>
        <h3>{name}</h3>
        <Availability stock={stock} />
        {showProductId && <small>Product {id}</small>}
        <div className="quantity">
          <button
            aria-label={"Decrease " + name}
            disabled={disabled || quantity <= 1 || stock === 0}
            onClick={() => onChange(id, decreasedQuantity)}
          >
            <Icon name="minus" />
          </button>
          <span>{quantity}</span>
          <button
            aria-label={"Increase " + name}
            disabled={disabled || quantity >= quantityLimit(item)}
            onClick={() => onChange(id, quantity + 1)}
          >
            <Icon name="plus" />
          </button>
        </div>
      </div>
      <div>
        {Number.isSafeInteger(lineTotal) ? money(lineTotal) : "Out of range"}
        <button
          className="remove"
          aria-label={"Remove " + name}
          disabled={disabled}
          onClick={() => onRemove(id)}
        >
          Remove
        </button>
      </div>
    </div>
  );
}
