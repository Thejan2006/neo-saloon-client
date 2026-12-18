import { z } from "zod";

export const ServiceCreationSchema = z
  .object({
    id: z.uuid(),
    name: z.string().trim().min(1).max(100),
    description: z.string().trim().min(1).max(500),
    durationMinutes: z.number().int().min(1).max(480),
    price: z.number().positive(),
    category: z.string().trim().min(1).max(100),
  })
  .strict();

export type ServiceCreation = z.infer<typeof ServiceCreationSchema>;
