import prisma from "@/lib/prisma";
import { z } from "zod";

export class ServiceManagementError extends Error {
  constructor(
    public readonly code: "INVALID" | "NOT_FOUND" | "CONFLICT",
    message: string,
  ) {
    super(message);
  }
}

export const ServiceQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),
    categoryId: z.uuid().optional(),
    status: z.enum(["ACTIVE", "INACTIVE", "DELETED"]).optional(),
    pageNumber: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(25),
  })
  .strict();

export async function assertValidCategory(categoryId: string) {
  const category = await prisma.serviceCategory.findUnique({
    where: { id: categoryId },
    select: { id: true, isActive: true },
  });

  if (!category || !category.isActive) {
    throw new ServiceManagementError(
      "INVALID",
      "The selected service category is unavailable",
    );
  }
}

export async function assertValidStaffIds(staffIds: string[]) {
  if (staffIds.length === 0) return;

  const staff = await prisma.user.findMany({
    where: {
      id: { in: [...new Set(staffIds)] },
      role: "STAFF",
      status: "ACTIVE",
    },
    select: { id: true },
  });

  if (staff.length !== new Set(staffIds).size) {
    throw new ServiceManagementError(
      "INVALID",
      "One or more selected staff members are unavailable",
    );
  }
}

export async function listServices(input: unknown, includeInactive: boolean) {
  const parsed = ServiceQuerySchema.parse(input);
  const where = {
    ...(includeInactive
      ? parsed.status
        ? { status: parsed.status }
        : {}
      : { status: "ACTIVE" as const }),
    ...(parsed.categoryId ? { categoryId: parsed.categoryId } : {}),
    ...(includeInactive ? {} : { category: { isActive: true } }),
    ...(parsed.search
      ? {
          OR: [
            { name: { contains: parsed.search, mode: "insensitive" as const } },
            {
              description: {
                contains: parsed.search,
                mode: "insensitive" as const,
              },
            },
          ],
        }
      : {}),
  };

  const [totalCount, services] = await Promise.all([
    prisma.service.count({ where }),
    prisma.service.findMany({
      where,
      orderBy: [{ category: { name: "asc" } }, { name: "asc" }],
      skip: (parsed.pageNumber - 1) * parsed.pageSize,
      take: parsed.pageSize,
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
    }),
  ]);

  return {
    services: services.map(formatService),
    pagination: {
      pageNumber: parsed.pageNumber,
      pageSize: parsed.pageSize,
      totalCount,
      totalPages: Math.ceil(totalCount / parsed.pageSize),
    },
  };
}

export async function getServiceById(id: string, includeInactive: boolean) {
  const service = await prisma.service.findUnique({
    where: {
      id,
      ...(includeInactive ? {} : { status: "ACTIVE" }),
      ...(includeInactive ? {} : { category: { isActive: true } }),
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

  if (!service) {
    throw new ServiceManagementError("NOT_FOUND", "Service not found");
  }

  return formatService(service);
}

export function formatService(service: {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: unknown;
  imageUrl: string | null;
  status: string;
  categoryId: string | null;
  createdAt: Date;
  updatedAt: Date;
  category: { id: string; name: string; isActive: boolean } | null;
  staffAssignments: Array<{
    staff: {
      id: string;
      firstname: string;
      lastname: string;
      role: string;
    };
  }>;
}) {
  return {
    id: service.id,
    name: service.name,
    description: service.description,
    durationMinutes: service.durationMinutes,
    price: service.price,
    imageUrl: service.imageUrl,
    status: service.status,
    isActive: service.status === "ACTIVE",
    categoryId: service.categoryId,
    category: service.category?.name ?? null,
    categoryDetails: service.category,
    staff: service.staffAssignments.map(({ staff }) => staff),
    createdAt: service.createdAt,
    updatedAt: service.updatedAt,
  };
}
