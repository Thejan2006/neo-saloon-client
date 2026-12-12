import { mediaTypeEnum, ProductStatus } from "@/app/generated/prisma/enums";
import { z } from "zod";

export const ProductStatusSchema = z.enum(ProductStatus);
export const MediaTypeSchema = z.enum(mediaTypeEnum);

export const MediaSchema = z.object({
  url: z.url(),
  type: MediaTypeSchema,
});

export const ProductFieldsSchema = z.object({
  sku: z.string().min(1, "SKU is required").max(50, "SKU must be at most 50 characters"),
  name: z.string().min(1, "Name is required").max(100, "Name must be at most 100 characters"),
  altNames: z.array(z.string().max(100)).optional(),
  description: z.string(),
  stock: z.number().int().min(0, "Stock must be a non-negative integer"),
  status: ProductStatusSchema.optional(),
  price: z.number().min(0, "Price must be a non-negative number"),
  compareAt: z.number().min(0, "Compare-at price must be a non-negative number").optional(),
  brand: z.string().max(100).optional(),
  model: z.string().max(100).optional(),
  media: z.array(MediaSchema),
});

const ProductCreationRequestSchema = ProductFieldsSchema.extend({
  altNames: z.array(z.string().max(100)).default([]),
  status: ProductStatusSchema.default("ACTIVE"),
});

export default ProductCreationRequestSchema;

export type ProductCreationRequest = z.infer<typeof ProductCreationRequestSchema>;
