import { ROLES } from "./roles";
import type { UserRole } from "./roles";

export const PERMISSIONS: Record<string, readonly UserRole[]> = {
  dashboard: [
    ROLES.ADMINISTRATOR,
    ROLES.SUPERVISOR,
    ROLES.FIELD_AGENT,
  ],

  manageProjects: [
    ROLES.ADMINISTRATOR,
  ],

  manageUsers: [
    ROLES.ADMINISTRATOR,
  ],

  manageReferences: [
    ROLES.ADMINISTRATOR,
  ],

  createDossier: [
    ROLES.ADMINISTRATOR,
    ROLES.SUPERVISOR,
    ROLES.FIELD_AGENT,
  ],

  editDossier: [
    ROLES.ADMINISTRATOR,
    ROLES.SUPERVISOR,
    ROLES.FIELD_AGENT,
  ],

  deleteDossier: [
    ROLES.ADMINISTRATOR,
  ],

  createConstruction: [
    ROLES.ADMINISTRATOR,
    ROLES.SUPERVISOR,
    ROLES.FIELD_AGENT,
  ],

  editConstruction: [
    ROLES.ADMINISTRATOR,
    ROLES.SUPERVISOR,
    ROLES.FIELD_AGENT,
  ],

  deleteConstruction: [
    ROLES.ADMINISTRATOR,
  ],

  exportReports: [
    ROLES.ADMINISTRATOR,
    ROLES.SUPERVISOR,
  ],
};

export type Permission = keyof typeof PERMISSIONS;