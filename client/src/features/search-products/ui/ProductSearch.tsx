import { useState } from "react";
import {
  Availability,
  CatalogStatus,
  ProductImage,
  type Catalog,
  type Product,
} from "@/entities/product";
import { money } from "@/shared/lib/money";

type ProductSearchProps = {
  catalog: Catalog;
  onSelect: (product: Product) => void;
};

export default function ProductSearch({ catalog, onSelect }: ProductSearchProps) {
  const [term, setTerm] = useState("");
  const search = term.trim().toLowerCase();
  const matches = catalog.products.filter((product) =>
    product.name.toLowerCase().includes(search),
  );

  return (
    <>
      <h2 id="dialog-title">
        Find a <em>piece.</em>
      </h2>
      <input
        type="search"
        aria-label="Search by product name"
        value={term}
        placeholder="Try mug, bowl, vase…"
        onChange={(event) => setTerm(event.target.value)}
      />
      {catalog.products.length === 0 ? (
        <CatalogStatus catalog={catalog} />
      ) : (
        <>
          <span className="hint" role="status">
            {matches.length
              ? matches.length + " matches"
              : "No pieces found. Try another name."}
          </span>
          {matches.map((item) => (
            <button key={item.id} className="result" onClick={() => onSelect(item)}>
              <ProductImage product={item} />
              <span>
                {item.name}
                <Availability stock={item.stock} />
              </span>
              <span>{money(item.priceCents)}</span>
            </button>
          ))}
        </>
      )}
    </>
  );
}
