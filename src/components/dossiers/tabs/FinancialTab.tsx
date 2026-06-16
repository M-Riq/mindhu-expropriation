'use client';

import type { Construction, DepreciationReference, PriceReference } from '@/types';
import { evaluateConstruction, formatCurrency, formatNumber } from '@/lib/calculations';
import { TrendingUp } from 'lucide-react';

interface Props {
  constructions: Construction[];
  priceRefs: PriceReference[];
  deprRefs: DepreciationReference[];
}

export function FinancialTab({ constructions, priceRefs, deprRefs }: Props) {
  const evaluations = constructions.map((c) => ({
    construction: c,
    ev: evaluateConstruction(c, priceRefs, deprRefs),
  }));

  const totalValue = evaluations.reduce((sum, { ev }) => sum + ev.totalValue, 0);

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h2 className="text-sm font-semibold text-gray-900">Synthèse financière de la concession</h2>
        <p className="text-xs text-gray-400 mt-0.5">Récapitulatif des valeurs de toutes les constructions</p>
      </div>

      {constructions.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm py-16 text-center">
          <TrendingUp size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-500">Aucune construction à valoriser</p>
          <p className="text-xs text-gray-400 mt-1">Ajoutez des constructions dans l'onglet correspondant</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Construction</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Surface (m²)</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Prix/m²</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Vétusté</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Finitions</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Valeur finale</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {evaluations.map(({ construction: c, ev }) => (
                  <tr key={c.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{c.name}</p>
                        <p className="text-xs text-gray-400">
                          {c.construction_type ?? ''}
                          {c.classification ? ` · Classe ${c.classification}` : ''}
                          {c.construction_year ? ` · ${ev.buildingAge} ans` : ''}
                        </p>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right text-sm text-gray-700">{formatNumber(ev.surfaceArea)}</td>
                    <td className="px-5 py-4 text-right text-sm text-gray-700">
                      {ev.pricePerSqm > 0 ? formatCurrency(ev.pricePerSqm) : '—'}
                    </td>
                    <td className="px-5 py-4 text-right text-sm text-gray-700">
                      {c.construction_year ? formatNumber(ev.depreciationCoef) : '—'}
                    </td>
                    <td className="px-5 py-4 text-right text-sm text-gray-700">
                      {c.finishing_type ? formatNumber(ev.finishingCoef) : '—'}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <span className={`text-sm font-bold ${ev.totalValue > 0 ? 'text-[#0B5D3B]' : 'text-gray-400'}`}>
                        {ev.totalValue > 0 ? formatCurrency(ev.totalValue) : '—'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-50 border-t-2 border-gray-200">
                  <td colSpan={5} className="px-5 py-4 text-sm font-semibold text-gray-700">
                    Sous-total ({constructions.length} ouvrage{constructions.length !== 1 ? 's' : ''})
                  </td>
                  <td className="px-5 py-4 text-right text-sm font-bold text-gray-900">
                    {formatCurrency(totalValue)}
                  </td>
                </tr>
              </tfoot>
            </table>
            </div>
          </div>

          {/* Total Card */}
          <div className="bg-gradient-to-br from-[#0B5D3B] to-[#0d6b45] rounded-2xl p-8 text-white shadow-lg">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-white/60 text-sm font-medium uppercase tracking-wider mb-2">
                  Valeur totale de la concession
                </p>
                <p className="text-4xl font-bold tracking-tight">{formatCurrency(totalValue)}</p>
                <p className="text-white/50 text-sm mt-2">
                  {constructions.length} ouvrage{constructions.length !== 1 ? 's' : ''} · Montant d'indemnisation estimé
                </p>
              </div>
              <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center">
                <TrendingUp size={28} className="text-white" />
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-white/20 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {evaluations.slice(0, 3).map(({ construction: c, ev }) => (
                <div key={c.id}>
                  <p className="text-white/50 text-xs truncate">{c.name}</p>
                  <p className="text-white text-sm font-semibold">{ev.totalValue > 0 ? formatCurrency(ev.totalValue) : '—'}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Formula explanation */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Formule de calcul</h3>
            <div className="flex items-center gap-2 flex-wrap text-sm text-gray-600 mb-3">
              <span className="px-3 py-1.5 bg-gray-100 rounded-lg font-medium">Surface (m²)</span>
              <span className="text-gray-400">×</span>
              <span className="px-3 py-1.5 bg-gray-100 rounded-lg font-medium">Prix de référence (/m²)</span>
              <span className="text-gray-400">×</span>
              <span className="px-3 py-1.5 bg-gray-100 rounded-lg font-medium">Coef. de vétusté</span>
              <span className="text-gray-400">×</span>
              <span className="px-3 py-1.5 bg-gray-100 rounded-lg font-medium">Coef. de finitions</span>
              <span className="text-gray-400">=</span>
              <span className="px-3 py-1.5 bg-[#0B5D3B]/10 text-[#0B5D3B] rounded-lg font-bold">Valeur de construction</span>
            </div>
            <p className="text-xs text-gray-500">
              Surface = Longueur × Largeur (si hauteur non renseignée) ou Longueur × Largeur × Hauteur (si hauteur renseignée)
            </p>
          </div>
        </>
      )}
    </div>
  );
}
