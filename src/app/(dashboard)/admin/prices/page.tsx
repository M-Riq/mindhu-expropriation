'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Modal } from '@/components/ui/Modal';
import { supabase } from '@/lib/supabase/supabase';
import type { PriceReference } from '@/types';
import { formatCurrency } from '@/lib/calculations';
import { Plus, Edit2, Trash2, DollarSign } from 'lucide-react';

interface FormData {
  classification: string;
  description: string;
  price_per_sqm: string;
}

const empty: FormData = { classification: '', description: '', price_per_sqm: '' };

export default function PricesPage() {
  const router = useRouter();
  const [refs, setRefs] = useState<PriceReference[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editRef, setEditRef] = useState<PriceReference | null>(null);
  const [form, setForm] = useState<FormData>(empty);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  async function load() {
    const { data } = await supabase.from('price_references').select('*').order('classification');
    setRefs((data as PriceReference[]) ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditRef(null);
    setForm(empty);
    setModalOpen(true);
  }

  function openEdit(r: PriceReference) {
    setEditRef(r);
    setForm({ classification: r.classification, description: r.description ?? '', price_per_sqm: r.price_per_sqm.toString() });
    setModalOpen(true);
  }

  async function save() {
    if (!form.classification || !form.price_per_sqm) return;
    setSaving(true);
    const payload = {
      classification: form.classification,
      description: form.description || null,
      price_per_sqm: parseFloat(form.price_per_sqm),
    };
    if (editRef) {
      await supabase.from('price_references').update(payload).eq('id', editRef.id);
    } else {
      await supabase.from('price_references').insert(payload);
    }
    setSaving(false);
    setModalOpen(false);
    load();
  }

  async function remove(id: string) {
    await supabase.from('price_references').delete().eq('id', id);
    setDeleteId(null);
    load();
  }

  const inputClass = 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/30 focus:border-[#0B5D3B]';

  return (
    <>
      <Header
        title="Références de prix"
        subtitle="Barème des prix unitaires par classification"
        actions={
          <button onClick={openCreate} className="flex items-center gap-2 px-3 md:px-4 py-2 bg-[#0B5D3B] text-white text-sm font-medium rounded-lg hover:bg-[#0a5235] transition-colors shadow-sm">
            <Plus size={15} />
            <span className="hidden sm:inline">Nouvelle référence</span>
            <span className="sm:hidden">Ref.</span>
          </button>
        }
      />

      <div className="flex-1 p-4 md:p-6 space-y-4">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <p className="text-sm text-blue-800">
            <strong>Note :</strong> Ces prix de référence (FCFA/m²) sont utilisés pour le calcul automatique de la valeur des constructions. Chaque classification (A, B, C, D) correspond à un niveau de standing.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
          {loading ? (
            <div className="py-16 text-center text-sm text-gray-400">Chargement…</div>
          ) : refs.length === 0 ? (
            <div className="py-16 text-center">
              <DollarSign size={40} className="text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500">Aucune référence de prix</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Classification</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Description</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Prix / m²</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {refs.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#0B5D3B] text-white text-sm font-bold">
                        {r.classification}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600">{r.description ?? '—'}</td>
                    <td className="px-5 py-4 text-right">
                      <span className="text-sm font-bold text-gray-900">{formatCurrency(r.price_per_sqm)}</span>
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
        title={editRef ? 'Modifier la référence' : 'Nouvelle référence de prix'}
        size="md"
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Annuler</button>
            <button onClick={save} disabled={saving || !form.classification || !form.price_per_sqm} className="px-4 py-2 text-sm bg-[#0B5D3B] text-white rounded-lg hover:bg-[#0a5235] disabled:opacity-60">
              {saving ? 'Enregistrement…' : editRef ? 'Enregistrer' : 'Créer'}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Classification *</label>
              <input value={form.classification} onChange={(e) => setForm({ ...form, classification: e.target.value.toUpperCase() })} className={inputClass} placeholder="A, B, C, D…" maxLength={2} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Prix / m² (FCFA) *</label>
              <input type="number" value={form.price_per_sqm} onChange={(e) => setForm({ ...form, price_per_sqm: e.target.value })} className={inputClass} placeholder="Ex: 150000" min="0" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className={inputClass + ' resize-none'} placeholder="Description du niveau de standing…" />
          </div>
        </div>
      </Modal>

      <Modal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Supprimer la référence"
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteId(null)} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Annuler</button>
            <button onClick={() => remove(deleteId!)} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700">Supprimer</button>
          </div>
        }
      >
        <p className="text-sm text-gray-600">Êtes-vous sûr de vouloir supprimer cette référence de prix ? Les calculs existants ne seront pas affectés.</p>
      </Modal>
    </>
  );
}
