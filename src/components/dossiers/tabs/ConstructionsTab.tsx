'use client';

import { useState } from 'react';
import type { Construction, Dossier, PriceReference, DepreciationReference } from '@/types';
import { evaluateConstruction, formatCurrency } from '@/lib/calculations';
import { ConstructionForm } from './ConstructionForm';
import { Building2, Plus, Edit2, Trash2, Zap } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { supabase } from '@/lib/supabase/supabase';

interface Props {
  dossier: Dossier;
  constructions: Construction[];
  priceRefs: PriceReference[];
  deprRefs: DepreciationReference[];
  onRefresh: () => void;
}

export function ConstructionsTab({ dossier, constructions, priceRefs, deprRefs, onRefresh }: Props) {
  const [formOpen, setFormOpen] = useState(false);
  const [editConstruction, setEditConstruction] = useState<Construction | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  function openCreate() {
    setEditConstruction(null);
    setFormOpen(true);
  }

  function openEdit(c: Construction) {
    setEditConstruction(c);
    setFormOpen(true);
  }

  async function remove(id: string) {
    await supabase.from('constructions').delete().eq('id', id);
    setDeleteId(null);
    onRefresh();
  }

  const classColors: Record<string, string> = {
    A: 'bg-purple-100 text-purple-700',
    B: 'bg-blue-100 text-blue-700',
    C: 'bg-orange-100 text-orange-700',
    D: 'bg-gray-100 text-gray-600',
  };

  return (
    <div className="p-4 md:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">Constructions de la concession</h2>
          <p className="text-xs text-gray-400 mt-0.5">{constructions.length} ouvrage{constructions.length !== 1 ? 's' : ''} enregistré{constructions.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-[#0B5D3B] text-white text-sm font-medium rounded-lg hover:bg-[#0a5235] transition-colors shadow-sm"
        >
          <Plus size={15} />
          Ajouter une construction
        </button>
      </div>

      {constructions.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm py-16 text-center">
          <Building2 size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-sm text-gray-500 mb-1">Aucune construction enregistrée</p>
          <p className="text-xs text-gray-400 mb-4">Commencez par ajouter les ouvrages de la concession</p>
          <button onClick={openCreate} className="px-4 py-2 bg-[#0B5D3B] text-white text-sm rounded-lg hover:bg-[#0a5235] transition-colors">
            Ajouter la première construction
          </button>
        </div>
      ) : (
        <div className="grid gap-3">
          {constructions.map((c) => {
            const ev = evaluateConstruction(c, priceRefs, deprRefs);
            return (
              <div key={c.id} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#0B5D3B]/10 flex items-center justify-center flex-shrink-0">
                    <Building2 size={18} className="text-[#0B5D3B]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-semibold text-gray-900">{c.name}</h3>
                      {c.classification && (
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${classColors[c.classification] ?? 'bg-gray-100 text-gray-600'}`}>
                          Classe {c.classification}
                        </span>
                      )}
                      {c.electrified && (
                        <span className="flex items-center gap-1 text-xs bg-yellow-50 text-yellow-700 px-2 py-0.5 rounded-full">
                          <Zap size={10} /> Électrifié
                        </span>
                      )}
                    </div>
                    <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <p className="text-xs text-gray-400">Surface</p>
                        <p className="text-sm font-medium text-gray-700">{ev.surfaceArea.toFixed(1)} m²</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Âge</p>
                        <p className="text-sm font-medium text-gray-700">{c.construction_year ? `${ev.buildingAge} ans` : '—'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Prix/m²</p>
                        <p className="text-sm font-medium text-gray-700">{ev.pricePerSqm > 0 ? formatCurrency(ev.pricePerSqm) : '—'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Valeur calculée</p>
                        <p className="text-sm font-bold text-[#0B5D3B]">{ev.totalValue > 0 ? formatCurrency(ev.totalValue) : '—'}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => openEdit(c)}
                      className="p-2 rounded-lg text-gray-400 hover:text-[#0B5D3B] hover:bg-[#0B5D3B]/10 transition-colors"
                      title="Modifier"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      onClick={() => setDeleteId(c.id)}
                      className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Supprimer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* Photo thumbnails */}
                {c.photos && c.photos.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {c.photos.slice(0, 5).map((p) => (
                      <img key={p.id} src={p.url} alt={p.caption ?? ''} className="w-16 h-16 object-cover rounded-lg border border-gray-200" />
                    ))}
                    {c.photos.length > 5 && (
                      <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-500">
                        +{c.photos.length - 5}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {formOpen && (
        <ConstructionForm
          dossierId={dossier.id}
          construction={editConstruction}
          priceRefs={priceRefs}
          deprRefs={deprRefs}
          onClose={() => setFormOpen(false)}
          onSaved={() => { setFormOpen(false); onRefresh(); }}
        />
      )}

      <Modal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Supprimer la construction"
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteId(null)} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Annuler</button>
            <button onClick={() => remove(deleteId!)} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700">Supprimer</button>
          </div>
        }
      >
        <p className="text-sm text-gray-600">Êtes-vous sûr de vouloir supprimer cette construction ? Cette action est irréversible.</p>
      </Modal>
    </div>
  );
}
