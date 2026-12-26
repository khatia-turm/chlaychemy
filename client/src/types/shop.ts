export type Product = {
  id: number;
  name: string;
  description: string;
  priceCents: number;
  imageUrl: string | null;
};

export type ProductsResponse = {
  currency: "USD";
  products: Product[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
};

export type CreateOrderRequest = {
  items: { productId: number; quantity: number }[];
};

export type Order = {
  id: string;
  createdAt: string;
  currency: "USD";
  subtotalCents: number;
  totalCents: number;
  items: {
    productId: number;
    productName: string;
    unitPriceCents: number;
    quantity: number;
    lineTotalCents: number;
  }[];
};
