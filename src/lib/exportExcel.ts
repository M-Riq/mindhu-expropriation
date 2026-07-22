import * as XLSX from 'xlsx';
import { supabase } from './supabase/supabase';
import type { Construction, PriceReference, DepreciationReference } from '../types';
import { evaluateConstruction } from './calculations';

interface ExportRow {
  'N°': number;
  'Arrondissement': string;
  'Village': string;
  'Propriétaire': string;
  'N° CNI': string;
  'Téléphone': string;
  'Description de la construction': string;
  'Classification': string;
  'Âge': string;
  'Longueur (m)': string;
  'Largeur (m)': string;
  'Hauteur (m)': string;
  'Prix unitaire / m²': string;
  'Surface (m²)': string;
  'Coef. de vétusté': string;
  'Coef. de finitions': string;
  'Valeur d\'indemnisation': string;
  'Photo': string;
}

function generateDescription(c: Construction): string {
  const parts: string[] = [];
  if (c.construction_type) parts.push(`Type d'ouvrage: ${c.construction_type}`);
  if (c.foundation_type) parts.push(`Fondations: ${c.foundation_type}`);
  if (c.elevation_type) parts.push(`Élévation/Murs: ${c.elevation_type}`);
  if (c.roofing_type) parts.push(`Toiture: ${c.roofing_type}`);
  if (c.floor_type) parts.push(`Plancher: ${c.floor_type}`);
  if (c.joinery_type) parts.push(`Menuiserie: ${c.joinery_type}`);
  if (c.finishing_type) parts.push(`Finitions: ${c.finishing_type}`);
  if (c.electrified) parts.push('Électrifié: Oui');
  const equipment = c.equipment as string[];
  if (equipment && equipment.length > 0) parts.push(`Équipements: ${equipment.join(', ')}`);
  if (c.notes) parts.push(`Observations: ${c.notes}`);
  return parts.join('. ') + '.';
}

export async function exportToExcel(): Promise<void> {
  // Fetch all data
  const [
    { data: dossiers },
    { data: priceRefs },
    { data: deprRefs },
  ] = await Promise.all([
    supabase.from('dossiers').select('*, project:projects(name), constructions:constructions(*, photos:construction_photos(url, caption))').order('dossier_number'),
    supabase.from('price_references').select('*').order('classification'),
    supabase.from('depreciation_references').select('*').order('age_min'),
  ]);

  const allDossiers = (dossiers as any[]) ?? [];
  const pr = (priceRefs as PriceReference[]) ?? [];
  const dr = (deprRefs as DepreciationReference[]) ?? [];

  const rows: ExportRow[] = [];
  let recordNum = 0;

  for (const dossier of allDossiers) {
    const constructions: Construction[] = dossier.constructions ?? [];
    if (constructions.length === 0) continue;

    let dossierTotal = 0;

    for (const c of constructions) {
      recordNum++;
      const ev = evaluateConstruction(c, pr, dr);
      dossierTotal += ev.totalValue;

      const photos = (c as any).photos ?? [];
      const photoUrl = photos.length > 0 ? photos[0].url : '';

      rows.push({
        'N°': recordNum,
        'Arrondissement': dossier.subdivision ?? '',
        'Village': dossier.village ?? '',
        'Propriétaire': `${dossier.owner_last_name} ${dossier.owner_first_name}`,
        'N° CNI': dossier.owner_national_id ?? '',
        'Téléphone': dossier.owner_phone ?? '',
        'Description de la construction': generateDescription(c),
        'Classification': c.classification ?? '',
        'Âge': c.construction_year ? String(ev.buildingAge) : '',
        'Longueur (m)': c.length ? String(c.length) : '',
        'Largeur (m)': c.width ? String(c.width) : '',
        'Hauteur (m)': c.height && c.height > 0 ? String(c.height) : '',
        'Prix unitaire / m²': ev.pricePerSqm > 0 ? String(ev.pricePerSqm) : '',
        'Surface (m²)': String(ev.surfaceArea),
        'Coef. de vétusté': c.construction_year ? String(ev.depreciationCoef) : '',
        'Coef. de finitions': c.finishing_type ? String(ev.finishingCoef) : '',
        'Valeur d\'indemnisation': String(Math.round(ev.totalValue)),
        'Photo': photoUrl,
      });
    }

    // Total row for this dossier
    recordNum++;
    rows.push({
      'N°': recordNum,
      'Arrondissement': dossier.subdivision ?? '',
      'Village': dossier.village ?? '',
      'Propriétaire': `${dossier.owner_last_name} ${dossier.owner_first_name}`,
      'N° CNI': '',
      'Téléphone': '',
      'Description de la construction': 'TOTAL PROPRIÉTÉ',
      'Classification': '',
      'Âge': '',
      'Longueur (m)': '',
      'Largeur (m)': '',
      'Hauteur (m)': '',
      'Prix unitaire / m²': '',
      'Surface (m²)': '',
      'Coef. de vétusté': '',
      'Coef. de finitions': '',
      'Valeur d\'indemnisation': String(Math.round(dossierTotal)),
      'Photo': '',
    });
  }

  if (rows.length === 0) {
    throw new Error('Aucune donnée à exporter');
  }

  // Create workbook
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);

  // Column widths
  ws['!cols'] = [
    { wch: 6 },   // N°
    { wch: 18 },  // Arrondissement
    { wch: 15 },  // Village
    { wch: 25 },  // Propriétaire
    { wch: 15 },  // CNI
    { wch: 15 },  // Téléphone
    { wch: 55 },  // Description
    { wch: 14 },  // Classification
    { wch: 8 },   // Âge
    { wch: 10 },  // Longueur
    { wch: 10 },  // Largeur
    { wch: 10 },  // Hauteur
    { wch: 18 },  // Prix unitaire
    { wch: 12 },  // Surface
    { wch: 14 },  // Coef. vétusté
    { wch: 14 },  // Coef. finitions
    { wch: 20 },  // Valeur
    { wch: 30 },  // Photo
  ];

  // Style total rows: find rows where Description = "TOTAL PROPRIÉTÉ"
  // xlsx community edition has limited styling, but we can apply basic fills
  const totalRowIndices: number[] = [];
  rows.forEach((row, idx) => {
    if (row['Description de la construction'] === 'TOTAL PROPRIÉTÉ') {
      totalRowIndices.push(idx + 2); // +2 for header row + 0-based index
    }
  });

  // Apply bold style to total rows and header
  const range = XLSX.utils.decode_range(ws['!ref'] ?? 'A1');
  for (const ri of totalRowIndices) {
    for (let c = range.s.c; c <= range.e.c; c++) {
      const cellRef = XLSX.utils.encode_cell({ r: ri - 1, c });
      const cell = ws[cellRef];
      if (cell) {
        cell.s = {
          font: { bold: true, sz: 11 },
          fill: { fgColor: { rgb: 'E2EFDA' } },
          alignment: { horizontal: 'center' },
        };
      }
    }
  }

  // Style header row
  for (let c = range.s.c; c <= range.e.c; c++) {
    const cellRef = XLSX.utils.encode_cell({ r: 0, c });
    const cell = ws[cellRef];
    if (cell) {
      cell.s = {
        font: { bold: true, sz: 11, color: { rgb: 'FFFFFF' } },
        fill: { fgColor: { rgb: '0B5D3B' } },
        alignment: { horizontal: 'center', wrapText: true },
      };
    }
  }

  XLSX.utils.book_append_sheet(wb, ws, 'Évaluation des expropriations');

  // Generate filename with date
  const today = new Date().toISOString().slice(0, 10);
  const filename = `MINDUH_Property_Assessment_Report_${today}.xlsx`;

  // Download
  XLSX.writeFile(wb, filename);
}
