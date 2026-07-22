import type { UserRole } from "./roles";
import { PERMISSIONS } from "./permissions";
import type { Permission } from "./permissions";

export function can(
  role: UserRole,
  permission: Permission
): boolean {
  return PERMISSIONS[permission].includes(role);
}