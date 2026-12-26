import { z } from "zod";

function positiveIntegerParameter(defaultValue: number, maximum: number) {
  return z
    .string()
    .regex(/^[1-9]\d*$/)
    .default(String(defaultValue))
    .transform(Number)
    .pipe(z.number().int().min(1).max(maximum));
}

export const productQuerySchema = z
  .object({
    page: positiveIntegerParameter(1, Number.MAX_SAFE_INTEGER),
    pageSize: positiveIntegerParameter(12, 50),
  })
  .refine(({ page, pageSize }) => Number.isSafeInteger((page - 1) * pageSize), {
    message: "The requested page offset is too large.",
  });

export type ProductQuery = z.infer<typeof productQuerySchema>;
