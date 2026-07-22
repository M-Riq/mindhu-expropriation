import { supabase } from "@/lib/supabase/supabase";
import type { ReportFilters } from "@/lib/reports/filters";

//  responsable de récupérer tous les dossiers.
export async function getAllDossiers() {
     const {data, error} = await supabase.from('dossiers').select(`*, project:projects(id,name), constructions:constructions(*, photos:construction_photos(id, url, caption))'`)
     .order('dossier_number', {
        ascending: true
     })

     if (error) {
       console.error("Erreur lors de la récupération des dossiers :", error);
       throw error;
    }
    return data ?? [];
}

// filtrer les dossier 
export async function getDossiers(
  filters?: ReportFilters
) {
  let query = supabase
    .from("dossiers")
    .select(`
      *,
      project:projects(
        id,
        name
      ),
      constructions:constructions(
        *,
        photos:construction_photos(
          id,
          url,
          caption
        )
      )
    `);

  if (filters?.projectId) {
    query = query.eq("project_id", filters.projectId);
  }

  if (filters?.subdivision) {
    query = query.eq("subdivision", filters.subdivision);
  }

  if (filters?.village) {
    query = query.eq("village", filters.village);
  }

  if (filters?.startDate) {
    query = query.gte("created_at", filters.startDate);
  }

  if (filters?.endDate) {
    query = query.lte("created_at", filters.endDate);
  }

  const { data, error } = await query.order(
    "dossier_number",
    {
      ascending: true,
    }
  );

  if (error) throw error;

  return data ?? [];
}