'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { supabase } from '@/lib/supabase/supabase';
import { exportToExcel } from '@/lib/exportExcel';
import type { Dossier, Project } from '@/types';
import {
  Plus,
  Search,
  FileText,
  Eye,
  Edit2,
  Trash2,
  Calendar,
  MapPin,
  ChevronDown,
  Download,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';

export default function DossiersPage() {
  const router = useRouter();
  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  async function load() {
    const [{ data: dos }, { data: proj }] = await Promise.all([
      supabase
        .from('dossiers')
        .select('*, project:projects(id, name)')
        .order('created_at', { ascending: false }),
      supabase.from('projects').select('id, name').order('name'),
    ]);
    setDossiers((dos as Dossier[]) ?? []);
    setProjects((proj as Project[]) ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleExport() {
    setExporting(true);
    setExportStatus('idle');
    try {
      await exportToExcel();
      setExportStatus('success');
      setTimeout(() => setExportStatus('idle'), 4000);
    } catch (err: any) {
      setExportStatus('error');
      setTimeout(() => setExportStatus('idle'), 4000);
    }
    setExporting(false);
  }

  async function remove(id: string) {
    await supabase.from('dossiers').delete().eq('id', id);
    setDeleteId(null);
    load();
  }

  const filtered = dossiers.filter((d) => {
    const term = search.toLowerCase();
    const matchSearch =
      !search ||
      d.dossier_number.toLowerCase().includes(term) ||
      d.owner_first_name.toLowerCase().includes(term) ||
      d.owner_last_name.toLowerCase().includes(term) ||
      (d.village ?? '').toLowerCase().includes(term);
    const matchProject = !projectFilter || d.project_id === projectFilter;
    return matchSearch && matchProject;
  });

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  return (
    <>
      <Header
        title="Dossiers d'expropriation"
        subtitle="Liste de toutes les concessions évaluées"
        actions={
          <>
            {exportStatus === 'success' && (
              <span className="flex items-center gap-1.5 px-3 py-2 text-sm text-emerald-700 bg-emerald-50 rounded-lg">
                <CheckCircle size={15} /> Export réussi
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
              className="flex items-center gap-2 px-3 md:px-4 py-2 border border-[#0B5D3B] text-[#0B5D3B] text-sm font-medium rounded-lg hover:bg-[#0B5D3B]/5 transition-colors disabled:opacity-50"
            >
              <Download size={15} />
              <span className="hidden sm:inline">{exporting ? 'Export en cours…' : 'Exporter Excel'}</span>
            </button>
            <button
              onClick={() => router.push('/dossiers/new')}
              className="flex items-center gap-2 px-3 md:px-4 py-2 bg-[#0B5D3B] text-white text-sm font-medium rounded-lg hover:bg-[#0a5235] transition-colors shadow-sm"
            >
              <Plus size={15} />
              <span className="hidden sm:inline">Nouveau dossier</span>
              <span className="sm:hidden">Nouveau</span>
            </button>
          </>
        }
      />

      <div className="flex-1 p-4 md:p-6 space-y-4">
        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 sm:flex-initial">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un dossier..."
              className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/30 focus:border-[#0B5D3B] w-full sm:w-64"
            />
          </div>
          <div className="relative w-full sm:w-auto">
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/30 focus:border-[#0B5D3B] bg-white text-gray-700 w-full"
            >
              <option value="">Tous les projets</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
          <span className="text-sm text-gray-400 ml-auto">{filtered.length} dossier{filtered.length !== 1 ? 's' : ''}</span>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="py-16 text-center text-sm text-gray-400">Chargement…</div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center">
              <FileText size={40} className="text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500">Aucun dossier trouvé</p>
              <button onClick={() => router.push('/dossiers/new')} className="mt-3 text-sm text-[#0B5D3B] hover:underline">
                Créer le premier dossier
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">N° Dossier</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Propriétaire</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Projet</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Localisation</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date d'expertise</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filtered.map((d) => (
                    <tr key={d.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-[#0B5D3B]/10 flex items-center justify-center flex-shrink-0">
                            <FileText size={13} className="text-[#0B5D3B]" />
                          </div>
                          <span className="text-sm font-mono font-medium text-gray-900">{d.dossier_number}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-gray-900">{d.owner_last_name} {d.owner_first_name}</p>
                        {d.owner_phone && <p className="text-xs text-gray-400 hidden sm:block">{d.owner_phone}</p>}
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600 hidden md:table-cell">
                        {(d.project as any)?.name ?? '—'}
                      </td>
                      <td className="px-5 py-4 hidden md:table-cell">
                        {d.village ? (
                          <span className="flex items-center gap-1 text-sm text-gray-500">
                            <MapPin size={13} />{d.village}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="px-5 py-4">
                        {d.expertise_date ? (
                          <span className="flex items-center gap-1.5 text-sm text-gray-500">
                            <Calendar size={13} />
                            {formatDate(d.expertise_date)}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => router.push(`/dossiers/${d.id}`)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-[#0B5D3B] hover:bg-[#0B5D3B]/10 transition-colors"
                            title="Voir"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            onClick={() => router.push(`/dossiers/${d.id}`)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                            title="Modifier"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            onClick={() => setDeleteId(d.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Supprimer"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Confirmer la suppression"
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteId(null)} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Annuler</button>
            <button onClick={() => remove(deleteId!)} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700">Supprimer</button>
          </div>
        }
      >
        <p className="text-sm text-gray-600">Êtes-vous sûr de vouloir supprimer ce dossier ? Toutes les constructions associées seront également supprimées.</p>
      </Modal>
    </>
  );
}
