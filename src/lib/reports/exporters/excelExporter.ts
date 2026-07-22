import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import type { DossiersReport,ReportDossier,ReportSummary } from "../models";
import {titleStyle,subtitleStyle,headerStyle,bodyStyle,totalStyle,summaryTitleStyle,summaryValueStyle} from "../excel/styles";
import { ExcelFormats } from "./../excel/formats";
import { imageCache, insertConstructionPhoto } from "../excel/images";

/**
 * Exporte un rapport d'évaluation
 * au format Excel.
 *
 * Cette couche ne connaît ni Supabase,
 * ni PostgreSQL,
 * ni les calculs métier.
 *
 * Elle transforme simplement un DossierReport
 * en document Excel.
 */

export const ExcelColumns = {
  NUMBER: 1,
  SUBDIVISION: 2,
  VILLAGE: 3,
  OWNER: 4,
  NATIONAL_ID: 5,
  PHONE: 6,
  CONSTRUCTION: 7,
  CLASSIFICATION: 8,
  AGE: 9,
  LENGTH: 10,
  WIDTH: 11,
  HEIGHT: 12,
  UNIT_PRICE: 13,
  SURFACE: 14,
  DEPRECIATION: 15,
  FINISHING: 16,
  VALUE: 17,
  PHOTO: 18,
} as const;

export async function exportExcel(
  report: DossiersReport
): Promise<void> {

  const workbook = new ExcelJS.Workbook();

  imageCache.clear()

  workbook.creator = "MINDHU";

  workbook.lastModifiedBy = "MINDHU";

  workbook.created = new Date();

  workbook.modified = new Date();

  const worksheet = workbook.addWorksheet(
    "Rapport d'évaluation"
  );
  createHeader(worksheet,report);
  
  const nextRow = await writeDossiers(workbook,worksheet,report.dossiers);

  writeSummary( worksheet, report.summary,nextRow);
  

  worksheet.properties.defaultRowHeight = 22;

  worksheet.views = [
  {
    state: "frozen",
    ySplit: 5,
  },
  ];

  worksheet.pageSetup = {

  paperSize: 9,

  orientation: "landscape",

  fitToPage: true,

  fitToWidth: 1,

  fitToHeight: 0,

  horizontalCentered: true,

  margins: {

    left: 0.4,

    right: 0.4,

    top: 0.5,

    bottom: 0.5,

    header: 0.3,

    footer: 0.3,

    },

  };
  console.log(report);
  const buffer = await workbook.xlsx.writeBuffer();
  
  const today = new Date().toISOString().split("T")[0];
  saveAs(new Blob([buffer]),`MINDHU_Rapport_Expertise_${today}.xlsx`);
}

//Créer l'en-tête du rapport
function createHeader(worksheet: ExcelJS.Worksheet, report: DossiersReport): void {

  /*
   * Titre principal
   */

  worksheet.mergeCells("A1:R1");

  const titleCell = worksheet.getCell("A1");

  titleCell.value =
    "RAPPORT D'ÉVALUATION DES EXPROPRIATIONS";

  titleCell.style = titleStyle;

  worksheet.getRow(1).height = 28;

  worksheet.getCell("A3").value = "Projet :";
  worksheet.getCell("A4").value = "Date d'export :";

  worksheet.getCell("B3").value = report.dossiers[0]?.projectName ?? "";
  worksheet.getCell("B4").value =
  new Date().toLocaleDateString("fr-FR");

  worksheet.getCell("A3").style = subtitleStyle;
  worksheet.getCell("A4").style = subtitleStyle;
  worksheet.getCell("B3").style = bodyStyle;
  worksheet.getCell("B4").style = bodyStyle;


  // colonnes 
  worksheet.columns = [

  { key: "number", width: 8 },

  { key: "subdivision", width: 18 },

  { key: "village", width: 18 },

  { key: "owner", width: 30 },

  { key: "nationalId", width: 18 },

  { key: "phone", width: 18 },

  { key: "description", width: 45 },

  { key: "classification", width: 18 },

  { key: "age", width: 10 },

  { key: "length", width: 10 },

  { key: "width", width: 10 },

  { key: "height", width: 10 },

  { key: "unitPrice", width: 18 },

  { key: "surface", width: 15 },

  { key: "depreciation", width: 15 },

  { key: "finishing", width: 15 },

  { key: "value", width: 22 },

  { key: "photo", width: 18 },
 ];

 const headerRow = worksheet.addRow([
  "N°",
  "Arrondissement",
  "Village",
  "Propriétaire",
  "N° CNI",
  "Téléphone",
  "Description",
  "Classification",
  "Âge",
  "Longueur",
  "Largeur",
  "Hauteur",
  "Prix / m²",
  "Surface",
  "Vétusté",
  "Finition",
  "Valeur",
  "Photo",
]);

headerRow.height = 32;

headerRow.eachCell((cell) => {
  cell.style = headerStyle;
});

}


export async function writeDossiers(workbook: ExcelJS.Workbook,worksheet: ExcelJS.Worksheet,dossiers: ReportDossier[]): Promise<number> {

  let currentRow = 6;
  let recordNumber = 1;

  for (const dossier of dossiers) {

    const firstRow = currentRow;

    // -----------------------------
    // Constructions
    // -----------------------------

    for (const construction of dossier.constructions) {

      const row = worksheet.getRow(currentRow);

      row.values = [

        recordNumber,

        "", // Arrondissement (fusion)

        "", // Village (fusion)

        "", // Propriétaire (fusion)

        "", // CNI (fusion)

        "", // Téléphone (fusion)

        construction.constructionName,

        construction.classification,

        construction.buildingAge,

        construction.length,

        construction.width,

        construction.height,

        construction.unitPrice,

        construction.surface,

        construction.depreciationCoef,

        construction.finishingCoef,

        construction.compensationValue,

      ];

      row.height = 24;

      // Prix unitaire
      row.getCell(ExcelColumns.UNIT_PRICE).numFmt =ExcelFormats.unitPrice;

        // Surface
      row.getCell(ExcelColumns.SURFACE).numFmt =ExcelFormats.surface;

        // Valeur d'indemnisation
      row.getCell(ExcelColumns.VALUE).numFmt =ExcelFormats.currency;

        // Coefficient de vétusté
      row.getCell(ExcelColumns.DEPRECIATION).numFmt =ExcelFormats.coefficient;

        // Coefficient de finition
      row.getCell(ExcelColumns.FINISHING).numFmt =ExcelFormats.coefficient;

      row.eachCell(cell => {

        cell.style = bodyStyle;

      });

      const photoCell = row.getCell(ExcelColumns.PHOTO);

      photoCell.alignment = {
        horizontal: "center",
        vertical: "middle",
      };

      // Insertion de la première photo
      if (construction.photos.length > 0) {

        try {

          await insertConstructionPhoto(
            workbook,
            worksheet,
            construction.photos[0],
            currentRow,
            ExcelColumns.PHOTO
          );

        } catch (error) {

          console.error(
            "Impossible d'insérer la photo :",
            error
          );

        }

      }

      currentRow++;
      recordNumber++;

    }

    const lastConstructionRow = currentRow - 1;

    // -----------------------------
    // Fusion des informations
    // propriétaire
    // -----------------------------

    mergeOwnerInformation(
      worksheet,
      dossier,
      firstRow,
      lastConstructionRow
    );

    // -----------------------------
    // Ligne TOTAL
    // -----------------------------

    const totalRow = worksheet.getRow(currentRow);

    totalRow.getCell(7).value = "TOTAL PROPRIÉTÉ";

    totalRow.getCell(ExcelColumns.VALUE).value = dossier.totalCompensation;
    totalRow.getCell(ExcelColumns.VALUE).numFmt = ExcelFormats.currency;

    totalRow.height = 24;

    totalRow.eachCell(cell => {

      cell.style = totalStyle;

    });

    currentRow++;

  }
  return currentRow;

}


function writeSummary(
  worksheet: ExcelJS.Worksheet,
  summary: ReportSummary,
  startRow: number
): number {

  let row = startRow + 2;

  // -----------------------------
  // Titre
  // -----------------------------

  worksheet.mergeCells(`A${row}:D${row}`);

  const titleCell = worksheet.getCell(`A${row}`);

  titleCell.value = "RÉSUMÉ DU RAPPORT";

  titleCell.style = summaryTitleStyle;

  row++;

  // -----------------------------
  // Lignes du résumé
  // -----------------------------

  const summaryRows = [

    [
      "Nombre de dossiers",
      summary.totalDossiers,
    ],

    [
      "Nombre de constructions",
      summary.totalConstructions,
    ],

    [
      "Surface totale (m²)",
      summary.totalSurface,
    ],

    [
      "Montant total (FCFA)",
      summary.totalCompensation,
    ],

  ];

  summaryRows.forEach(([label, value]) => {

    const current = worksheet.getRow(row);

    current.getCell(1).value = label;

    current.getCell(2).value = value;

    switch (label) {

    case "Surface totale (m²)":

      current.getCell(2).numFmt =ExcelFormats.surface;

    break;

     case "Montant total (FCFA)":

     current.getCell(2).numFmt =  ExcelFormats.currency;

    break;

     default:

    current.getCell(2).numFmt = ExcelFormats.integer;

    }

    current.getCell(1).style = bodyStyle;

    current.getCell(2).style = summaryValueStyle;

    row++;

  });

  return row;

}

/**
 * Fusionne les informations communes
 * d'un propriétaire sur plusieurs lignes.
 */
function mergeOwnerInformation(worksheet: ExcelJS.Worksheet,dossier: ReportDossier,firstRow: number,lastRow: number): void {

  // Une seule construction ?
  // Pas besoin de fusionner.
  if (firstRow !== lastRow) {

    worksheet.mergeCells(firstRow, 2, lastRow, 2);
    worksheet.mergeCells(firstRow, 3, lastRow, 3);
    worksheet.mergeCells(firstRow, 4, lastRow, 4);
    worksheet.mergeCells(firstRow, 5, lastRow, 5);
    worksheet.mergeCells(firstRow, 6, lastRow, 6);

  }

  worksheet.getCell(firstRow, 2).value =
    dossier.subdivision;

  worksheet.getCell(firstRow, 3).value =
    dossier.village;

  worksheet.getCell(firstRow, 4).value =
    `${dossier.ownerLastName} ${dossier.ownerFirstName}`;

  worksheet.getCell(firstRow, 5).value =
    dossier.ownerNationalId;

  worksheet.getCell(firstRow, 6).value =
    dossier.ownerPhone;

  // Centrage vertical
   [2, 3, 4, 5, 6].forEach(column => {

    const cell = worksheet.getCell(firstRow, column);

    cell.style = {...bodyStyle,
        alignment: {
        vertical: "middle",
        horizontal: "center",
        wrapText: true,
    },
    };

  });

}





// TODO:
// - Créer l'en-tête du rapport
// - Ajouter les statistiques
// - Écrire les dossiers
// - Ajouter les photos
// - Ajouter les styles
