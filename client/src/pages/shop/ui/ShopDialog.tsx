import { Basket } from "@/widgets/basket";
import { ProductSearch } from "@/features/search-products";
import type { Catalog, Product } from "@/entities/product";
import { Dialog } from "@/shared/ui";
import ProductDetails from "./ProductDetails";

export type ShopPanel = "basket" | "search" | Product;

type ShopDialogProps = {
  panel: ShopPanel;
  catalog: Catalog;
  onOpen: (panel: ShopPanel) => void;
  onClose: () => void;
};

export default function ShopDialog({
  panel,
  catalog,
  onOpen,
  onClose,
}: ShopDialogProps) {
  if (panel === "basket") {
    return <Basket onClose={onClose} />;
  }

  if (panel === "search") {
    return (
      <Dialog onClose={onClose} focusInput>
        <ProductSearch catalog={catalog} onSelect={onOpen} />
      </Dialog>
    );
  }

  const product = catalog.products.find((item) => item.id === panel.id) ?? panel;
  return (
    <Dialog onClose={onClose} variant="detail">
      <ProductDetails
        key={product.id}
        product={product}
        onAdded={() => onOpen("basket")}
      />
    </Dialog>
  );
}
