import { NextRequest, NextResponse } from "next/server";

import { updateUser } from "@/services/users/updateUser";
import { deleteUser } from "@/services/users/deleteUser";
import { requirePermission } from "@/auth/requirePermissions";
import { AuthorizationError } from "@/auth/requirePermissions";

const ALLOWED_ROLES = [
  "administrator",
  "supervisor",
  "field_agent",
] as const;

const ALLOWED_STATUS = [
  "active",
  "inactive",
] as const;

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  
  try {
    await requirePermission("manageUsers");
    const body = await request.json();

    if (!params.id) {
      return NextResponse.json(
        { success: false, message: "Identifiant manquant." },
        { status: 400 }
      );
    }

    if (!body.fullName?.trim()) {
      return NextResponse.json(
        { success: false, message: "Le nom est obligatoire." },
        { status: 400 }
      );
    }

    if (!body.email?.trim()) {
      return NextResponse.json(
        { success: false, message: "L'email est obligatoire." },
        { status: 400 }
      );
    }

    if (!ALLOWED_ROLES.includes(body.role)) {
      return NextResponse.json(
        { success: false, message: "Rôle invalide." },
        { status: 400 }
      );
    }

    if (!ALLOWED_STATUS.includes(body.status)) {
      return NextResponse.json(
        { success: false, message: "Statut invalide." },
        { status: 400 }
      );
    }

    await updateUser({
      id: params.id,
      fullName: body.fullName,
      email: body.email,
      phone: body.phone,
      role: body.role,
      status: body.status,
    });

    return NextResponse.json({
      success: true,
      message: "Utilisateur mis à jour avec succès.",
    });

  } catch (error) {

  console.error(error);

  if (error instanceof AuthorizationError) {

    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      {
        status: error.status,
      }
    );

  }

  return NextResponse.json(
    {
      success: false,
      message: "Erreur interne.",
    },
    {
      status: 500,
    }
  );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requirePermission("manageUsers");
    if (!params.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Identifiant manquant.",
        },
        {
          status: 400,
        }
      );
    }

    await deleteUser(params.id);

    return NextResponse.json({
      success: true,
      message: "Utilisateur supprimé.",
    });

  } catch (error) {

    console.error(error);

  console.error(error);

  if (error instanceof AuthorizationError) {

    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      {
        status: error.status,
      }
    );

  }

  return NextResponse.json(
    {
      success: false,
      message: "Erreur interne.",
    },
    {
      status: 500,
    }
  );
  }
}