import type { RequestUserType } from "@/types/requestUser";

export function canManageServiceResource(
  user: RequestUserType,
  privilege: string,
) {
  return user.role === "ADMIN" || user.privileges.includes(privilege);
}
