"use client";

import { useAuth } from "@/contexts/AuthContext";
import type { Permission } from "./permissions";

export function usePermission(permission: Permission) {
  const { can, loading } = useAuth();

  return {
    loading,
    allowed: can(permission),
  };
}