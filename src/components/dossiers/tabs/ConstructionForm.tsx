'use client';

import { useRef, useState } from 'react';
import { supabase } from '@/lib/supabase/supabase';
import type { Construction, ConstructionPhoto, DepreciationReference, PriceReference } from '@/types';
import {
  evaluateConstruction,
  formatCurrency,
  formatNumber,
  FINISHING_OPTIONS,
} from '@/lib/calculations';
import { X, Upload, Trash2, Calculator, Zap, ChevronDown } from 'lucide-react';

interface Props {
  dossierId: string;
  construction: Construction | null;
  priceRefs: PriceReference[];
  deprRefs: DepreciationReference[];
  onClose: () => void;
  onSaved: () => void;
}

type RadioGroup = {
  label: string;
  field: keyof FormData;
  options: string[];
};

interface FormData {
  name: string;
  construction_type: string;
  classification: string;
  construction_year: string;
  electrified: boolean;
  foundation_type: string;
  roofing_type: string;
  floor_type: string;
  elevation_type: string;
  joinery_type: string;
  finishing_type: string;
  equipment: string[];
  length: string;
  width: string;
  height: string;
  notes: string;
}

const EQUIPMENT_OPTIONS = ['Cuisine', 'Armoires / Placards', 'Installations sanitaires', 'Plafond', 'Plan de travail'];
const CLASSIFICATIONS = ['A', 'B', 'C', 'D'];
const CONSTRUCTION_TYPES = ['Maison principale', 'Garage', 'Cuisine', 'Clôture', 'Portail', 'Toilettes', 'Bâtiment annexe', 'Autre'];

const RADIO_GROUPS: RadioGroup[] = [
  {
    label: 'Fondations',
    field: 'foundation_type',
    options: ['Béton armé', 'Pierre', 'Brique de terre', 'Terre stabilisée', 'Autre'],
  },
  {
    label: 'Toiture',
    field: 'roofing_type',
    options: ['Tuiles', 'Tôles aluminium', 'Couverture métallique', 'Autre'],
  },
  {
    label: 'Plancher',
    field: 'floor_type',
    options: ['Dalle pleine', 'Dalle creuse', 'Plancher bois', 'Terre battue'],
  },
  {
    label: 'Élévation / Murs',
    field: 'elevation_type',
    options: ['Béton armé', 'Parpaings', 'Brique de terre', 'Brique cuite', 'Bois'],
  },
  {
    label: 'Menuiserie',
    field: 'joinery_type',
    options: ['Aluminium', 'Bois', 'PVC', 'Métal', 'Naco'],
  },
  {
    label: 'Finitions',
    field: 'finishing_type',
    options: FINISHING_OPTIONS,
  },
];

const empty: FormData = {
  name: '', construction_type: '', classification: '', construction_year: '',
  electrified: false, foundation_type: '', roofing_type: '', floor_type: '',
  elevation_type: '', joinery_type: '', finishing_type: '', equipment: [],
  length: '', width: '', height: '', notes: '',
};

export function ConstructionForm({ dossierId, construction, priceRefs, deprRefs, onClose, onSaved }: Props) {
  const [form, setForm] = useState<FormData>(() =>
    construction
      ? {
          name: construction.name,
          construction_type: construction.construction_type ?? '',
          classification: construction.classification ?? '',
          construction_year: construction.construction_year?.toString() ?? '',
          electrified: construction.electrified,
          foundation_type: construction.foundation_type ?? '',
          roofing_type: construction.roofing_type ?? '',
          floor_type: construction.floor_type ?? '',
          elevation_type: construction.elevation_type ?? '',
          joinery_type: construction.joinery_type ?? '',
          finishing_type: construction.finishing_type ?? '',
          equipment: (construction.equipment as string[]) ?? [],
          length: construction.length.toString(),
          width: construction.width.toString(),
          height: construction.height.toString(),
          notes: construction.notes ?? '',
        }
      : empty
  );

  const [photos, setPhotos] = useState<ConstructionPhoto[]>(construction?.photos ?? []);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const evalData = {
    length: parseFloat(form.length) || 0,
    width: parseFloat(form.width) || 0,
    height: form.height ? parseFloat(form.height) || null : null,
    construction_year: form.construction_year ? parseInt(form.construction_year) : null,
    classification: form.classification || null,
    finishing_type: form.finishing_type || null,
  };
  const ev = evaluateConstruction(evalData, priceRefs, deprRefs);

  function toggleEquipment(item: string) {
    setForm((f) => ({
      ...f,
      equipment: f.equipment.includes(item)
        ? f.equipment.filter((e) => e !== item)
        : [...f.equipment, item],
    }));
  }

  async function uploadPhoto(file: File) {
    setUploadingPhoto(true);
    const ext = file.name.split('.').pop();
    const path = `${dossierId}/${construction?.id ?? 'new'}/${Date.now()}.${ext}`;
    const { data: uploadData, error } = await supabase.storage
      .from('construction-photos')
      .upload(path, file, { upsert: true });

    if (!error && uploadData) {
      const { data: urlData } = supabase.storage.from('construction-photos').getPublicUrl(uploadData.path);
      setPhotos((prev) => [
        ...prev,
        { id: crypto.randomUUID(), construction_id: construction?.id ?? '', url: urlData.publicUrl, caption: null, created_at: new Date().toISOString() },
      ]);
    }
    setUploadingPhoto(false);
  }

  async function removePhoto(photo: ConstructionPhoto) {
    if (photo.id && construction?.id) {
      await supabase.from('construction_photos').delete().eq('id', photo.id);
    }
    setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
  }

  async function save() {
    if (!form.name) return;
    setSaving(true);

    const payload = {
      dossier_id: dossierId,
      name: form.name,
      construction_type: form.construction_type || null,
      classification: form.classification || null,
      construction_year: form.construction_year ? parseInt(form.construction_year) : null,
      electrified: form.electrified,
      foundation_type: form.foundation_type || null,
      roofing_type: form.roofing_type || null,
      floor_type: form.floor_type || null,
      elevation_type: form.elevation_type || null,
      joinery_type: form.joinery_type || null,
      finishing_type: form.finishing_type || null,
      equipment: form.equipment,
      length: parseFloat(form.length) || 0,
      width: parseFloat(form.width) || 0,
      height: parseFloat(form.height) || 0,
      notes: form.notes || null,
    };

    let cId = construction?.id;
    if (construction) {
      await supabase.from('constructions').update(payload).eq('id', construction.id);
    } else {
      const { data } = await supabase.from('constructions').insert(payload).select('id').single();
      cId = data?.id;
    }

    if (cId) {
      for (const photo of photos) {
        if (!photo.construction_id) {
          await supabase.from('construction_photos').insert({
            construction_id: cId,
            url: photo.url,
            caption: photo.caption,
          });
        }
      }
    }

    setSaving(false);
    onSaved();
  }

  const inputClass = 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/30 focus:border-[#0B5D3B]';
  const labelClass = 'block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2';

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative ml-auto w-full max-w-full md:max-w-4xl bg-white h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              {construction ? 'Modifier la construction' : 'Nouvelle construction'}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">Fiche d'identification et d'évaluation de l'ouvrage</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto flex flex-col md:flex-row">
          {/* Main form */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">

            {/* General info */}
            <Section title="Informations générales">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className={labelClass}>Nom de la construction *</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} placeholder="Ex: Maison principale, Garage, Cuisine…" />
                </div>
                <div>
                  <label className={labelClass}>Type</label>
                  <div className="relative">
                    <select value={form.construction_type} onChange={(e) => setForm({ ...form, construction_type: e.target.value })} className={inputClass + ' appearance-none pr-8'}>
                      <option value="">Sélectionner…</option>
                      {CONSTRUCTION_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Classification</label>
                  <div className="flex gap-2">
                    {CLASSIFICATIONS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setForm({ ...form, classification: form.classification === c ? '' : c })}
                        className={`flex-1 py-2 rounded-lg text-sm font-bold border-2 transition-all ${
                          form.classification === c
                            ? 'border-[#0B5D3B] bg-[#0B5D3B] text-white'
                            : 'border-gray-200 text-gray-500 hover:border-gray-300'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Année de construction</label>
                  <input type="number" value={form.construction_year} onChange={(e) => setForm({ ...form, construction_year: e.target.value })} className={inputClass} placeholder="Ex: 2005" min="1900" max={new Date().getFullYear()} />
                </div>
                <div>
                  <label className={labelClass}>Électrification</label>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, electrified: !form.electrified })}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                      form.electrified ? 'border-yellow-400 bg-yellow-50 text-yellow-700' : 'border-gray-200 text-gray-500'
                    }`}
                  >
                    <Zap size={15} />
                    {form.electrified ? 'Oui — Électrifié' : 'Non électrifié'}
                  </button>
                </div>
              </div>
            </Section>

            {/* Technical characteristics */}
            {RADIO_GROUPS.map((group) => (
              <Section key={group.field} title={group.label}>
                <div className="flex flex-wrap gap-2">
                  {group.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setForm({ ...form, [group.field]: form[group.field] === opt ? '' : opt })}
                      className={`px-3.5 py-2 rounded-lg text-sm border-2 transition-all font-medium ${
                        form[group.field] === opt
                          ? 'border-[#0B5D3B] bg-[#0B5D3B]/5 text-[#0B5D3B]'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </Section>
            ))}

            {/* Equipment */}
            <Section title="Équipements">
              <div className="flex flex-wrap gap-2">
                {EQUIPMENT_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleEquipment(opt)}
                    className={`px-3.5 py-2 rounded-lg text-sm border-2 transition-all font-medium ${
                      form.equipment.includes(opt)
                        ? 'border-[#0B5D3B] bg-[#0B5D3B]/5 text-[#0B5D3B]'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </Section>

            {/* Dimensions */}
            <Section title="Dimensions">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Longueur (m)</label>
                  <input type="number" value={form.length} onChange={(e) => setForm({ ...form, length: e.target.value })} className={inputClass} placeholder="0.00" step="0.01" min="0" />
                </div>
                <div>
                  <label className={labelClass}>Largeur (m)</label>
                  <input type="number" value={form.width} onChange={(e) => setForm({ ...form, width: e.target.value })} className={inputClass} placeholder="0.00" step="0.01" min="0" />
                </div>
                <div>
                  <label className={labelClass}>Hauteur (m) <span className="font-normal normal-case tracking-normal text-gray-400">— optionnel</span></label>
                  <input type="number" value={form.height} onChange={(e) => setForm({ ...form, height: e.target.value })} className={inputClass} placeholder="Optionnel" step="0.01" min="0" />
                </div>
              </div>
              {ev.surfaceArea > 0 && (
                <div className="mt-3 p-3 bg-[#0B5D3B]/5 rounded-lg flex items-center gap-2">
                  <Calculator size={15} className="text-[#0B5D3B]" />
                  <span className="text-sm text-[#0B5D3B] font-medium">
                    Surface calculée : <strong>{formatNumber(ev.surfaceArea)} m²</strong>
                    {evalData.height && evalData.height > 0 && (
                      <span className="block text-xs text-[#0B5D3B]/70 mt-0.5">
                        (Longueur × Largeur × Hauteur)
                      </span>
                    )}
                  </span>
                </div>
              )}
            </Section>

            {/* Photos */}
            <Section title="Photos">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-[#0B5D3B] hover:bg-[#0B5D3B]/5 transition-colors"
              >
                <Upload size={24} className="text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500">Cliquez ou glissez-déposez des photos</p>
                <p className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP — Max 10 Mo par photo</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={async (e) => {
                  for (const file of Array.from(e.target.files ?? [])) {
                    await uploadPhoto(file);
                  }
                }}
              />
              {uploadingPhoto && <p className="text-xs text-[#0B5D3B] mt-2">Chargement de la photo…</p>}
              {photos.length > 0 && (
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {photos.map((p) => (
                    <div key={p.id} className="relative group">
                      <img src={p.url} alt="" className="w-full h-24 object-cover rounded-lg border border-gray-200" />
                      <button
                        onClick={() => removePhoto(p)}
                        className="absolute top-1.5 right-1.5 w-6 h-6 bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </Section>

            {/* Notes */}
            <Section title="Observations">
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={3}
                className={inputClass + ' resize-none'}
                placeholder="Observations ou remarques particulières sur l'ouvrage…"
              />
            </Section>
          </div>

          {/* Sticky evaluation panel */}
          <div className="mt-10 border-t border-gray-200 bg-gray-50 md:w-72 md:flex-shrink-0 md:border-l md:border-t-0 md:border-gray-200 md:bg-gray-50 md:p-5 md:overflow-y-auto">
            <div className="sticky top-0">
              <div className="flex items-center gap-2 mb-4">
                <Calculator size={16} className="text-[#0B5D3B]" />
                <h3 className="text-sm font-semibold text-gray-900">Évaluation automatique</h3>
              </div>

              <div className="space-y-3">
                {[
                  { label: 'Surface', value: ev.surfaceArea > 0 ? `${formatNumber(ev.surfaceArea)} m²` : '—' },
                  { label: 'Âge du bâtiment', value: form.construction_year ? `${ev.buildingAge} ans` : '—' },
                  { label: 'Prix de référence / m²', value: ev.pricePerSqm > 0 ? formatCurrency(ev.pricePerSqm) : '—' },
                  { label: 'Coef. de vétusté', value: form.construction_year ? formatNumber(ev.depreciationCoef) : '—' },
                  { label: 'Coef. de finitions', value: form.finishing_type ? formatNumber(ev.finishingCoef) : '—' },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-white rounded-lg p-3 border border-gray-200">
                    <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                    <p className="text-sm font-semibold text-gray-800">{value}</p>
                  </div>
                ))}

                <div className="bg-[#0B5D3B] rounded-xl p-4 mt-4">
                  <p className="text-white/70 text-xs mb-1">Valeur de la construction</p>
                  <p className="text-white text-xl font-bold">
                    {ev.totalValue > 0 ? formatCurrency(ev.totalValue) : '—'}
                  </p>
                  {ev.totalValue > 0 && (
                    <p className="text-white/50 text-xs mt-1">
                      {formatNumber(ev.surfaceArea)} m² × {formatCurrency(ev.pricePerSqm)}/m² × {formatNumber(ev.depreciationCoef)} × {formatNumber(ev.finishingCoef)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors">
            Annuler
          </button>
          <button
            onClick={save}
            disabled={saving || !form.name}
            className="px-5 py-2 text-sm bg-[#0B5D3B] text-white rounded-lg hover:bg-[#0a5235] transition-colors disabled:opacity-60 font-medium"
          >
            {saving ? 'Enregistrement…' : construction ? 'Enregistrer les modifications' : 'Ajouter la construction'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100 pb-2">{title}</h3>
      {children}
    </div>
  );
}
