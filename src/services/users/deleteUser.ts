import { supabaseAdmin } from "@/lib/supabase/admin";

export async function deleteUser(id: string) {

    const { error } = await supabaseAdmin.auth.admin.deleteUser(id);

    if (error) {

        throw error;

    }

}