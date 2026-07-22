export type UserRole = 'field_agent' | 'supervisor' | 'administrator';


export type UserStatus = "active" | "inactive";


export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  phone: string | null;
  created_at: string;
  status: UserStatus;
}

export interface Project {
  id: string;
  name: string;
  reference: string;
  pk: string | null;
  description: string | null;
  created_by: string | null;
  created_at: string;
  dossier_count?: number;
}

export interface Dossier {
  id: string;
  dossier_number: string;
  project_id: string;
  expertise_date: string | null;
  pk: string | null;
  owner_first_name: string;
  owner_last_name: string;
  owner_national_id: string | null;
  owner_phone: string | null;
  region: string | null;
  department: string | null;
  subdivision: string | null;
  village: string | null;
  created_by: string | null;
  created_at: string;
  project?: Project | null;
  constructions?: Construction[];
}

export interface Construction {
  id: string;
  dossier_id: string;
  name: string;
  construction_type: string | null;
  classification: string | null;
  construction_year: number | null;
  electrified: boolean;
  foundation_type: string | null;
  roofing_type: string | null;
  floor_type: string | null;
  elevation_type: string | null;
  joinery_type: string | null;
  finishing_type: string | null;
  equipment: string[];
  length: number;
  width: number;
  height: number;
  notes: string | null;
  created_at: string;
  photos?: ConstructionPhoto[];
}

export interface ConstructionPhoto {
  id: string;
  construction_id: string;
  url: string;
  caption: string | null;
  created_at: string;
}

export interface PriceReference {
  id: string;
  classification: string;
  description: string | null;
  price_per_sqm: number;
  created_at: string;
}

export interface DepreciationReference {
  id: string;
  age_min: number;
  age_max: number;
  coefficient: number;
  created_at: string;
}

export interface ConstructionEvaluation {
  surfaceArea: number;
  buildingAge: number;
  pricePerSqm: number;
  depreciationCoef: number;
  finishingCoef: number;
  totalValue: number;
}
