import { supabaseAdmin } from "@/lib/supabase/admin";

export interface CreateUserInput {
  fullName: string;
  email: string;
  password: string;
  role: "field_agent" | "supervisor" | "administrator";
  phone?: string | null;
}

export async function createUser(input: CreateUserInput) {
  // Création dans auth.users
  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: {
      full_name: input.fullName,
    },
  });

  if (error) {
    throw error;
  }

  // Création du profil
  const { error: profileError } = await supabaseAdmin
    .from("profiles")
    .insert({
      id: data.user.id,
      full_name: input.fullName,
      role: input.role,
      phone: input.phone ?? null,
      status: "active"
    });

  if (profileError) {
    // Si la création du profil échoue,
    // on supprime l'utilisateur Auth pour éviter un état incohérent.
    await supabaseAdmin.auth.admin.deleteUser(data.user.id);
    throw profileError;
  }

  return data.user;
}