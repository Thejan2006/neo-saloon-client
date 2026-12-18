import prisma from "@/lib/prisma";
import { ServiceCreationSchema } from "@/types/dto/ServiceCreation";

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

  return prisma.service.upsert({
    where: { id: parsed.id },
    create: {
      id: parsed.id,
      name: parsed.name,
      description: parsed.description,
      durationMinutes: parsed.durationMinutes,
      price: parsed.price,
      category: parsed.category,
      status: "ACTIVE",
    },
    update: {
      name: parsed.name,
      description: parsed.description,
      durationMinutes: parsed.durationMinutes,
      price: parsed.price,
      category: parsed.category,
      status: "ACTIVE",
    },
  });
}

export async function ensureSampleServices() {
  await Promise.all(sampleServices.map((service) => createService(service)));
}

export async function getActiveServices() {
  return prisma.service.findMany({
    where: { status: "ACTIVE" },
    orderBy: [{ category: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      description: true,
      durationMinutes: true,
      price: true,
      category: true,
    },
  });
}
