'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase/supabase';
import type { Dossier } from '@/types';
import { Edit2, Save, X, User, MapPin, FolderOpen, ChevronDown } from 'lucide-react';

const REGIONS = [
  'Adamaoua', 'Centre', 'Est', 'Extrême-Nord', 'Littoral',
  'Nord', 'Nord-Ouest', 'Ouest', 'Sud', 'Sud-Ouest',
];

interface Props {
  dossier: Dossier;
  onRefresh: () => void;
}

function InfoRow({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="py-3 flex items-start gap-4">
      <span className="text-sm text-gray-500 w-32 md:w-40 flex-shrink-0">{label}</span>
      <span className="text-sm font-medium text-gray-900">{value || <span className="text-gray-400 font-normal">—</span>}</span>
    </div>
  );
}

function Section({ title, icon: Icon, children }: { title: string; icon: React.ComponentType<{ size?: number | string; className?: string }>; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="flex items-center gap-2.5 px-6 py-4 border-b border-gray-100 bg-gray-50">
        <Icon size={15} className="text-[#0B5D3B]" />
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      </div>
      <div className="px-6 divide-y divide-gray-100">{children}</div>
    </div>
  );
}

export function InfoTab({ dossier, onRefresh }: Props) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    expertise_date: dossier.expertise_date ?? '',
    pk: dossier.pk ?? '',
    owner_first_name: dossier.owner_first_name,
    owner_last_name: dossier.owner_last_name,
    owner_national_id: dossier.owner_national_id ?? '',
    owner_phone: dossier.owner_phone ?? '',
    region: dossier.region ?? '',
    department: dossier.department ?? '',
    subdivision: dossier.subdivision ?? '',
    village: dossier.village ?? '',
  });

  const inputClass = 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/30 focus:border-[#0B5D3B]';

  async function save() {
    setSaving(true);
    await supabase.from('dossiers').update({
      expertise_date: form.expertise_date || null,
      pk: form.pk || null,
      owner_first_name: form.owner_first_name,
      owner_last_name: form.owner_last_name,
      owner_national_id: form.owner_national_id || null,
      owner_phone: form.owner_phone || null,
      region: form.region || null,
      department: form.department || null,
      subdivision: form.subdivision || null,
      village: form.village || null,
    }).eq('id', dossier.id);
    setSaving(false);
    setEditing(false);
    onRefresh();
  }

  function formatDate(d: string | null) {
    if (!d) return null;
    return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
  }

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* Edit toggle */}
      <div className="flex justify-end gap-2">
        {editing ? (
          <>
            <button onClick={() => setEditing(false)} className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
              <X size={14} /> Annuler
            </button>
            <button onClick={save} disabled={saving} className="flex items-center gap-1.5 px-3 py-2 text-sm bg-[#0B5D3B] text-white rounded-lg hover:bg-[#0a5235] disabled:opacity-60">
              <Save size={14} /> {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </>
        ) : (
          <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">
            <Edit2 size={14} /> Modifier
          </button>
        )}
      </div>

      {editing ? (
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FolderOpen size={15} className="text-[#0B5D3B]" /> Informations du projet
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Date d'expertise</label>
                <input type="date" value={form.expertise_date} onChange={(e) => setForm({ ...form, expertise_date: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">PK</label>
                <input value={form.pk} onChange={(e) => setForm({ ...form, pk: e.target.value })} className={inputClass} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <User size={15} className="text-[#0B5D3B]" /> Propriétaire
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Prénom</label>
                <input value={form.owner_first_name} onChange={(e) => setForm({ ...form, owner_first_name: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Nom</label>
                <input value={form.owner_last_name} onChange={(e) => setForm({ ...form, owner_last_name: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">N° CNI</label>
                <input value={form.owner_national_id} onChange={(e) => setForm({ ...form, owner_national_id: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Téléphone</label>
                <input value={form.owner_phone} onChange={(e) => setForm({ ...form, owner_phone: e.target.value })} className={inputClass} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MapPin size={15} className="text-[#0B5D3B]" /> Localisation
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Région</label>
                <div className="relative">
                  <select value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} className={inputClass + ' appearance-none pr-8'}>
                    <option value="">—</option>
                    {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Département</label>
                <input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Arrondissement</label>
                <input value={form.subdivision} onChange={(e) => setForm({ ...form, subdivision: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Village / Quartier</label>
                <input value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })} className={inputClass} />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
          <Section title="Informations du projet" icon={FolderOpen}>
            <InfoRow label="N° Dossier" value={dossier.dossier_number} />
            <InfoRow label="Projet" value={(dossier.project as any)?.name ?? null} />
            <InfoRow label="Référence projet" value={(dossier.project as any)?.reference ?? null} />
            <InfoRow label="Date d'expertise" value={formatDate(dossier.expertise_date)} />
            <InfoRow label="PK" value={dossier.pk} />
          </Section>

          <Section title="Propriétaire" icon={User}>
            <InfoRow label="Prénom" value={dossier.owner_first_name} />
            <InfoRow label="Nom" value={dossier.owner_last_name} />
            <InfoRow label="N° CNI" value={dossier.owner_national_id} />
            <InfoRow label="Téléphone" value={dossier.owner_phone} />
          </Section>

          <Section title="Localisation" icon={MapPin}>
            <InfoRow label="Région" value={dossier.region} />
            <InfoRow label="Département" value={dossier.department} />
            <InfoRow label="Arrondissement" value={dossier.subdivision} />
            <InfoRow label="Village / Quartier" value={dossier.village} />
          </Section>
        </div>
      )}
    </div>
  );
}
