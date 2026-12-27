import { z } from "zod";

export const ServiceStatusSchema = z
  .object({
    id: z.uuid(),
    status: z.enum(["ACTIVE", "INACTIVE"]),
  })
  .strict();

export type ServiceStatus = z.infer<typeof ServiceStatusSchema>;
