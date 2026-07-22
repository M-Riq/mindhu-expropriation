import { supabase } from "@/lib/supabase/supabase";
import type { Profile } from "@/types";

export async function getCurrentUser(): Promise<Profile | null> {
  // Récupère l'utilisateur connecté
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  // Récupère son profil
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select(`id,full_name,role,phone,status,created_at`)
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return null;
  }

  return profile as Profile;
}