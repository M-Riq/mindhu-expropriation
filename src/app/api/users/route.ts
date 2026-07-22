import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET() {
  try {

    // -------------------------
    // Auth Users
    // -------------------------

    const {
      data: authData,
      error: authError,
    } = await supabaseAdmin.auth.admin.listUsers();

    if (authError) throw authError;

    // -------------------------
    // Profiles
    // -------------------------

    const {
      data: profiles,
      error: profileError,
    } = await supabaseAdmin
      .from("profiles")
      .select("*");

    if (profileError) throw profileError;

    // -------------------------
    // Fusion
    // -------------------------

    const users = profiles.map((profile) => {

      const authUser = authData.users.find(
        (u) => u.id === profile.id
      );

      return {
        id: profile.id,
        full_name: profile.full_name,
        role: profile.role,
        phone: profile.phone,
        status: profile.status,
        created_at: profile.created_at,

        email: authUser?.email ?? "",
      };

    });

    return NextResponse.json({
      users,
    });

  } catch (error: any) {

    return NextResponse.json(
      {
        message: error.message,
      },
      {
        status: 500,
      }
    );

  }
}