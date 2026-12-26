import { z } from "zod";

const orderItem = z.strictObject({
  productId: z.int().positive(),
  quantity: z.int().min(1).max(99),
});

export const createOrderSchema = z.strictObject({
  items: z
    .array(orderItem)
    .min(1)
    .max(100)
    .refine(
      (items) =>
        new Set(items.map((item) => item.productId)).size === items.length,
      { message: "Each product may appear only once." },
    ),
});

export type CreateOrderRequest = z.infer<typeof createOrderSchema>;
