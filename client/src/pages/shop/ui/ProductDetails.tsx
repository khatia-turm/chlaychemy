import { AddToBasketButton } from "@/features/add-to-basket";
import { Availability, ProductImage, type Product } from "@/entities/product";
import { money } from "@/shared/lib/money";

type ProductDetailsProps = {
  product: Product;
  onAdded: () => void;
};

export default function ProductDetails({ product, onAdded }: ProductDetailsProps) {
  return (
    <>
      <ProductImage product={product} />
      <div className="description">
        <span className="kicker">Claychemy ceramics</span>
        <h2 id="dialog-title">{product.name}</h2>
        <strong>{money(product.priceCents)}</strong>
        <Availability stock={product.stock} />
        <p>{product.description}</p>
        <AddToBasketButton product={product} onAdded={onAdded} />
      </div>
    </>
  );
}
