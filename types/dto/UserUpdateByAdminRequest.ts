import { z } from "zod";

const UserUpdateByAdminRequestSchema = z.object({
  email: z.string().trim().email("Invalid email address").optional(),
  firstName: z.string().trim().min(1, "First name is required").max(50).optional(),
  lastName: z.string().trim().min(1, "Last name is required").max(50).optional(),
  phone: z.string().max(20).optional(),
  profileImage: z.string().url("Invalid profile image URL").optional(),
  password: z.never().optional(),
  id: z.never().optional(),
  role: z.string().trim().min(1).max(50).optional(),
  privileges: z.array(z.string().trim().min(1)).optional(),
  status: z.string().trim().min(1).max(50).optional(),
});

export type UserUpdateByAdminRequestType = z.infer<typeof UserUpdateByAdminRequestSchema>;
export { UserUpdateByAdminRequestSchema };
