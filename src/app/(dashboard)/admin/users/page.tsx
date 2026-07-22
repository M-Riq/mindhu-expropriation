'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Modal } from '@/components/ui/Modal';
import { roleBadge } from '@/components/ui/Badge';
import { supabase } from '@/lib/supabase/supabase';
import type { Profile, UserRole } from '@/types';
import { Plus, Search, Edit2, Trash2, Users, Mail, ChevronDown } from 'lucide-react';
import { ProtectedPage } from '@/auth/protectPage';
interface UserWithEmail extends Profile {
  email?: string;
  
}

interface FormData {
  full_name: string;
  email: string;
  password: string;
  role: UserRole;
  phone: string;
  status: "active" | "inactive";
}


const emptyForm: FormData = { full_name: '', email: '', password: '', role: 'field_agent', phone: '',status:"active" };
const ROLES: { value: UserRole; label: string }[] = [
  { value: 'field_agent', label: 'Agent de terrain' },
  { value: 'supervisor', label: 'Superviseur' },
  { value: 'administrator', label: 'Administrateur' },
];

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<UserWithEmail[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editUser, setEditUser] = useState<UserWithEmail | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  async function load() {
      setLoading(true);
      try {
        const response = await fetch("/api/users");

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message);
        }

        setUsers(result.users);

      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditUser(null);
    setForm(emptyForm);
    setError('');
    setModalOpen(true);
  }

  function openEdit(u: UserWithEmail) {
    setEditUser(u);
    setForm({ full_name: u.full_name, email: '', password: '',role: u.role, phone: u.phone ?? '', status: u.status});
    setError('');
    setModalOpen(true);
  }

  async function save() {
    setError('');
    setSaving(true);

    if (editUser) {
      const response = await fetch(`/api/users/${editUser.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: form.full_name,
          email: form.email,
          phone: form.phone,
          role: form.role,
          status: form.status,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.message);
        setSaving(false);
        return;
      }
      
    } else {
      const response = await fetch("/api/users/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fullName: form.full_name,
        email: form.email,
        password: form.password,
        role: form.role,
        phone: form.phone,
      }),
      });

       const result = await response.json();

        if (!response.ok) {
          setError(result.error ?? "Impossible de créer l'utilisateur");
          setSaving(false);
          return;
        }
    }

    setSaving(false);
    setModalOpen(false);
    await load();
  }

  async function remove(id: string) {
    const response = await fetch(`/api/users/${id}`, {
    method: "DELETE",
    });

    const result = await response.json();

    if (!response.ok) {
        setError(result.message);
        return;
    }
    setDeleteId(null);
    await load();
  }

   const filtered = users.filter((u) => {

    const keyword = search.toLowerCase();

    return (
      u.full_name.toLowerCase().includes(keyword) ||
      (u.email ?? "").toLowerCase().includes(keyword) ||
      (u.phone ?? "").toLowerCase().includes(keyword)
    );

  });

  const inputClass = 'w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/30 focus:border-[#0B5D3B]';

  return (
    <ProtectedPage permission="manageUsers">
      <>
      <Header
        title="Gestion des utilisateurs"
        subtitle="Administration des comptes de la plateforme"
        actions={
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-3 md:px-4 py-2 bg-[#0B5D3B] text-white text-sm font-medium rounded-lg hover:bg-[#0a5235] transition-colors shadow-sm"
          >
            <Plus size={15} />
            <span className="hidden sm:inline">Nouvel utilisateur</span>
            <span className="sm:hidden">Nouvel</span>
          </button>
        }
      />

      <div className="flex-1 p-4 md:p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-xs sm:max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un utilisateur..." className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/30 focus:border-[#0B5D3B]" />
          </div>
          <span className="text-sm text-gray-400">{filtered.length} utilisateur{filtered.length !== 1 ? 's' : ''}</span>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
          {loading ? (
            <div className="py-16 text-center text-sm text-gray-400">Chargement…</div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center">
              <Users size={40} className="text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500">Aucun utilisateur trouvé</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Utilisateur</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Rôle</th>
                  <th className="hidden md:table-cell text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Téléphone</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#0B5D3B] flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-sm font-bold">{u.full_name.charAt(0).toUpperCase()}</span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{u.full_name}</p>
                          <p className="text-xs text-gray-400">{u.id.slice(0, 8)}…</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">{roleBadge(u.role)}</td>
                    <td className="hidden md:table-cell px-5 py-4 text-sm text-gray-500">{u.phone ?? '—'}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openEdit(u)} className="p-1.5 rounded-lg text-gray-400 hover:text-[#0B5D3B] hover:bg-[#0B5D3B]/10 transition-colors">
                          <Edit2 size={15} />
                        </button>
                        <button onClick={() => setDeleteId(u.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-4">{u.status === "active" ? (
                        <span className="px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs">
                        Actif
                        </span>
                        ) : (
                        <span className="px-2 py-1 rounded-full bg-red-100 text-red-700 text-xs">

                        Inactif
                        </span>
                        )}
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
        title={editUser ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
        size="md"
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Annuler</button>
            <button onClick={save} disabled={saving || !form.full_name} className="px-4 py-2 text-sm bg-[#0B5D3B] text-white rounded-lg hover:bg-[#0a5235] disabled:opacity-60">
              {saving ? 'Enregistrement…' : editUser ? 'Enregistrer' : 'Créer'}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          {error && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom complet *</label>
            <input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className={inputClass} placeholder="Jean DUPONT" />
          </div>
          {!editUser && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">E-mail *</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass + ' pl-9'} placeholder="nom@minduh.cm" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Mot de passe provisoire</label>
                <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputClass} placeholder="••••••••" />
              </div>
            </>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Rôle *</label>
              <div className="relative">
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })} className={inputClass + ' appearance-none pr-8'}>
                  {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Téléphone</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} placeholder="+237 6XX XXX XXX" />
            </div>
          </div>
          <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5"> Statut</label>
              <select
              value={form.status}
              onChange={(e)=>
              setForm({
              ...form,
              status:e.target.value as "active" | "inactive"
              })
              }
              className={inputClass}
              >
              <option value="active">
              Actif
              </option>
              <option value="inactive">
              Inactif
              </option>
              </select>
          </div>
        </div>
      </Modal>

      <Modal
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        title="Supprimer l'utilisateur"
        size="sm"
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteId(null)} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Annuler</button>
            <button onClick={() => remove(deleteId!)} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700">Supprimer</button>
          </div>
        }
      >
        <p className="text-sm text-gray-600">Êtes-vous sûr de vouloir supprimer cet utilisateur ?</p>
      </Modal>
     </>
     </ProtectedPage>

  );
}
