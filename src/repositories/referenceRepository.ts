import { supabase } from "@/lib/supabase/supabase";

import type {
  PriceReference,
  DepreciationReference,
} from "@/types";

/**
 * Retourne toutes les références de prix
 */
export async function getPriceReferences(): Promise<PriceReference[]> {
  const { data, error } = await supabase
    .from("price_references")
    .select("*")
    .order("classification", {
      ascending: true,
    });

  if (error) {
    console.error("Erreur lors du chargement des références de prix :", error);
    throw error;
  }

  return data ?? [];
}

/**
 * Retourne toutes les références de vétusté
 */
export async function getDepreciationReferences(): Promise<
  DepreciationReference[]
> {
  const { data, error } = await supabase
    .from("depreciation_references")
    .select("*")
    .order("age_min", {
      ascending: true,
    });

  if (error) {
    console.error(
      "Erreur lors du chargement des références de vétusté :",
      error
    );

    throw error;
  }

  return data ?? [];
}

/**
 * Charge toutes les références nécessaires
 * pour les calculs d'indemnisation.
 */
export async function getEvaluationReferences() {

    const [
        prices,
        depreciations,
    ] = await Promise.all([

        getPriceReferences(),

        getDepreciationReferences()

    ]);

    return {

        prices,

        depreciations

    };

}