import { z } from "zod";

export const OrderCreationRequestSchema = z
  .object({
    items: z
      .array(
        z
          .object({
            productId: z.uuid(),
            quantity: z.number().int().min(1).max(99),
          })
          .strict(),
      )
      .min(1)
      .max(50),
  })
  .strict()
  .superRefine(({ items }, context) => {
    const productIds = new Set<string>();

    items.forEach((item, index) => {
      if (productIds.has(item.productId)) {
        context.addIssue({
          code: "custom",
          message: "Each product may only appear once",
          path: ["items", index, "productId"],
        });
      }

      productIds.add(item.productId);
    });
  });

export type OrderCreationRequest = z.infer<typeof OrderCreationRequestSchema>;
