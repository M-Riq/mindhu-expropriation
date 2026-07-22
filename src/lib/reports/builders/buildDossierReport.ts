
/**
 * Construit un rapport métier complet
 * à partir des données récupérées depuis les repositories.
 *
 * Le Builder ne connaît ni Excel,
 * ni PDF,
 * ni l'interface utilisateur.
 */

import { evaluateConstruction } from "@/lib/calculations";
import { getDossiers,getEvaluationReferences } from "@/repositories";
import { ConstructioDescription } from "../utils/ConstructionDescription";

import type {
    ReportConstruction,
    ReportDossier,
    DossiersReport,
    ReportSummary
    
} from "../models";

import type { ReportFilters } from "../filters"

import type { Construction,Dossier,PriceReference,DepreciationReference } from "@/types";

export async function buildDossiersReport(
  filters?: ReportFilters
): Promise<DossiersReport> {

  const [
    dossiers,
    references,
  ] = await Promise.all([

    getDossiers(filters),

    getEvaluationReferences(),

  ]);

  const reportDossiers = dossiers.map(dossier =>
    buildDossier(
      dossier,
      references.prices,
      references.depreciations
    )
  );

  const summary = calculateSummary(reportDossiers);

  return {

    dossiers: reportDossiers,

    summary,

  };

}


function buildDossier(
  dossier: Dossier,
  prices: PriceReference[],
  depreciations: DepreciationReference[]
): ReportDossier {

  const constructions =
    dossier.constructions ?? [];

  const reportConstructions =
    constructions.map(construction =>
      buildConstruction(
        construction,
        prices,
        depreciations
      )
    );

  const totalSurface =
    reportConstructions.reduce(

      (total, construction) =>

        total + construction.surface,

      0

    );

  const totalCompensation =
    reportConstructions.reduce(

      (total, construction) =>

        total + construction.compensationValue,

      0

    );

  return {

    id: dossier.id,

    dossierNumber:
      dossier.dossier_number,

    projectId:
      dossier.project_id,

    projectName:
      dossier.project?.name ?? "",

    department:
      dossier.department ?? "",

    subdivision:
      dossier.subdivision ?? "",

    village:
      dossier.village ?? "",

    ownerFirstName:
      dossier.owner_first_name,

    ownerLastName:
      dossier.owner_last_name,

    ownerPhone:
      dossier.owner_phone ?? "",

    ownerNationalId:
      dossier.owner_national_id ?? "",

    createdAt:
      dossier.created_at,

    constructions:
      reportConstructions,

    totalCompensation,

    totalSurface,

  };

}

function buildConstruction(
  construction: Construction,
  prices: PriceReference[],
  depreciations: DepreciationReference[]
): ReportConstruction {

  const evaluation = evaluateConstruction(
    construction,
    prices,
    depreciations
  );

  return {

    id: construction.id,

    constructionName:
      construction.name,

    constructionType:
      construction.construction_type ?? "",

    classification:
      construction.classification ?? "",

    length:
      construction.length,

    width:
      construction.width,

    height:
      construction.height,

    surface:
      evaluation.surfaceArea,

    buildingAge:
      evaluation.buildingAge,

    unitPrice:
      evaluation.pricePerSqm,

    depreciationCoef:
      evaluation.depreciationCoef,

    finishingCoef:
      evaluation.finishingCoef,

    compensationValue:
      evaluation.totalValue,

    description:
      ConstructioDescription(construction),

    photos:
      (construction.photos ?? []).map(
        photo => photo.url
      ),

  };

}

function calculateSummary(
  dossiers: ReportDossier[]
): ReportSummary {

  return {

    totalDossiers: dossiers.length,

    totalConstructions:
      dossiers.reduce(

        (total, dossier) =>

          total + dossier.constructions.length,

        0

      ),

    totalSurface:
      dossiers.reduce(

        (total, dossier) =>

          total + dossier.totalSurface,

        0

      ),

    totalCompensation:
      dossiers.reduce(

        (total, dossier) =>

          total + dossier.totalCompensation,

        0

      ),

  };

}