import prisma from "@/lib/prisma";
import { z } from "zod";

export const AppointmentCreationRequestSchema = z
  .object({
    serviceId: z.uuid(),
    startAt: z.iso.datetime(),
    notes: z.string().trim().max(1000).optional(),
  })
  .strict();

export type AppointmentCreationRequest = z.infer<typeof AppointmentCreationRequestSchema>;

export class AppointmentCreationError extends Error {
  constructor(
    public readonly code: "INVALID" | "UNAVAILABLE" | "CONFLICT",
    message: string,
  ) {
    super(message);
  }
}

export async function createAppointment(customerId: string, input: unknown) {
  const parsed = AppointmentCreationRequestSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppointmentCreationError(
      "INVALID",
      parsed.error.issues[0]?.message ?? "Invalid appointment data",
    );
  }

  const startAt = new Date(parsed.data.startAt);
  if (Number.isNaN(startAt.getTime()) || startAt <= new Date()) {
    throw new AppointmentCreationError(
      "INVALID",
      "Appointment start time must be in the future",
    );
  }

  const service = await prisma.service.findUnique({
    where: {
      id: parsed.data.serviceId,
      status: "ACTIVE",
      category: { isActive: true },
    },
    select: {
      id: true,
      name: true,
      price: true,
      durationMinutes: true,
    },
  });

  if (!service) {
    throw new AppointmentCreationError("UNAVAILABLE", "The selected service is unavailable");
  }

  const endAt = new Date(startAt.getTime() + service.durationMinutes * 60_000);
  const conflictingAppointment = await prisma.appointment.findFirst({
    where: {
      serviceId: service.id,
      status: { notIn: ["CANCELLED", "NO_SHOW"] },
      startAt: { lt: endAt },
      endAt: { gt: startAt },
    },
    select: { id: true },
  });

  if (conflictingAppointment) {
    throw new AppointmentCreationError(
      "CONFLICT",
      "This service is already booked for the selected time",
    );
  }

  return prisma.appointment.create({
    data: {
      customerId,
      serviceId: service.id,
      status: "PENDING",
      startAt,
      endAt,
      startTime: startAt,
      endTime: endAt,
      notes: parsed.data.notes,
      note: parsed.data.notes,
      appoinmentServices: {
        create: {
          serviceId: service.id,
          name: service.name,
          price: service.price,
        },
      },
    },
  });
}