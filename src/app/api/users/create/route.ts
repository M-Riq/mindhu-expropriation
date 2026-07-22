import { NextRequest, NextResponse } from "next/server";

import { createUser } from "@/services/users/createUser";
import { requirePermission } from "@/auth/requirePermissions";
import { cookies } from "next/headers";

const ALLOWED_ROLES = [
  "administrator",
  "supervisor",
  "field_agent",
] as const;

export async function POST(request: NextRequest) {
  try {

    // ------------------------------------
    // Vérification des permissions
    // ------------------------------------
    const cookieStore = cookies();

    console.log(
      "COOKIES:",
      (await cookieStore).getAll()
    );

    await requirePermission("manageUsers");

    const body = await request.json();

    // ------------------------------------
    // Validation
    // ------------------------------------

    if (!body.fullName?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Le nom est obligatoire.",
        },
        {
          status: 400,
        }
      );
    }

    if (!body.email?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "L'adresse email est obligatoire.",
        },
        {
          status: 400,
        }
      );
    }

    if (!body.password?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Le mot de passe est obligatoire.",
        },
        {
          status: 400,
        }
      );
    }

    if (!ALLOWED_ROLES.includes(body.role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Rôle invalide.",
        },
        {
          status: 400,
        }
      );
    }

    // ------------------------------------
    // Création
    // ------------------------------------

    const user = await createUser({
      fullName: body.fullName,
      email: body.email,
      password: body.password,
      role: body.role,
      phone: body.phone,
    });

    return NextResponse.json({
      success: true,
      message: "Utilisateur créé avec succès.",
      user,
    });

  } catch (error) {

    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Erreur interne.",
      },
      {
        status: 500,
      }
    );
  }
}