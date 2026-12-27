import prisma from "@/lib/prisma";
import {
  ServiceCategoryCreationSchema,
  ServiceCategoryUpdateSchema,
} from "@/types/dto/ServiceCategory";
import { z } from "zod";
import { ServiceManagementError } from "@/app/controllers/services/serviceManagement";

export const ServiceCategoryQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),
    pageNumber: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(25),
  })
  .strict();

function isPrismaError(error: unknown, code: string) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}

export async function listServiceCategories(input: unknown, includeInactive: boolean) {
  const parsed = ServiceCategoryQuerySchema.parse(input);
  const where = {
    ...(includeInactive ? {} : { isActive: true }),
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

  const [totalCount, categories] = await Promise.all([
    prisma.serviceCategory.count({ where }),
    prisma.serviceCategory.findMany({
      where,
      orderBy: { name: "asc" },
      skip: (parsed.pageNumber - 1) * parsed.pageSize,
      take: parsed.pageSize,
      include: { _count: { select: { services: true } } },
    }),
  ]);

  return {
    categories: categories.map(formatCategory),
    pagination: {
      pageNumber: parsed.pageNumber,
      pageSize: parsed.pageSize,
      totalCount,
      totalPages: Math.ceil(totalCount / parsed.pageSize),
    },
  };
}

export async function getServiceCategoryById(id: string, includeInactive: boolean) {
  const category = await prisma.serviceCategory.findUnique({
    where: {
      id,
      ...(includeInactive ? {} : { isActive: true }),
    },
    include: { _count: { select: { services: true } } },
  });

  if (!category) {
    throw new ServiceManagementError("NOT_FOUND", "Service category not found");
  }

  return formatCategory(category);
}

export async function createServiceCategory(input: unknown) {
  const parsed = ServiceCategoryCreationSchema.parse(input);

  try {
    const category = await prisma.serviceCategory.create({
      data: parsed,
      include: { _count: { select: { services: true } } },
    });
    return formatCategory(category);
  } catch (error) {
    if (isPrismaError(error, "P2002")) {
      throw new ServiceManagementError(
        "CONFLICT",
        "A service category with this name already exists",
      );
    }
    throw error;
  }
}

export async function updateServiceCategory(id: string, input: unknown) {
  const parsed = ServiceCategoryUpdateSchema.parse(input);

  try {
    const category = await prisma.serviceCategory.update({
      where: { id },
      data: parsed,
      include: { _count: { select: { services: true } } },
    });
    return formatCategory(category);
  } catch (error) {
    if (isPrismaError(error, "P2025")) {
      throw new ServiceManagementError("NOT_FOUND", "Service category not found");
    }
    if (isPrismaError(error, "P2002")) {
      throw new ServiceManagementError(
        "CONFLICT",
        "A service category with this name already exists",
      );
    }
    throw error;
  }
}

export async function deleteServiceCategory(id: string) {
  const category = await prisma.serviceCategory.findUnique({
    where: { id },
    select: { _count: { select: { services: true } } },
  });

  if (!category) {
    throw new ServiceManagementError("NOT_FOUND", "Service category not found");
  }

  if (category._count.services > 0) {
    throw new ServiceManagementError(
      "CONFLICT",
      "A category with assigned services cannot be deleted",
    );
  }

  try {
    await prisma.serviceCategory.delete({ where: { id } });
  } catch (error) {
    if (isPrismaError(error, "P2025")) {
      throw new ServiceManagementError("NOT_FOUND", "Service category not found");
    }
    if (isPrismaError(error, "P2003")) {
      throw new ServiceManagementError(
        "CONFLICT",
        "A category with assigned services cannot be deleted",
      );
    }
    throw error;
  }
}

function formatCategory(category: {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  _count: { services: number };
}) {
  return {
    id: category.id,
    name: category.name,
    description: category.description,
    isActive: category.isActive,
    serviceCount: category._count.services,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  };
}
