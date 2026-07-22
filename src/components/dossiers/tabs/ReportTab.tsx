'use client';

import { useRef, useState } from 'react';
import type { Construction, DepreciationReference, Dossier, PriceReference } from '@/types';
import { evaluateConstruction, formatCurrency, formatNumber } from '@/lib/calculations';
// import { exportToExcel } from '@/lib/exportExcel';
import { exportExcel } from '@/lib/reports/exporters/excelExporter';
import { Printer, Download, Building2, CheckCircle, AlertCircle } from 'lucide-react';
import { buildSingleDossierReport } from '@/lib/reports/builders/buildSingleDossierReport';

interface Props {
  dossier: Dossier;
  constructions: Construction[];
  priceRefs: PriceReference[];
  deprRefs: DepreciationReference[];
}

export function ReportTab({ dossier, constructions, priceRefs, deprRefs }: Props) {
  const reportRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  async function handleExport() {
    setExporting(true);
    setExportStatus('idle');
    try {
      const report = await buildSingleDossierReport(dossier,constructions,priceRefs,deprRefs);
      await exportExcel(report);
      setExportStatus('success');
      setTimeout(() => setExportStatus('idle'), 4000);
    } catch {
      setExportStatus('error');
      setTimeout(() => setExportStatus('idle'), 4000);
    }
    setExporting(false);
  }

  const evaluations = constructions.map((c) => ({
    construction: c,
    ev: evaluateConstruction(c, priceRefs, deprRefs),
  }));

  const totalValue = evaluations.reduce((sum, { ev }) => sum + ev.totalValue, 0);

  function formatDate(d: string | null) {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div className="p-4 md:p-6 space-y-4">
      {/* Actions */}
      <div className="flex items-center justify-between flex-wrap">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">Rapport d'expertise</h2>
          <p className="text-xs text-gray-400 mt-0.5">Aperçu du rapport d'évaluation de la concession</p>
        </div>
        <div className="flex gap-2">
          {exportStatus === 'success' && (
            <span className="flex items-center gap-1.5 px-3 py-2 text-sm text-emerald-700 bg-emerald-50 rounded-lg">
              <CheckCircle size={15} /> Export Excel réussi
            </span>
          )}
          {exportStatus === 'error' && (
            <span className="flex items-center gap-1.5 px-3 py-2 text-sm text-red-700 bg-red-50 rounded-lg">
              <AlertCircle size={15} /> Erreur d'export
            </span>
          )}
          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-2 px-4 py-2 bg-[#0B5D3B] text-white text-sm rounded-lg hover:bg-[#0a5235] transition-colors disabled:opacity-50"
          >
            <Download size={15} />
            {exporting ? 'Export en cours…' : 'Exporter Excel'}
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-sm text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Printer size={15} />
            Imprimer
          </button>
        </div>
      </div>

      {/* Report preview */}
      <div ref={reportRef} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden print:shadow-none print:border-none">
        {/* Report header */}
        <div className="bg-[#0B5D3B] px-4 md:px-8 py-5 md:py-6 text-white">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/60 text-xs uppercase tracking-widest mb-1">République du Cameroun</p>
              <h1 className="text-xl font-bold">Ministère de l'Habitat et du Développement Urbain</h1>
              
            </div>
            <div className="text-right">
              <Building2 size={40} className="text-white/30 mb-2 ml-auto" />
              <p className="text-white/60 text-xs">MINDUH — Expropriation</p>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-white/20">
            <h2 className="text-2xl font-bold">Rapport d'expertise</h2>
            <p className="text-white/60 text-sm mt-1">
              Évaluation des constructions affectées par le projet d'expropriation
            </p>
          </div>
        </div>

        <div className="p-4 md:p-8 space-y-7">
          {/* Project info */}
          <ReportSection title="I. Informations du projet">
            <ReportGrid>
              <ReportField label="N° Dossier" value={dossier.dossier_number} />
              <ReportField label="Projet" value={(dossier.project as any)?.name ?? '—'} />
              <ReportField label="Référence projet" value={(dossier.project as any)?.reference ?? '—'} />
              <ReportField label="Date d'expertise" value={formatDate(dossier.expertise_date)} />
              <ReportField label="PK" value={dossier.pk ?? '—'} />
            </ReportGrid>
          </ReportSection>

          {/* Owner info */}
          <ReportSection title="II. Identité du propriétaire">
            <ReportGrid>
              <ReportField label="Prénom" value={dossier.owner_first_name} />
              <ReportField label="Nom" value={dossier.owner_last_name} />
              <ReportField label="N° CNI" value={dossier.owner_national_id ?? '—'} />
              <ReportField label="Téléphone" value={dossier.owner_phone ?? '—'} />
            </ReportGrid>
          </ReportSection>

          {/* Location */}
          <ReportSection title="III. Localisation de la concession">
            <ReportGrid>
              <ReportField label="Région" value={dossier.region ?? '—'} />
              <ReportField label="Département" value={dossier.department ?? '—'} />
              <ReportField label="Arrondissement" value={dossier.subdivision ?? '—'} />
              <ReportField label="Village / Quartier" value={dossier.village ?? '—'} />
            </ReportGrid>
          </ReportSection>

          {/* Constructions */}
          <ReportSection title="IV. Description des constructions">
            {constructions.length === 0 ? (
              <p className="text-sm text-gray-400 italic">Aucune construction enregistrée</p>
            ) : (
              <div className="space-y-4">
                {evaluations.map(({ construction: c, ev }, i) => (
                  <div key={c.id} className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-gray-50 px-4 py-2.5 border-b border-gray-200">
                      <h4 className="text-sm font-semibold text-gray-900">
                        {i + 1}. {c.name}
                        {c.classification && <span className="ml-2 text-xs font-normal text-gray-500">(Classe {c.classification})</span>}
                      </h4>
                    </div>
                    <div className="px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-gray-400">Type</p>
                        <p className="font-medium text-gray-700">{c.construction_type ?? '—'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Année</p>
                        <p className="font-medium text-gray-700">{c.construction_year ?? '—'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Surface</p>
                        <p className="font-medium text-gray-700">{formatNumber(ev.surfaceArea)} m²</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Fondations</p>
                        <p className="font-medium text-gray-700">{c.foundation_type ?? '—'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Toiture</p>
                        <p className="font-medium text-gray-700">{c.roofing_type ?? '—'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Finitions</p>
                        <p className="font-medium text-gray-700">{c.finishing_type ?? '—'}</p>
                      </div>
                    </div>
                    {c.photos && c.photos.length > 0 && (
                      <div className="px-4 pb-3 flex gap-2 flex-wrap">
                        {c.photos.map((p) => (
                          <img key={p.id} src={p.url} alt="" className="w-20 h-16 object-cover rounded border border-gray-200" />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </ReportSection>

          {/* Financial summary */}
          <ReportSection title="V. Synthèse financière">
            <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-gray-200 px-3 py-2 text-left text-xs font-semibold text-gray-500">Construction</th>
                  <th className="border border-gray-200 px-3 py-2 text-right text-xs font-semibold text-gray-500">Surface (m²)</th>
                  <th className="border border-gray-200 px-3 py-2 text-right text-xs font-semibold text-gray-500">Prix/m²</th>
                  <th className="border border-gray-200 px-3 py-2 text-right text-xs font-semibold text-gray-500">Vétusté</th>
                  <th className="border border-gray-200 px-3 py-2 text-right text-xs font-semibold text-gray-500">Finitions</th>
                  <th className="border border-gray-200 px-3 py-2 text-right text-xs font-semibold text-gray-500">Valeur</th>
                </tr>
              </thead>
              <tbody>
                {evaluations.map(({ construction: c, ev }) => (
                  <tr key={c.id}>
                    <td className="border border-gray-200 px-3 py-2">{c.name}</td>
                    <td className="border border-gray-200 px-3 py-2 text-right">{formatNumber(ev.surfaceArea)}</td>
                    <td className="border border-gray-200 px-3 py-2 text-right">{ev.pricePerSqm > 0 ? formatCurrency(ev.pricePerSqm) : '—'}</td>
                    <td className="border border-gray-200 px-3 py-2 text-right">{c.construction_year ? formatNumber(ev.depreciationCoef) : '—'}</td>
                    <td className="border border-gray-200 px-3 py-2 text-right">{c.finishing_type ? formatNumber(ev.finishingCoef) : '—'}</td>
                    <td className="border border-gray-200 px-3 py-2 text-right font-semibold text-[#0B5D3B]">
                      {ev.totalValue > 0 ? formatCurrency(ev.totalValue) : '—'}
                    </td>
                  </tr>
                ))}
                <tr className="bg-[#0B5D3B] text-white">
                  <td colSpan={5} className="border border-[#0B5D3B] px-3 py-3 font-bold">TOTAL CONCESSION</td>
                  <td className="border border-[#0B5D3B] px-3 py-3 text-right font-bold text-lg">
                    {formatCurrency(totalValue)}
                  </td>
                </tr>
              </tbody>
            </table>
            </div>
          </ReportSection>

          {/* Signature block */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <p className="text-xs text-gray-500 mb-6">L'Agent de terrain</p>
                <div className="border-b border-gray-400 w-48 mb-1" />
                <p className="text-xs text-gray-400">Signature et cachet</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-6">Le Propriétaire</p>
                <div className="border-b border-gray-400 w-48 mb-1" />
                <p className="text-xs text-gray-400">Signature</p>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-6 text-center">
              Document généré le {new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })} — Plateforme MINDUH Expropriation
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReportSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-sm font-bold text-gray-800 mb-3 pb-1.5 border-b border-gray-200">{title}</h3>
      {children}
    </div>
  );
}

function ReportGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{children}</div>;
}

function ReportField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-gray-400 mb-0.5">{label}</p>
      <p className="text-sm font-medium text-gray-800">{value}</p>
    </div>
  );
}
