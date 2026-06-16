import type { DepreciationReference, PriceReference, ConstructionEvaluation } from '../types';

export const FINISHING_COEFFICIENTS: Record<string, number> = {
  'Marble': 1.30,
  'Polished Tile': 1.20,
  'Ceramic Tile': 1.15,
  'Faience': 1.10,
  'Paint': 1.00,
  'Plaster': 0.90,
};

export const FINISHING_OPTIONS = Object.keys(FINISHING_COEFFICIENTS);

export function calculateSurfaceArea(length: number, width: number, height?: number | null): number {
  if (height && height > 0) return length * width * height;
  return length * width;
}

export function calculateBuildingAge(constructionYear: number): number {
  return new Date().getFullYear() - constructionYear;
}

export function getDepreciationCoefficient(
  age: number,
  refs: DepreciationReference[]
): number {
  const ref = refs.find((r) => age >= r.age_min && age <= r.age_max);
  return ref ? ref.coefficient : 0.25;
}

export function getPricePerSqm(
  classification: string,
  refs: PriceReference[]
): number {
  const ref = refs.find((r) => r.classification === classification);
  return ref ? ref.price_per_sqm : 0;
}

export function getFinishingCoefficient(finishingType: string | null): number {
  if (!finishingType) return 1.0;
  return FINISHING_COEFFICIENTS[finishingType] ?? 1.0;
}

export function evaluateConstruction(
  construction: {
    length: number;
    width: number;
    height?: number | null;
    construction_year: number | null;
    classification: string | null;
    finishing_type: string | null;
  },
  priceRefs: PriceReference[],
  depreciationRefs: DepreciationReference[]
): ConstructionEvaluation {
  const surfaceArea = calculateSurfaceArea(construction.length, construction.width, construction.height);
  const buildingAge = construction.construction_year
    ? calculateBuildingAge(construction.construction_year)
    : 0;
  const pricePerSqm = construction.classification
    ? getPricePerSqm(construction.classification, priceRefs)
    : 0;
  const depreciationCoef = getDepreciationCoefficient(buildingAge, depreciationRefs);
  const finishingCoef = getFinishingCoefficient(construction.finishing_type);
  const totalValue = surfaceArea * pricePerSqm * depreciationCoef * finishingCoef;

  return { surfaceArea, buildingAge, pricePerSqm, depreciationCoef, finishingCoef, totalValue };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('fr-FR', {
    style: 'decimal',
    maximumFractionDigits: 0,
  }).format(value) + ' FCFA';
}

export function formatNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  }).format(value);
}
