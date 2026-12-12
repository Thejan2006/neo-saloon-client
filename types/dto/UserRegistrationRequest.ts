import { z } from "zod";

const UserRegistrationRequestSchema = z.object({
  email: z.string().trim().email("Invalid email address"),
  firstName: z.string().trim().min(1, "First name is required").max(50),
  lastName: z.string().trim().min(1, "Last name is required").max(50),
  password: z.string().min(8, "Password must be at least 8 characters long"),
  phone: z.string().max(20).optional(),
  privileges: z.never().optional(),
  profileImage: z.string().optional(),
});

export type UserRegistrationRequestType = z.infer<typeof UserRegistrationRequestSchema>;
export { UserRegistrationRequestSchema };
