import { AddToBasketButton } from "@/features/add-to-basket";
import { Availability, ProductImage, type Product } from "@/entities/product";
import { money } from "@/shared/lib/money";

type ProductCardProps = {
  product: Product;
  onSelect: (product: Product) => void;
  onAdded: () => void;
};

export default function ProductCard({
  product,
  onSelect,
  onAdded,
}: ProductCardProps) {
  return (
    <article>
      <button
        className="preview"
        onClick={() => onSelect(product)}
        aria-label={"View " + product.name}
      >
        <ProductImage product={product} />
        <span className="caption">
          {product.name} <small>{money(product.priceCents)}</small>
        </span>
        <Availability stock={product.stock} />
      </button>
      {product.stock > 0 && (
        <AddToBasketButton compact product={product} onAdded={onAdded} />
      )}
    </article>
  );
}
