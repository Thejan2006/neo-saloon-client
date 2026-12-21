import { z } from "zod";

export const ServiceCategoryCreationSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    description: z.string().trim().max(500).optional(),
    isActive: z.boolean().optional(),
  })
  .strict();

export const ServiceCategoryUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    description: z.string().trim().max(500).nullable().optional(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine(
    (fields) => Object.values(fields).some((value) => value !== undefined),
    "At least one category field must be provided",
  );
