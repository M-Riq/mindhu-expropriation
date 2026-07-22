
import type { Construction, PriceReference, DepreciationReference } from '../../../types';


/**
 * Génère une description textuelle complète d'une construction.
 * Cette description est utilisée dans les exports Excel, PDF
 * et peut également être affichée dans l'interface utilisateur.
 */

export function ConstructioDescription(
  construction: Construction
): string {
  const parts: string[] = [];

  if (construction.name) {
    parts.push(`Nom : ${construction.name}`);
  }

  if (construction.construction_type) {
    parts.push(`Type d'ouvrage : ${construction.construction_type}`);
  }

  if (construction.classification) {
    parts.push(`Classification : ${construction.classification}`);
  }

  if (construction.foundation_type) {
    parts.push(`Fondations : ${construction.foundation_type}`);
  }

  if (construction.elevation_type) {
    parts.push(`Élévation / Murs : ${construction.elevation_type}`);
  }

  if (construction.roofing_type) {
    parts.push(`Toiture : ${construction.roofing_type}`);
  }

  if (construction.floor_type) {
    parts.push(`Plancher : ${construction.floor_type}`);
  }

  if (construction.joinery_type) {
    parts.push(`Menuiserie : ${construction.joinery_type}`);
  }

  if (construction.finishing_type) {
    parts.push(`Finitions : ${construction.finishing_type}`);
  }

  if (construction.electrified) {
    parts.push("Électrifié : Oui");
  }

  if (construction.equipment?.length) {
    parts.push(
      `Équipements : ${construction.equipment.join(", ")}`
    );
  }

  if (construction.notes) {
    parts.push(`Observations : ${construction.notes}`);
  }

  return parts.join(". ");
}