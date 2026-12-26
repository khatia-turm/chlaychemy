import type { Product } from "../types/shop";

export const categories = [
  { id: "all", label: "All pieces" },
  { id: "morning", label: "Tea & coffee" },
  { id: "table", label: "Tableware" },
  { id: "ritual", label: "Little rituals" },
  { id: "garden", label: "Vases & planters" },
] as const;

export type Category = (typeof categories)[number]["id"];

export function categoryFor(product: Product): Category {
  if (/mug|cup|teapot|tea bowl|milk jug/i.test(product.name)) return "morning";
  if (/vase|planter|wall pocket/i.test(product.name)) return "garden";
  if (/bowl|plate|pitcher|spoon rest/i.test(product.name)) return "table";
  return "ritual";
}

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export const money = (cents: number) => usd.format(cents / 100);
