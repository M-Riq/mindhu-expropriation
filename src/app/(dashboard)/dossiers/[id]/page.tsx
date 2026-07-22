'use client';

import { useEffect, useState } from 'react';
import { Header } from '@/components/layout/Header';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/supabase';
import type { Dossier, Construction, PriceReference, DepreciationReference } from '@/types';
import { InfoTab } from '@/components/dossiers/tabs/InfoTab';
import { ConstructionsTab } from '@/components/dossiers/tabs/ConstructionsTab';
import { FinancialTab } from '@/components/dossiers/tabs/FinancialTab';
import { ReportTab } from '@/components/dossiers/tabs/ReportTab';
import { Info, Building2, BarChart3, FileText, ArrowLeft } from 'lucide-react';

const tabs = [
  { id: 'info', label: 'Informations', icon: Info },
  { id: 'constructions', label: 'Constructions', icon: Building2 },
  { id: 'financial', label: 'Synthèse financière', icon: BarChart3 },
  { id: 'report', label: 'Rapport', icon: FileText },
];

export default function DossierDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const dossierId = params.id;
  const [activeTab, setActiveTab] = useState('info');
  const [dossier, setDossier] = useState<Dossier | null>(null);
  const [constructions, setConstructions] = useState<Construction[]>([]);
  const [priceRefs, setPriceRefs] = useState<PriceReference[]>([]);
  const [deprRefs, setDeprRefs] = useState<DepreciationReference[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadDossier() {
    const { data } = await supabase
      .from('dossiers')
      .select('*, project:projects(id, name, reference, pk)')
      .eq('id', dossierId)
      .maybeSingle();
    setDossier(data as Dossier | null);
  }

  async function loadConstructions() {
    const { data } = await supabase
      .from('constructions')
      .select('*, photos:construction_photos(*)')
      .eq('dossier_id', dossierId)
      .order('created_at');
    setConstructions((data as Construction[]) ?? []);
  }

  async function loadRefs() {
    const [{ data: pr }, { data: dr }] = await Promise.all([
      supabase.from('price_references').select('*'),
      supabase.from('depreciation_references').select('*').order('age_min'),
    ]);
    setPriceRefs((pr as PriceReference[]) ?? []);
    setDeprRefs((dr as DepreciationReference[]) ?? []);
  }

  async function load() {
    await Promise.all([loadDossier(), loadConstructions(), loadRefs()]);
    setLoading(false);
  }

  useEffect(() => { load(); }, [dossierId]);

  if (loading) {
    return (
      <>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm text-gray-400">Chargement…</p>
        </div>
      </>
    );
  }

  if (!dossier) {
    return (
      <>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-sm text-gray-500 mb-3">Dossier introuvable</p>
            <button onClick={() => router.push('/dossiers')} className="text-sm text-[#0B5D3B] hover:underline">
              Retour aux dossiers
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title={`Dossier ${dossier.dossier_number}`}
        subtitle={`${dossier.owner_last_name} ${dossier.owner_first_name} — ${dossier.village ?? 'Localisation non définie'}`}
        actions={
          <button
            onClick={() => router.push('/dossiers')}
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors sm:gap-2 md:gap-2 md:px-4"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">Retour</span>
            <span className="sm:hidden">←</span>
          </button>
        }
      />

      {/* Tab bar */}
      <div className="bg-white border-b border-gray-200 px-6">
        <div className="flex gap-0 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium border-b-2 transition-all whitespace-nowrap flex-shrink-0 ${
                activeTab === tab.id
                  ? 'border-[#0B5D3B] text-[#0B5D3B]'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon size={15} />
              {tab.label}
              {tab.id === 'constructions' && constructions.length > 0 && (
                <span className="ml-1 bg-[#0B5D3B]/10 text-[#0B5D3B] text-xs rounded-full px-2 py-0.5 font-semibold">
                  {constructions.length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-auto">
        {activeTab === 'info' && (
          <InfoTab dossier={dossier} onRefresh={loadDossier} />
        )}
        {activeTab === 'constructions' && (
          <ConstructionsTab
            dossier={dossier}
            constructions={constructions}
            priceRefs={priceRefs}
            deprRefs={deprRefs}
            onRefresh={loadConstructions}
          />
        )}
        {activeTab === 'financial' && (
          <FinancialTab
            constructions={constructions}
            priceRefs={priceRefs}
            deprRefs={deprRefs}
          />
        )}
        {activeTab === 'report' && (
          <ReportTab
            dossier={dossier}
            constructions={constructions}
            priceRefs={priceRefs}
            deprRefs={deprRefs}
          />
        )}
      </div>
    </>
  );
}
