import { z } from "zod";

export const ServiceCreationSchema = z
  .object({
    id: z.uuid().optional(),
    name: z.string().trim().min(1).max(100),
    description: z.string().trim().min(1).max(500),
    durationMinutes: z.number().int().min(1).max(480),
    price: z.number().positive(),
    imageUrl: z.string().trim().url().optional(),
    categoryId: z.uuid(),
    staffIds: z.array(z.uuid()).max(50).optional(),
  })
  .strict();

export type ServiceCreation = z.infer<typeof ServiceCreationSchema>;
