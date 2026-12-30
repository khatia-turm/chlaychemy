import { useState } from "react";
import type { Product } from "@/shared/api";
import { Icon } from "@/shared/ui";

export function Availability({ stock }: { stock: number }) {
  return (
    <span className="availability">
      {stock === 0 ? "Sold out" : stock + " available"}
    </span>
  );
}

export function ProductImage({ product }: { product: Product }) {
  const [failed, setFailed] = useState(false);
  return product.imageUrl && !failed ? (
    <img
      src={product.imageUrl}
      width="1254"
      height="1254"
      loading="lazy"
      alt={product.name}
      onError={() => setFailed(true)}
    />
  ) : (
    <span className="fallback">
      <Icon name="leaf" />
      {product.name}
    </span>
  );
}
