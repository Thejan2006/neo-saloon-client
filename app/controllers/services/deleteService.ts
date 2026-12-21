import prisma from "@/lib/prisma";
import { z } from "zod";
import {
  formatService,
  ServiceManagementError,
} from "@/app/controllers/services/serviceManagement";

export const ServiceDeleteSchema = z
  .object({
    id: z.uuid(),
  })
  .strict();

export type ServiceDelete = z.infer<typeof ServiceDeleteSchema>;

export async function deleteService(input: unknown) {
  const { id } = ServiceDeleteSchema.parse(input);

  try {
    const service = await prisma.service.update({
      where: { id },
      data: { status: "DELETED" },
      include: {
        category: { select: { id: true, name: true, isActive: true } },
        staffAssignments: {
          select: {
            staff: {
              select: { id: true, firstname: true, lastname: true, role: true },
            },
          },
        },
      },
    });

    return formatService(service);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2025"
    ) {
      throw new ServiceManagementError("NOT_FOUND", "Service not found");
    }
    throw error;
  }
}
