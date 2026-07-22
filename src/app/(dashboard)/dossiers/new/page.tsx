'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { supabase } from '@/lib/supabase/supabase';
import type { Project } from '@/types';
import { Check, ChevronRight, User, MapPin, FolderOpen, ChevronDown } from 'lucide-react';

const REGIONS = [
  'Adamaoua', 'Centre', 'Est', 'Extrême-Nord', 'Littoral',
  'Nord', 'Nord-Ouest', 'Ouest', 'Sud', 'Sud-Ouest',
];

interface WizardData {
  project_id: string;
  expertise_date: string;
  pk: string;
  owner_first_name: string;
  owner_last_name: string;
  owner_national_id: string;
  owner_phone: string;
  region: string;
  department: string;
  subdivision: string;
  village: string;
}

const initial: WizardData = {
  project_id: '', expertise_date: '', pk: '',
  owner_first_name: '', owner_last_name: '', owner_national_id: '', owner_phone: '',
  region: '', department: '', subdivision: '', village: '',
};

const steps = [
  { id: 0, label: 'Projet', icon: FolderOpen },
  { id: 1, label: 'Propriétaire', icon: User },
  { id: 2, label: 'Localisation', icon: MapPin },
];

export default function DossierCreatePage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<WizardData>(initial);
  const [projects, setProjects] = useState<Project[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase.from('projects').select('id, name, reference').order('name').then(({ data }) => {
      setProjects((data as Project[]) ?? []);
    });
  }, []);

  function set(field: keyof WizardData, value: string) {
    setData((d) => ({ ...d, [field]: value }));
  }

  function canNext(): boolean {
    if (step === 0) return !!data.project_id && !!data.expertise_date;
    if (step === 1) return !!data.owner_first_name && !!data.owner_last_name;
    if (step === 2) return !!data.village;
    return true;
  }

  async function finish() {
    setSaving(true);
    setError('');
    const dossierNumber = `DOS-${Date.now().toString().slice(-6)}`;
    const { data: inserted, error: err } = await supabase
      .from('dossiers')
      .insert({
        dossier_number: dossierNumber,
        project_id: data.project_id,
        expertise_date: data.expertise_date || null,
        pk: data.pk || null,
        owner_first_name: data.owner_first_name,
        owner_last_name: data.owner_last_name,
        owner_national_id: data.owner_national_id || null,
        owner_phone: data.owner_phone || null,
        region: data.region || null,
        department: data.department || null,
        subdivision: data.subdivision || null,
        village: data.village || null,
      })
      .select('id')
      .single();

    setSaving(false);
    if (err) { setError(err.message); return; }
    if (inserted) router.push(`/dossiers/${inserted.id}`);
  }

  const inputClass = 'w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/30 focus:border-[#0B5D3B] transition-colors';
  const labelClass = 'block text-sm font-medium text-gray-700 mb-1.5';

  return (
    <>
      <Header title="Nouveau dossier" subtitle="Création d'un dossier d'expropriation" />

      <div className="flex-1 p-6 flex justify-center px-4 md:px-0">
        <div className="w-full max-w-2xl">
          {/* Stepper */}
          <div className="flex items-center mb-8">
            {steps.map((s, i) => (
              <div key={s.id} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center transition-all ${
                      step > s.id
                        ? 'bg-[#0B5D3B] text-white'
                        : step === s.id
                        ? 'bg-[#0B5D3B] text-white ring-4 ring-[#0B5D3B]/20'
                        : 'bg-gray-200 text-gray-400'
                    }`}
                  >
                    {step > s.id ? <Check size={18} /> : <s.icon size={18} />}
                  </div>
                  <span className={`text-xs mt-1.5 font-medium hidden sm:block ${step === s.id ? 'text-[#0B5D3B]' : 'text-gray-400'}`}>
                    {s.label}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-3 mt-[-14px] md:mt-[-18px] transition-colors ${step > s.id ? 'bg-[#0B5D3B]' : 'bg-gray-200'}`} />
                )}
              </div>
            ))}
          </div>

          {/* Step content */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 md:p-8">
            {step === 0 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-base font-semibold text-gray-900 mb-1">Informations du projet</h2>
                  <p className="text-sm text-gray-400">Sélectionnez le projet auquel ce dossier appartient</p>
                </div>
                <div>
                  <label className={labelClass}>Projet *</label>
                  <div className="relative">
                    <select
                      value={data.project_id}
                      onChange={(e) => set('project_id', e.target.value)}
                      className={inputClass + ' appearance-none pr-8'}
                    >
                      <option value="">Sélectionner un projet…</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>{p.name} — {p.reference}</option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Date d'expertise *</label>
                    <input type="date" value={data.expertise_date} onChange={(e) => set('expertise_date', e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>PK</label>
                    <input value={data.pk} onChange={(e) => set('pk', e.target.value)} className={inputClass} placeholder="Ex: PK 12+500" />
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-base font-semibold text-gray-900 mb-1">Informations du propriétaire</h2>
                  <p className="text-sm text-gray-400">Identité du propriétaire de la concession</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Prénom *</label>
                    <input value={data.owner_first_name} onChange={(e) => set('owner_first_name', e.target.value)} className={inputClass} placeholder="Jean" />
                  </div>
                  <div>
                    <label className={labelClass}>Nom *</label>
                    <input value={data.owner_last_name} onChange={(e) => set('owner_last_name', e.target.value)} className={inputClass} placeholder="DUPONT" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>N° CNI</label>
                    <input value={data.owner_national_id} onChange={(e) => set('owner_national_id', e.target.value)} className={inputClass} placeholder="123456789" />
                  </div>
                  <div>
                    <label className={labelClass}>Téléphone</label>
                    <input value={data.owner_phone} onChange={(e) => set('owner_phone', e.target.value)} className={inputClass} placeholder="+237 6XX XXX XXX" />
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-base font-semibold text-gray-900 mb-1">Localisation</h2>
                  <p className="text-sm text-gray-400">Situation géographique de la concession</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Région</label>
                    <div className="relative">
                      <select value={data.region} onChange={(e) => set('region', e.target.value)} className={inputClass + ' appearance-none pr-8'}>
                        <option value="">Sélectionner…</option>
                        {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Département</label>
                    <input value={data.department} onChange={(e) => set('department', e.target.value)} className={inputClass} placeholder="Ex: Mfoundi" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Arrondissement</label>
                    <input value={data.subdivision} onChange={(e) => set('subdivision', e.target.value)} className={inputClass} placeholder="Ex: Yaoundé I" />
                  </div>
                  <div>
                    <label className={labelClass}>Village / Quartier *</label>
                    <input value={data.village} onChange={(e) => set('village', e.target.value)} className={inputClass} placeholder="Ex: Nlongkak" />
                  </div>
                </div>
              </div>
            )}

            {error && <p className="mt-4 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

            {/* Navigation */}
            <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
              <button
                onClick={() => step > 0 ? setStep(step - 1) : router.push('/dossiers')}
                className="px-4 md:px-5 py-2.5 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {step === 0 ? 'Annuler' : 'Précédent'}
              </button>
              {step < 2 ? (
                <button
                  onClick={() => setStep(step + 1)}
                  disabled={!canNext()}
                  className="flex items-center gap-2 px-4 md:px-5 py-2.5 text-sm bg-[#0B5D3B] text-white rounded-lg hover:bg-[#0a5235] transition-colors disabled:opacity-50"
                >
                  Suivant <ChevronRight size={15} />
                </button>
              ) : (
                <button
                  onClick={finish}
                  disabled={saving || !canNext()}
                  className="flex items-center gap-2 px-4 md:px-5 py-2.5 text-sm bg-[#0B5D3B] text-white rounded-lg hover:bg-[#0a5235] transition-colors disabled:opacity-50"
                >
                  <Check size={15} />
                  {saving ? 'Création…' : 'Créer le dossier'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
