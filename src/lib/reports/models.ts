//class Interface pour les rapport excel

export interface ReportConstruction {
  id: string;

  constructionName: string;

  constructionType: string;

  classification: string;

  length: number;

  width: number;

  height: number;

  surface: number;

  buildingAge: number;

  unitPrice: number;

  depreciationCoef: number;

  finishingCoef: number;

  compensationValue: number;

  description: string;

  photos: string[];
}


export interface ReportDossier {

  id: string;

  dossierNumber: string;

  projectId: string;

  projectName: string;

  department: string;

  subdivision: string;

  village: string;

  ownerFirstName: string;

  ownerLastName: string;

  ownerPhone: string;

  ownerNationalId: string;

  createdAt: string;

  constructions: ReportConstruction[];

  totalCompensation: number;

  totalSurface: number;
}

export interface ReportSummary {

    totalDossiers: number;

    totalConstructions: number;

    totalSurface: number;

    totalCompensation: number;

}

export interface DossiersReport {

  dossiers: ReportDossier[];

  summary: ReportSummary;

}