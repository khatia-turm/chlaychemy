import { useEffect, useRef, useState } from "react";
import { money } from "../lib/collection";
import { useCreateOrderMutation } from "../services/shopApi";
import type { Product } from "../types/shop";
import Basket from "./Basket";
import {
  AddButton,
  Availability,
  CatalogStatus,
  ProductImage,
  type ShopProps,
} from "./Collection";
import { Icon } from "./Illustrations";

export type Panel = "basket" | "search" | Product;

function Search({ query, open }: ShopProps) {
  const [term, setTerm] = useState("");
  const products: Product[] = query.data?.products ?? [];
  const matches = products.filter((item) =>
    item.name.toLowerCase().includes(term.trim().toLowerCase()),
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
      {products.length === 0 ? (
        <CatalogStatus query={query} />
      ) : (
        <>
          <span className="hint" role="status">
            {matches.length
              ? matches.length + " matches"
              : "No pieces found. Try another name."}
          </span>
          {matches.map((item) => (
            <button key={item.id} className="result" onClick={() => open(item)}>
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

export default function ShopDialog({
  panel,
  query,
  close,
  open,
}: ShopProps & { panel: Panel; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const checkout = useCreateOrderMutation();
  const { isLoading, data } = checkout[1];
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.scrollTop = 0;
    const target = dialog.querySelector<HTMLElement>(
      panel === "search" ? "input" : ".dismiss",
    );
    target?.focus({ preventScroll: true });
  }, [panel, data]);
  const products: Product[] = query.data?.products ?? [];
  const active =
    typeof panel === "object"
      ? (products.find((product) => product.id === panel.id) ?? panel)
      : panel;
  return (
    <dialog
      className={typeof active === "object" ? "detail" : "drawer"}
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        if (isLoading) event.preventDefault();
        else close();
      }}
      onClick={(event) => {
        if (!isLoading && event.target === event.currentTarget) close();
      }}
    >
      <div className="sheet">
        <button
          className="dismiss"
          disabled={isLoading}
          onClick={close}
          aria-label="Close"
        >
          <Icon name="close" />
        </button>
        {active === "basket" ? (
          <Basket close={close} checkout={checkout} />
        ) : active === "search" ? (
          <Search query={query} open={open} />
        ) : (
          <>
            <ProductImage key={active.id} product={active} />
            <div className="description">
              <span className="kicker">Claychemy ceramics</span>
              <h2 id="dialog-title">{active.name}</h2>
              <strong>{money(active.priceCents)}</strong>
              <Availability stock={active.stock} />
              <p>{active.description}</p>
              <AddButton product={active} open={open} />
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
