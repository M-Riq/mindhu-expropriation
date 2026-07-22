'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { supabase } from '@/lib/supabase/supabase';
import { formatCurrency } from '@/lib/calculations';
import { exportToExcel } from '@/lib/exportExcel';
import { exportExcel } from '@/lib/reports/exporters/excelExporter';
import { buildDossiersReport } from '@/lib/reports/builders/buildDossierReport';
import {
  FolderOpen,
  FileText,
  Building2,
  TrendingUp,
  Plus,
  ArrowRight,
  Clock,
  Download,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

interface Stats {
  totalProjects: number;
  totalDossiers: number;
  totalConstructions: number;
  totalValue: number;
}

interface RecentDossier {
  id: string;
  dossier_number: string;
  owner_first_name: string;
  owner_last_name: string;
  village: string | null;
  created_at: string;
  project: { name: string } | null;
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  sub,
}: {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ size?: number | string; className?: string }>;
  color: string;
  sub?: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-xs md:text-sm text-gray-500 font-medium">{title}</p>
          <p className="text-xl md:text-2xl font-bold text-gray-900 mt-1 truncate">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-1 hidden sm:block">{sub}</p>}
        </div>
        <div className={`w-9 h-9 md:w-11 md:h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
          <Icon size={18} className="text-white md:hidden" />
          <Icon size={20} className="text-white hidden md:block" />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats>({
    totalProjects: 0,
    totalDossiers: 0,
    totalConstructions: 0,
    totalValue: 0,
  });
  const [recentDossiers, setRecentDossiers] = useState<RecentDossier[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  async function handleExport() {
    setExporting(true);
    setExportStatus('idle');
    try {
      const report = await buildDossiersReport()
      await exportExcel(report);
      setExportStatus('success');
      setTimeout(() => setExportStatus('idle'), 4000);
    } catch {
      setExportStatus('error');
      setTimeout(() => setExportStatus('idle'), 4000);
    }
    setExporting(false);
  }

  useEffect(() => {
    async function load() {
      const [
        { count: projects },
        { count: dossiers },
        { count: constructions },
        { data: recent },
      ] = await Promise.all([
        supabase.from('projects').select('*', { count: 'exact', head: true }),
        supabase.from('dossiers').select('*', { count: 'exact', head: true }),
        supabase.from('constructions').select('*', { count: 'exact', head: true }),
        supabase
          .from('dossiers')
          .select('id, dossier_number, owner_first_name, owner_last_name, village, created_at, project:projects(name)')
          .order('created_at', { ascending: false })
          .limit(8),
      ]);

      setStats({
        totalProjects: projects ?? 0,
        totalDossiers: dossiers ?? 0,
        totalConstructions: constructions ?? 0,
        totalValue: 0,
      });

      setRecentDossiers((recent as RecentDossier[] | null) ?? []);
      setLoading(false);
    }

    load();
  }, []);

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  return (
    <>
      <Header
        title="Tableau de bord"
        subtitle="Vue d'ensemble de la plateforme"
        actions={
          <>
            {exportStatus === 'success' && (
              <span className="flex items-center gap-1.5 px-3 py-2 text-sm text-emerald-700 bg-emerald-50 rounded-lg">
                <CheckCircle size={15} /> Export réussi
              </span>
            )}
            {exportStatus === 'error' && (
              <span className="flex items-center gap-1.5 px-3 py-2 text-sm text-red-700 bg-red-50 rounded-lg">
                <AlertCircle size={15} /> Erreur
              </span>
            )}
            <button
              onClick={handleExport}
              disabled={exporting}
              className="flex items-center gap-1.5 px-3 md:px-4 py-2 border border-[#0B5D3B] text-[#0B5D3B] text-sm font-medium rounded-lg hover:bg-[#0B5D3B]/5 transition-colors disabled:opacity-50"
            >
              <Download size={15} />
              <span className="hidden sm:inline">{exporting ? 'Export…' : 'Exporter Excel'}</span>
            </button>
            <button
              onClick={() => router.push('/dossiers/new')}
              className="flex items-center gap-1.5 md:gap-2 px-3 md:px-4 py-2 bg-[#0B5D3B] text-white text-sm font-medium rounded-lg hover:bg-[#0a5235] transition-colors shadow-sm"
            >
              <Plus size={15} />
              <span className="hidden sm:inline">Nouveau dossier</span>
              <span className="sm:hidden">Nouveau</span>
            </button>
          </>
        }
      />

      <div className="flex-1 p-4 md:p-6 space-y-4 md:space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          <StatCard
            title="Projets"
            value={loading ? '—' : stats.totalProjects}
            icon={FolderOpen}
            color="bg-[#0B5D3B]"
            sub="Projets actifs"
          />
          <StatCard
            title="Dossiers"
            value={loading ? '—' : stats.totalDossiers}
            icon={FileText}
            color="bg-blue-600"
            sub="Concessions évaluées"
          />
          <StatCard
            title="Constructions"
            value={loading ? '—' : stats.totalConstructions}
            icon={Building2}
            color="bg-orange-500"
            sub="Ouvrages enregistrés"
          />
          <StatCard
            title="Valeur totale"
            value={loading ? '—' : formatCurrency(stats.totalValue)}
            icon={TrendingUp}
            color="bg-emerald-600"
            sub="Toutes constructions"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          {/* Recent dossiers */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between px-4 md:px-6 py-4 border-b border-gray-100">
              <div>
                <h2 className="text-sm font-semibold text-gray-900">Dossiers récents</h2>
                <p className="text-xs text-gray-400 mt-0.5 hidden sm:block">Dernières concessions enregistrées</p>
              </div>
              <button
                onClick={() => router.push('/dossiers')}
                className="text-xs text-[#0B5D3B] hover:underline flex items-center gap-1"
              >
                Voir tous <ArrowRight size={12} />
              </button>
            </div>
            <div className="divide-y divide-gray-50">
              {loading ? (
                <div className="px-4 md:px-6 py-12 text-center text-sm text-gray-400">Chargement...</div>
              ) : recentDossiers.length === 0 ? (
                <div className="px-4 md:px-6 py-12 text-center">
                  <FileText size={32} className="text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-gray-500">Aucun dossier pour l'instant</p>
                  <button
                    onClick={() => router.push('/dossiers/new')}
                    className="mt-3 text-sm text-[#0B5D3B] hover:underline"
                  >
                    Creer un premier dossier
                  </button>
                </div>
              ) : (
                recentDossiers.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => router.push(`/dossiers/${d.id}`)}
                    className="w-full flex items-center gap-3 md:gap-4 px-4 md:px-6 py-3 md:py-3.5 hover:bg-gray-50 transition-colors text-left"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#0B5D3B]/10 flex items-center justify-center flex-shrink-0">
                      <FileText size={15} className="text-[#0B5D3B]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {d.owner_last_name} {d.owner_first_name}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {d.dossier_number}
                        {d.village ? ` · ${d.village}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 flex-shrink-0 hidden sm:flex">
                      <Clock size={12} />
                      {formatDate(d.created_at)}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Quick actions */}
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 md:p-5">
              <h2 className="text-sm font-semibold text-gray-900 mb-4">Actions rapides</h2>
              <div className="space-y-2">
                {[
                  {
                    label: 'Creer un dossier',
                    sub: 'Nouvelle concession',
                    path: '/dossiers/new',
                    icon: FileText,
                    color: 'bg-[#0B5D3B]/10 text-[#0B5D3B]',
                  },
                  {
                    label: 'Creer un projet',
                    sub: 'Nouveau projet',
                    path: '/projects',
                    icon: FolderOpen,
                    color: 'bg-blue-50 text-blue-600',
                  },
                  {
                    label: 'Voir tous les dossiers',
                    sub: 'Liste complete',
                    path: '/dossiers',
                    icon: Building2,
                    color: 'bg-orange-50 text-orange-600',
                  },
                ].map((action) => (
                  <button
                    key={action.path}
                    onClick={() => router.push(action.path)}
                    className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors border border-gray-100"
                  >
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${action.color}`}>
                      <action.icon size={17} />
                    </div>
                    <div className="text-left min-w-0">
                      <p className="text-sm font-medium text-gray-800">{action.label}</p>
                      <p className="text-xs text-gray-400">{action.sub}</p>
                    </div>
                    <ArrowRight size={14} className="ml-auto text-gray-300 flex-shrink-0" />
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#0B5D3B] to-[#0d6b45] rounded-xl p-5 text-white">
              <Building2 size={24} className="text-white/70 mb-3" />
              <h3 className="font-semibold text-sm mb-1">MINHDU — Expropriation</h3>
              <p className="text-white/60 text-xs leading-relaxed">
                Plateforme officielle de gestion des dossiers d'expropriation pour la construction.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
