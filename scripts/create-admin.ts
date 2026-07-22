import "dotenv/config";

import { supabaseAdmin } from "@/lib/supabase/admin";

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const fullName = process.env.ADMIN_FULL_NAME;

  if (!email || !password || !fullName) {
    throw new Error(
      "ADMIN_EMAIL, ADMIN_PASSWORD ou ADMIN_FULL_NAME manquant dans .env.local"
    );
  }

  console.log("");
  console.log("========================================");
  console.log(" Création du premier administrateur");
  console.log("========================================");
  console.log("");

  // Vérifie si l'utilisateur existe déjà
  const { data: users, error: listError } =
    await supabaseAdmin.auth.admin.listUsers();

  if (listError) {
    throw listError;
  }

  const existing = users.users.find(
    user => user.email === email
  );

  if (existing) {

    console.log("✅ Administrateur déjà existant.");
    console.log("");
    console.log(`Email : ${email}`);

    return;
  }

  // Création Auth
  const { data, error } =
    await supabaseAdmin.auth.admin.createUser({

      email,

      password,

      email_confirm: true,

      user_metadata: {
        full_name: fullName,
      },

    });

  if (error) {
    throw error;
  }

  // Création Profile
  const { error: profileError } =
    await supabaseAdmin
      .from("profiles")
      .insert({

        id: data.user.id,

        full_name: fullName,

        role: "administrator",

        phone: null,

      });

  if (profileError) {

    // rollback
    await supabaseAdmin.auth.admin.deleteUser(
      data.user.id
    );

    throw profileError;
  }

  console.log("");
  console.log("========================================");
  console.log(" Administrateur créé avec succès");
  console.log("========================================");
  console.log("");

  console.log(`Nom       : ${fullName}`);
  console.log(`Email     : ${email}`);
  console.log(`Mot de passe : ${password}`);
  console.log("");
}

main().catch(error => {

  console.error("");

  console.error("❌ Erreur");

  console.error(error);

  process.exit(1);

});