import { z } from "zod";

const UserSelfUpdateRequestSchema = z.object({
  email: z.string().trim().email("Invalid email address").optional(),
  firstName: z.string().trim().min(1, "First name is required").max(50).optional(),
  lastName: z.string().trim().min(1, "Last name is required").max(50).optional(),
  phone: z.string().max(20).optional(),
  profileImage: z.string().url("Invalid profile image URL").optional(),
  password: z.never().optional(),
  role: z.never().optional(),
  privileges: z.never().optional(),
  status: z.never().optional(),
  id: z.never().optional(),
});

export type UserSelfUpdateRequestType = z.infer<typeof UserSelfUpdateRequestSchema>;
export { UserSelfUpdateRequestSchema };
