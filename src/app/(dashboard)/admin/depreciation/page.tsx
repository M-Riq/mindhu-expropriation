'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Modal } from '@/components/ui/Modal';
import { supabase } from '@/lib/supabase/supabase';
import type { DepreciationReference } from '@/types';
import { formatNumber } from '@/lib/calculations';
import { Plus, Edit2, Trash2, TrendingDown } from 'lucide-react';

interface FormData {
  age_min: string;
  age_max: string;
  coefficient: string;
}

const empty: FormData = { age_min: '', age_max: '', coefficient: '' };

export default function DepreciationPage() {
  const router = useRouter();
  const [refs, setRefs] = useState<DepreciationReference[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editRef, setEditRef] = useState<DepreciationReference | null>(null);
  const [form, setForm] = useState<FormData>(empty);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  async function load() {
    const { data } = await supabase.from('depreciation_references').select('*').order('age_min');
    setRefs((data as DepreciationReference[]) ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditRef(null);
    setForm(empty);
    setModalOpen(true);
  }

  function openEdit(r: DepreciationReference) {
    setEditRef(r);
    setForm({ age_min: r.age_min.toString(), age_max: r.age_max.toString(), coefficient: r.coefficient.toString() });
    setModalOpen(true);
  }

  async function save() {
    if (!form.age_min || !form.age_max || !form.coefficient) return;
    setSaving(true);
    const payload = {
      age_min: parseInt(form.age_min),
      age_max: parseInt(form.age_max),
      coefficient: parseFloat(form.coefficient),
    };
    if (editRef) {
      await supabase.from('depreciation_references').update(payload).eq('id', editRef.id);
    } else {
      await supabase.from('depreciation_references').insert(payload);
    }
    setSaving(false);
    setModalOpen(false);
    load();
  }

  async function remove(id: string) {
    await supabase.from('depreciation_references').delete().eq('id', id);
    setDeleteId(null);
    load();
  }

  function getCoefColor(coef: number) {
    if (coef >= 0.85) return 'bg-emerald-100 text-emerald-700';
    if (coef >= 0.65) return 'bg-blue-100 text-blue-700';
    if (coef >= 0.45) return 'bg-yellow-100 text-yellow-700';
    return 'bg-red-100 text-red-700';
  }

  const inputClass = 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/30 focus:border-[#0B5D3B]';

  return (
    <>
      <Header
        title="Coefficients de vétusté"
        subtitle="Table de dépréciation par tranche d'âge"
        actions={
          <button onClick={openCreate} className="flex items-center gap-2 px-3 md:px-4 py-2 bg-[#0B5D3B] text-white text-sm font-medium rounded-lg hover:bg-[#0a5235] transition-colors shadow-sm">
            <Plus size={15} />
            <span className="hidden sm:inline">Nouvelle tranche</span>
            <span className="sm:hidden">Tranche</span>
          </button>
        }
      />

      <div className="flex-1 p-4 md:p-6 space-y-4">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <p className="text-sm text-amber-800">
            <strong>Note :</strong> Les coefficients de vétusté sont compris entre 0 (vétusté totale) et 1 (neuf). Ils sont appliqués à la valeur brute selon l'âge du bâtiment.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
          {loading ? (
            <div className="py-16 text-center text-sm text-gray-400">Chargement…</div>
          ) : refs.length === 0 ? (
            <div className="py-16 text-center">
              <TrendingDown size={40} className="text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500">Aucun coefficient défini</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Tranche d'âge (années)</th>
                  <th className="text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Coefficient de vétusté</th>
                  <th className="hidden md:table-cell text-center px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Impact</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {refs.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#0B5D3B] rounded-full"
                            style={{ width: `${r.coefficient * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-900">
                          {r.age_min} — {r.age_max >= 999 ? '∞' : r.age_max} ans
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold ${getCoefColor(r.coefficient)}`}>
                        {formatNumber(r.coefficient)}
                      </span>
                    </td>
                    <td className="hidden md:table-cell px-5 py-4 text-center text-sm text-gray-500">
                      {Math.round(r.coefficient * 100)}% de la valeur
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openEdit(r)} className="p-1.5 rounded-lg text-gray-400 hover:text-[#0B5D3B] hover:bg-[#0B5D3B]/10 transition-colors">
                          <Edit2 size={15} />
                        </button>
                        <button onClick={() => setDeleteId(r.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editRef ? 'Modifier le coefficient' : 'Nouvelle tranche d\'âge'}
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Annuler</button>
            <button onClick={save} disabled={saving || !form.age_min || !form.age_max || !form.coefficient} className="px-4 py-2 text-sm bg-[#0B5D3B] text-white rounded-lg hover:bg-[#0a5235] disabled:opacity-60">
              {saving ? 'Enregistrement…' : editRef ? 'Enregistrer' : 'Créer'}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Âge minimum *</label>
              <input type="number" value={form.age_min} onChange={(e) => setForm({ ...form, age_min: e.target.value })} className={inputClass} placeholder="0" min="0" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Âge maximum *</label>
              <input type="number" value={form.age_max} onChange={(e) => setForm({ ...form, age_max: e.target.value })} className={inputClass} placeholder="999 pour ∞" min="0" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Coefficient (0 à 1) *</label>
            <input type="number" value={form.coefficient} onChange={(e) => setForm({ ...form, coefficient: e.target.value })} className={inputClass} placeholder="Ex: 0.85" min="0" max="1" step="0.05" />
            {form.coefficient && (
              <p className="text-xs text-gray-400 mt-1">= {Math.round(parseFloat(form.coefficient) * 100)}% de la valeur brute</p>
            )}
          </div>
        </div>
      </Modal>

      <Modal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Supprimer le coefficient"
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteId(null)} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Annuler</button>
            <button onClick={() => remove(deleteId!)} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700">Supprimer</button>
          </div>
        }
      >
        <p className="text-sm text-gray-600">Êtes-vous sûr de vouloir supprimer ce coefficient de vétusté ?</p>
      </Modal>
    </>
  );
}
