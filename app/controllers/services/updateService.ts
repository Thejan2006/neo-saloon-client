import prisma from "@/lib/prisma";
import { z } from "zod";

export const ServiceUpdateSchema = z
  .object({
    id: z.uuid(),
    name: z.string().trim().min(1).max(100).optional(),
    description: z.string().trim().min(1).max(500).optional(),
    durationMinutes: z.number().int().min(1).max(480).optional(),
    price: z.number().positive().optional(),
    category: z.string().trim().min(1).max(100).optional(),
  })
  .strict()
  .refine(
    ({ id: _id, ...fields }) => Object.values(fields).some((value) => value !== undefined),
    "At least one service field must be provided",
  );

export type ServiceUpdate = z.infer<typeof ServiceUpdateSchema>;

export async function updateService(input: unknown) {
  const parsed = ServiceUpdateSchema.parse(input);
  const { id, ...data } = parsed;

  return prisma.service.update({
    where: { id },
    data,
  });
}
