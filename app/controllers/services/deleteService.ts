import prisma from "@/lib/prisma";
import { z } from "zod";

export const ServiceDeleteSchema = z
  .object({
    id: z.uuid(),
  })
  .strict();

export type ServiceDelete = z.infer<typeof ServiceDeleteSchema>;

export async function deleteService(input: unknown) {
  const { id } = ServiceDeleteSchema.parse(input);

  return prisma.service.update({
    where: { id },
    data: { status: "DELETED" },
  });
}
