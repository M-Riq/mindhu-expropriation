import { supabaseAdmin } from "@/lib/supabase/admin";

export interface UpdateUserInput {
  id: string;
  fullName: string;
  email: string;
  role: "administrator" | "supervisor" | "field_agent";
  phone?: string | null;
  status: "active" | "inactive";
}

export async function updateUser(input: UpdateUserInput) {
  // -----------------------------
  // Mise à jour Auth
  // -----------------------------
  if (!input.email.trim()) {
  throw new Error("L'adresse email est obligatoire.");
  }

  const { error: authError } =
    await supabaseAdmin.auth.admin.updateUserById(
      input.id,
      {
        email: input.email.trim(),
        user_metadata: {
          full_name: input.fullName,
        },
      }
    );

  if (authError) {
    throw authError;
  }

  // -----------------------------
  // Mise à jour Profile
  // -----------------------------

  const { error: profileError } =
    await supabaseAdmin
      .from("profiles")
      .update({
        full_name: input.fullName.trim(),
        role: input.role,
        phone: input.phone?.trim() || null,
        status: input.status,
      })
      .eq("id", input.id);

  if (profileError) {
    throw profileError;
  }

  return true;
}