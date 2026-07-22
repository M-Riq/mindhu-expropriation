"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";

import { usePermission } from "./usePermission";
import type { Permission } from "./permissions";

interface Props {
  permission: Permission;
  children: ReactNode;
}

export function ProtectedPage({
  permission,
  children,
}: Props) {
  const router = useRouter();

  const {
    loading,
    allowed,
  } = usePermission(permission);

  useEffect(() => {
    if (!loading && !allowed) {
      router.replace("/unauthorized");
    }
  }, [loading, allowed, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        Chargement...
      </div>
    );
  }

  if (!allowed) {
    return null;
  }

  return <>{children}</>;
}