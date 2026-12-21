import prisma from "@/lib/prisma";
import { z } from "zod";
import {
  assertValidCategory,
  assertValidStaffIds,
  formatService,
  ServiceManagementError,
} from "@/app/controllers/services/serviceManagement";
import { ServiceStatusSchema } from "@/types/dto/ServiceStatus";

export const ServiceUpdateSchema = z
  .object({
    id: z.uuid(),
    name: z.string().trim().min(1).max(100).optional(),
    description: z.string().trim().min(1).max(500).optional(),
    durationMinutes: z.number().int().min(1).max(480).optional(),
    price: z.number().positive().optional(),
    imageUrl: z.string().trim().url().nullable().optional(),
    categoryId: z.uuid().nullable().optional(),
    staffIds: z.array(z.uuid()).max(50).optional(),
  })
  .strict()
  .refine(
    ({ id: _id, ...fields }) => Object.values(fields).some((value) => value !== undefined),
    "At least one service field must be provided",
  );

export type ServiceUpdate = z.infer<typeof ServiceUpdateSchema>;

export async function updateService(input: unknown) {
  const parsed = ServiceUpdateSchema.parse(input);
  const { id, staffIds, ...data } = parsed;

  if (data.categoryId) {
    await assertValidCategory(data.categoryId);
  }

  const normalizedStaffIds = staffIds ? [...new Set(staffIds)] : undefined;
  if (normalizedStaffIds) {
    await assertValidStaffIds(normalizedStaffIds);
  }

  try {
    const service = await prisma.service.update({
      where: { id },
      data: {
        ...data,
        staffAssignments:
          normalizedStaffIds === undefined
            ? undefined
            : {
                deleteMany: {},
                create: normalizedStaffIds.map((staffId) => ({ staffId })),
              },
      },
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
    if (isPrismaError(error, "P2025")) {
      throw new ServiceManagementError("NOT_FOUND", "Service not found");
    }
    throw error;
  }
}

export async function setServiceStatus(input: unknown) {
  const parsed = ServiceStatusSchema.parse(input);
  try {
    const service = await prisma.service.update({
      where: { id: parsed.id },
      data: { status: parsed.status },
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
    if (isPrismaError(error, "P2025")) {
      throw new ServiceManagementError("NOT_FOUND", "Service not found");
    }
    throw error;
  }
}

function isPrismaError(error: unknown, code: string) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}
