import { useState } from "react";
import {
  categories,
  categoryFor,
  CatalogStatus,
  type Catalog,
  type Category,
  type Product,
} from "@/entities/product";
import { revealOnScroll } from "@/shared/lib/revealOnScroll";
import { Icon } from "@/shared/ui";
import ProductCard from "./ProductCard";

const PREVIEW_COUNT = 4;

type CollectionProps = {
  catalog: Catalog;
  onSelect: (product: Product) => void;
  onAdded: () => void;
};

export default function Collection({
  catalog,
  onSelect,
  onAdded,
}: CollectionProps) {
  const [category, setCategory] = useState<Category>("all");
  const [expanded, setExpanded] = useState(false);
  const matches = catalog.products.filter(
    (product) => category === "all" || categoryFor(product) === category,
  );
  const displayed = expanded ? matches : matches.slice(0, PREVIEW_COUNT);
  return (
    <section
      id="collection"
      className="collection wrap"
      ref={revealOnScroll}
      data-reveal=""
    >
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
        <CatalogStatus catalog={catalog} />
      ) : (
        <div className="pieces" key={category}>
          {displayed.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelect}
              onAdded={onAdded}
            />
          ))}
        </div>
      )}
      {matches.length > PREVIEW_COUNT && (
        <button
          className="underlink see-all"
          aria-expanded={expanded}
          onClick={() => {
            if (expanded) {
              document.getElementById("collection")?.scrollIntoView();
            }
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
