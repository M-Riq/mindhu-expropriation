import { createSupabaseServerClient } from "@/lib/supabase/server";
import { can } from "./can";
import type { Permission } from "./permissions";

export class AuthorizationError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = "AuthorizationError";
  }
}

export async function requirePermission(
  permission: Permission
) {
  const supabase = await createSupabaseServerClient();

  const session = await supabase.auth.getSession();

  console.log("SESSION :", session.data.session);

  // Utilisateur connecté
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  console.log("USER :", user);
  console.log("AUTH ERROR :", authError);

  if (authError || !user) {
    throw new AuthorizationError(
      "Utilisateur non authentifié.",
      401
    );
  }

  // Profil
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, role, status")
    .eq("id", user.id)
    .single();

  if (error || !profile) {
    throw new AuthorizationError(
      "Profil introuvable.",
      404
    );
  }

  if (profile.status !== "active") {
    throw new AuthorizationError(
      "Compte désactivé.",
      403
    );
  }

  if (!can(profile.role, permission)) {
    throw new AuthorizationError(
      "Permission refusée.",
      403
    );
  }

  return profile;
}