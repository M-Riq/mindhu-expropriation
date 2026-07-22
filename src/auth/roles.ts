export const ROLES = {
  ADMINISTRATOR: "administrator",
  SUPERVISOR: "supervisor",
  FIELD_AGENT: "field_agent",
} as const;

export type UserRole =
  (typeof ROLES)[keyof typeof ROLES];