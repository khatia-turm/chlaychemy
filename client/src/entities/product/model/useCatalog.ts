import { useGetProductsQuery, type Product } from "@/shared/api";

export function useCatalog() {
  const { data, isError, isFetching, refetch } = useGetProductsQuery(
    { page: 1, pageSize: 50 },
    { refetchOnFocus: true },
  );
  const products: Product[] = data?.products ?? [];

  return { products, isError, isFetching, refetch };
}

export type Catalog = ReturnType<typeof useCatalog>;
