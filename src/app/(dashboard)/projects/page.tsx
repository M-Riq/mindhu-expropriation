'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Modal } from '@/components/ui/Modal';
import { supabase } from '@/lib/supabase/supabase';
import type { Project } from '@/types';
import {
  Plus,
  Search,
  FolderOpen,
  Edit2,
  Trash2,
  Eye,
  Calendar,
  Hash,
} from 'lucide-react';

interface ProjectFormData {
  name: string;
  reference: string;
  pk: string;
  description: string;
}

const empty: ProjectFormData = { name: '', reference: '', pk: '', description: '' };

export default function ProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [form, setForm] = useState<ProjectFormData>(empty);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  async function load() {
    const { data } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });
    setProjects(data ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditProject(null);
    setForm(empty);
    setModalOpen(true);
  }

  function openEdit(p: Project) {
    setEditProject(p);
    setForm({ name: p.name, reference: p.reference, pk: p.pk ?? '', description: p.description ?? '' });
    setModalOpen(true);
  }

  async function save() {
    if (!form.name || !form.reference) return;
    setSaving(true);
    if (editProject) {
      await supabase.from('projects').update({ name: form.name, reference: form.reference, pk: form.pk || null, description: form.description || null }).eq('id', editProject.id);
    } else {
      await supabase.from('projects').insert({ name: form.name, reference: form.reference, pk: form.pk || null, description: form.description || null });
    }
    setSaving(false);
    setModalOpen(false);
    load();
  }

  async function remove(id: string) {
    await supabase.from('projects').delete().eq('id', id);
    setDeleteId(null);
    load();
  }

  const filtered = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.reference.toLowerCase().includes(search.toLowerCase())
  );

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  return (
    <>
      <Header
        title="Projets"
        subtitle="Gestion des projets d'expropriation"
        actions={
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-3 md:px-4 py-2 bg-[#0B5D3B] text-white text-sm font-medium rounded-lg hover:bg-[#0a5235] transition-colors shadow-sm"
          >
            <Plus size={15} />
            <span className="hidden sm:inline">Nouveau projet</span>
            <span className="sm:hidden">Nouveau</span>
          </button>
        }
      />

      <div className="flex-1 p-4 md:p-6 space-y-3 md:space-y-4">
        {/* Search */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-xs sm:max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un projet..."
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/30 focus:border-[#0B5D3B]"
            />
          </div>
          <span className="text-sm text-gray-400">{filtered.length} projet{filtered.length !== 1 ? 's' : ''}</span>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
          {loading ? (
            <div className="py-16 text-center text-sm text-gray-400">Chargement…</div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center">
              <FolderOpen size={40} className="text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500">Aucun projet trouvé</p>
              <button onClick={openCreate} className="mt-3 text-sm text-[#0B5D3B] hover:underline">
                Créer le premier projet
              </button>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Nom du projet</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Référence</th>
                  <th className="hidden md:table-cell text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">PK</th>
                  <th className="hidden md:table-cell text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date de création</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#0B5D3B]/10 flex items-center justify-center flex-shrink-0">
                          <FolderOpen size={14} className="text-[#0B5D3B]" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{p.name}</p>
                          {p.description && <p className="text-xs text-gray-400 truncate max-w-xs min-w-0">{p.description}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1 text-xs font-mono bg-gray-100 text-gray-700 px-2 py-1 rounded">
                        <Hash size={10} />{p.reference}
                      </span>
                    </td>
                    <td className="hidden md:table-cell px-5 py-4 text-sm text-gray-600">{p.pk || '—'}</td>
                    <td className="hidden md:table-cell px-5 py-4">
                      <span className="flex items-center gap-1.5 text-sm text-gray-500">
                        <Calendar size={13} />
                        {formatDate(p.created_at)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => router.push(`/dossiers?project=${p.id}`)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title="Voir les dossiers"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => openEdit(p)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-[#0B5D3B] hover:bg-[#0B5D3B]/10 transition-colors"
                          title="Modifier"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          onClick={() => setDeleteId(p.id)}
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
          )}
          </div>
        </div>
      </div>

      {/* Create/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editProject ? 'Modifier le projet' : 'Nouveau projet'}
        size="md"
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              Annuler
            </button>
            <button
              onClick={save}
              disabled={saving || !form.name || !form.reference}
              className="px-4 py-2 text-sm bg-[#0B5D3B] text-white rounded-lg hover:bg-[#0a5235] transition-colors disabled:opacity-60"
            >
              {saving ? 'Enregistrement…' : editProject ? 'Enregistrer' : 'Créer'}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom du projet *</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/30 focus:border-[#0B5D3B]" placeholder="Ex: Route nationale N1 — Tronçon Yaoundé-Bafoussam" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Référence *</label>
              <input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/30 focus:border-[#0B5D3B]" placeholder="Ex: PROJ-2024-001" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">PK</label>
              <input value={form.pk} onChange={(e) => setForm({ ...form, pk: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/30 focus:border-[#0B5D3B]" placeholder="Ex: PK 12+500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/30 focus:border-[#0B5D3B] resize-none" placeholder="Description du projet…" />
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Confirmer la suppression"
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteId(null)} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">Annuler</button>
            <button onClick={() => remove(deleteId!)} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">Supprimer</button>
          </div>
        }
      >
        <p className="text-sm text-gray-600">Êtes-vous sûr de vouloir supprimer ce projet ? Cette action est irréversible et supprimera également tous les dossiers associés.</p>
      </Modal>
    </>
  );
}
