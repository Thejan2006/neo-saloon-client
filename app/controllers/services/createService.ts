import prisma from "@/lib/prisma";
import { ServiceCreationSchema } from "@/types/dto/ServiceCreation";
import {
  assertValidCategory,
  assertValidStaffIds,
  formatService,
  ServiceManagementError,
} from "@/app/controllers/services/serviceManagement";

export const sampleServices = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    name: "Haircut & Style",
    description: "A tailored haircut finished with a professional wash and styling.",
    durationMinutes: 60,
    price: 35,
    category: "Hair",
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    name: "Beard Grooming",
    description: "Beard shaping, trimming, and conditioning for a clean finish.",
    durationMinutes: 30,
    price: 20,
    category: "Grooming",
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    name: "Hair Coloring",
    description: "A customized color service with a consultation and finishing style.",
    durationMinutes: 120,
    price: 70,
    category: "Color",
  },
] as const;

export async function createService(input: unknown) {
  const parsed = ServiceCreationSchema.parse(input);
  await assertValidCategory(parsed.categoryId);
  const staffIds = [...new Set(parsed.staffIds ?? [])];
  await assertValidStaffIds(staffIds);

  try {
    const service = await prisma.service.create({
      data: {
        id: parsed.id,
        name: parsed.name,
        description: parsed.description,
        durationMinutes: parsed.durationMinutes,
        price: parsed.price,
        imageUrl: parsed.imageUrl,
        categoryId: parsed.categoryId,
        status: "ACTIVE",
        staffAssignments: {
          create: staffIds.map((staffId) => ({ staffId })),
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
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new ServiceManagementError(
        "CONFLICT",
        "A service with this id already exists",
      );
    }
    throw error;
  }
}

export async function ensureSampleServices() {
  const categories = new Map<string, string>();

  for (const service of sampleServices) {
    const category = await prisma.serviceCategory.upsert({
      where: { name: service.category },
      create: { name: service.category },
      update: { isActive: true },
      select: { id: true },
    });
    categories.set(service.category, category.id);
  }

  await Promise.all(
    sampleServices.map((service) =>
      prisma.service.upsert({
        where: { id: service.id },
        create: {
          id: service.id,
          name: service.name,
          description: service.description,
          durationMinutes: service.durationMinutes,
          price: service.price,
          categoryId: categories.get(service.category),
          status: "ACTIVE",
        },
        update: {
          name: service.name,
          description: service.description,
          durationMinutes: service.durationMinutes,
          price: service.price,
          categoryId: categories.get(service.category),
          status: "ACTIVE",
        },
      }),
    ),
  );
}

export async function getActiveServices() {
  return prisma.service.findMany({
    where: {
      status: "ACTIVE",
      category: { isActive: true },
    },
    orderBy: [{ category: { name: "asc" } }, { name: "asc" }],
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
  }).then((services) => services.map(formatService));
}
