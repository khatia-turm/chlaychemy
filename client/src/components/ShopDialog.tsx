import { useEffect, useRef, useState } from "react";
import { money } from "../lib/collection";
import { useCreateOrderMutation } from "../services/shopApi";
import type { Product } from "../types/shop";
import Basket from "./Basket";
import {
  AddButton,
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
              {item.name}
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
  const detail = typeof panel === "object";
  return (
    <dialog
      className={detail ? "detail" : "drawer"}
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
        {panel === "basket" ? (
          <Basket close={close} checkout={checkout} />
        ) : panel === "search" ? (
          <Search query={query} open={open} />
        ) : (
          <>
            <ProductImage key={panel.id} product={panel} />
            <div className="description">
              <span className="kicker">Claychemy ceramics</span>
              <h2 id="dialog-title">{panel.name}</h2>
              <strong>{money(panel.priceCents)}</strong>
              <p>{panel.description}</p>
              <AddButton product={panel} open={open} />
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
