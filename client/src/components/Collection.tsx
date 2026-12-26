import { useState } from "react";
import {
  categories,
  categoryFor,
  money,
  type Category,
} from "../lib/collection";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { addItem } from "../features/cart/cartSlice";
import type { useGetProductsQuery } from "../services/shopApi";
import type { Product } from "../types/shop";
import { Icon } from "./Illustrations";
import type { Panel } from "./ShopDialog";

export type ShopProps = {
  query: ReturnType<typeof useGetProductsQuery>;
  open: (panel: Panel) => void;
};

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

export function AddButton({
  product,
  open,
  compact = false,
}: {
  product: Product;
  open: ShopProps["open"];
  compact?: boolean;
}) {
  const dispatch = useAppDispatch();
  const full = useAppSelector(({ cart }) => {
    const line = cart.items.find((item) => item.id === product.id);
    return line
      ? line.quantity >= Math.min(line.stock, product.stock, 99)
      : cart.items.length >= 100;
  });
  const soldOut = product.stock === 0;
  const label = soldOut
    ? product.name + " sold out"
    : full
      ? "Basket limit reached"
      : "Add " + product.name + " to basket";
  return (
    <button
      className={compact ? "quick-add" : "cta"}
      aria-label={label}
      title={label}
      disabled={full || soldOut}
      onClick={() => {
        dispatch(addItem(product));
        open("basket");
      }}
    >
      {!compact && (soldOut ? "Sold out" : full ? label : "Add to basket")}{" "}
      {!soldOut && <Icon name="plus" />}
    </button>
  );
}

export function CatalogStatus({ query }: Pick<ShopProps, "query">) {
  if (query.isError)
    return (
      <div className="status" role="status">
        We couldn’t load the collection.{" "}
        <button className="underlink" onClick={() => query.refetch()}>
          Try again
        </button>
      </div>
    );
  return (
    <p className="status" role="status">
      {query.isFetching ? "Gathering the pieces…" : "No pieces here just yet."}
    </p>
  );
}

export default function Collection({ query, open }: ShopProps) {
  const [category, setCategory] = useState<Category>("all");
  const [expanded, setExpanded] = useState(false);
  const products: Product[] = query.data?.products ?? [];
  const matches = products.filter(
    (product) => category === "all" || categoryFor(product) === category,
  );
  const displayed = expanded ? matches : matches.slice(0, 4);
  return (
    <section id="collection" className="collection wrap" data-reveal="">
      <div className="collection-heading">
        <h2>
          Fresh from <em>the kiln.</em>
        </h2>
        <div className="filters" aria-label="Filter the collection">
          {categories.map((option) => (
            <button
              key={option.id}
              aria-pressed={category === option.id}
              onClick={() => {
                setCategory(option.id);
                setExpanded(false);
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      {displayed.length === 0 ? (
        <CatalogStatus query={query} />
      ) : (
        <div className="pieces" key={category}>
          {displayed.map((product) => (
            <article key={product.id}>
              <button
                className="preview"
                onClick={() => open(product)}
                aria-label={"View " + product.name}
              >
                <ProductImage product={product} />
                <span className="caption">
                  {product.name} <small>{money(product.priceCents)}</small>
                </span>
                <Availability stock={product.stock} />
              </button>
              {product.stock > 0 && (
                <AddButton compact product={product} open={open} />
              )}
            </article>
          ))}
        </div>
      )}
      {matches.length > 4 && (
        <button
          className="underlink see-all"
          aria-expanded={expanded}
          onClick={() => {
            if (expanded)
              document.getElementById("collection")?.scrollIntoView();
            setExpanded(!expanded);
          }}
        >
          {expanded
            ? "Show fewer pieces"
            : "View all " + matches.length + " pieces"}
          <Icon name={expanded ? "minus" : "arrow"} />
        </button>
      )}
    </section>
  );
}
