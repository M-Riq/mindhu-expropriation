'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { useSidebar } from '../../contexts/SidebarContext';
import type { Permission } from "@/auth/permissions";
import type { Profile } from '@/types';
import {
  LayoutDashboard,
  FolderOpen,
  FileText,
  Users,
  DollarSign,
  TrendingDown,
  ChevronRight,
  Building2,
  LogOut,
  Settings,
  X,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{
    size?: number | string;
    className?: string;
  }>;

  permission?: Permission;
}

const navGroups: { title: string; items: NavItem[] }[] = [
  {
    title: 'Principal',
    items: [
      { label: 'Tableau de bord', path: '/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Opérations',
    items: [
      { label: 'Projets', path: '/projects', icon: FolderOpen },
      { label: 'Dossiers', path: '/dossiers', icon: FileText },
    ],
  },
  {
    title: 'Administration',
    items: [
      {
        label: 'Utilisateurs',
        path: '/admin/users',
        icon: Users,
        permission:"manageUsers"
      },
      {
        label: 'Références de prix',
        path: '/admin/prices',
        icon: DollarSign,
        permission:"manageReferences"
      },
      {
        label: 'Coefficients de vétusté',
        path: '/admin/depreciation',
        icon: TrendingDown,
        permission:"manageReferences"
      },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, signOut } = useAuth();
  const { state, isExpanded, isMobileOpen, toggle, closeMobile } = useSidebar();

  const isActive = (itemPath: string) => {
    if (itemPath === '/dashboard') return pathname === '/dashboard';
    return pathname.startsWith(itemPath);
  };

  const isDesktop = state === 'expanded' || state === 'collapsed';
  const showLabels = isExpanded;
  const showGroupTitles = isExpanded;

  function handleNav(path: string) {
    router.push(path);
    if (isMobileOpen) closeMobile();
  }

  // Mobile: overlay drawer
  if (!isDesktop) {
    return (
      <>
        {isMobileOpen && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden" onClick={closeMobile} />
        )}
        <aside
          className={`fixed left-0 top-0 z-50 h-full w-64 bg-[#0B5D3B] flex flex-col shadow-xl transition-transform duration-300 md:hidden ${
            isMobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {/* Mobile header */}
          <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-white/15 rounded-lg flex items-center justify-center flex-shrink-0">
                <Building2 size={20} className="text-white" />
              </div>
              <div>
                <div className="text-white font-bold text-sm leading-tight">MINHDU</div>
                <div className="text-white/60 text-xs leading-tight">Expropriation</div>
              </div>
            </div>
            <button onClick={closeMobile} className="w-8 h-8 rounded-lg flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors">
              <X size={18} />
            </button>
          </div>

          <SidebarNav showLabels showGroupTitles isActive={isActive} onNav={handleNav} profile={profile} />

          <SidebarFooter profile={profile} signOut={signOut} onNav={handleNav} showLabels />
        </aside>
      </>
    );
  }

  // Desktop/tablet: fixed sidebar (expanded or collapsed)
  return (
    <aside
      className={`hidden md:flex flex-col h-screen fixed left-0 top-0 z-30 bg-[#0B5D3B] shadow-xl transition-all duration-300 ${
        isExpanded ? 'w-64' : 'w-16'
      }`}
    >
      {/* Logo */}
      <div className={`${isExpanded ? 'px-5' : 'px-3'} py-5 border-b border-white/10 flex items-center ${isExpanded ? 'justify-between' : 'justify-center'}`}>
        <div className={`flex items-center ${isExpanded ? 'gap-3' : 'gap-0'}`}>
          <div className="w-9 h-9 bg-white/15 rounded-lg flex items-center justify-center flex-shrink-0">
            <Building2 size={20} className="text-white" />
          </div>
          {isExpanded && (
            <div>
              <div className="text-white font-bold text-sm leading-tight">MINHDU</div>
              <div className="text-white/60 text-xs leading-tight">Expropriation</div>
            </div>
          )}
        </div>
        <button
          onClick={toggle}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 transition-colors flex-shrink-0"
          title={isExpanded ? 'Réduire' : 'Développer'}
        >
          {isExpanded ? <ChevronsLeft size={16} /> : <ChevronsRight size={16} />}
        </button>
      </div>

      <SidebarNav profile={profile} showLabels={showLabels} showGroupTitles={showGroupTitles} isActive={isActive} onNav={handleNav}  />

      <SidebarFooter  profile={profile} signOut={signOut} onNav={handleNav} showLabels={showLabels} />
    </aside>
  );
}

function SidebarNav({
  showLabels,
  showGroupTitles,
  isActive,
  onNav,
  profile,
}: {
  showLabels: boolean;
  showGroupTitles: boolean;
  isActive: (p: string) => boolean;
  onNav: (p: string) => void;
  profile: Profile | null;
}) {
  const { can } = useAuth();
  return (
    <nav className={`flex-1 overflow-y-auto ${showLabels ? 'px-3' : 'px-2'} py-4 space-y-6`}>
      {navGroups.map((group) => {
        
        const visibleItems = group.items.filter((item) => {
          if (!item.permission) {return true;}
          return can(item.permission);
        });
        if (visibleItems.length === 0) return null;

        return (
          <div key={group.title}>
            {showGroupTitles && (
              <p className="text-white/40 text-xs font-semibold uppercase tracking-widest px-3 mb-2">
                {group.title}
              </p>
            )}
            <ul className="space-y-0.5">
              {visibleItems.map((item) => {
                const active = isActive(item.path);
                return (
                  <li key={item.path}>
                    <button
                      onClick={() => onNav(item.path)}
                      className={`w-full flex items-center ${showLabels ? 'gap-3 px-3' : 'gap-0 px-0 justify-center'} py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group ${
                        showLabels ? '' : 'flex-col gap-0.5 py-2'
                      } ${
                        active
                          ? 'bg-white text-[#0B5D3B] shadow-sm'
                          : 'text-white/75 hover:bg-white/10 hover:text-white'
                      }`}
                      title={!showLabels ? item.label : undefined}
                    >
                      <item.icon
                        size={showLabels ? 16 : 18}
                        className={active ? 'text-[#0B5D3B]' : 'text-white/60 group-hover:text-white flex-shrink-0'}
                      />
                      {showLabels && (
                        <>
                          <span className="flex-1 text-left">{item.label}</span>
                          {active && <ChevronRight size={14} className="text-[#0B5D3B]/50" />}
                        </>
                      )}
                      {!showLabels && (
                        <span className={`text-[9px] font-medium ${active ? 'text-[#0B5D3B]' : 'text-white/50'}`}>
                          {item.label.split(' ').slice(-1)[0]}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

function SidebarFooter({
  profile,
  signOut,
  onNav,
  showLabels,
}: {
  profile: Profile | null;
  signOut: () => void;
  onNav: (p: string) => void;
  showLabels: boolean;
}) {
  const { can } = useAuth();
  return (
    <div className="border-t border-white/10 p-3 space-y-1">
      {can("manageUsers") && (
        <button
          onClick={() => onNav('/admin/users')}
          className={`w-full flex items-center ${showLabels ? 'gap-3 px-3' : 'justify-center'} py-2 rounded-lg text-sm text-white/60 hover:text-white hover:bg-white/10 transition-colors`}
          title={!showLabels ? 'Paramètres' : undefined}
        >
          <Settings size={15} className="flex-shrink-0" />
          {showLabels && <span>Paramètres</span>}
        </button>
      )}
      <div className={`flex items-center ${showLabels ? 'gap-3 px-3' : 'justify-center'} py-2`}>
        <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
          <span className="text-white text-xs font-bold">
            {profile?.full_name?.charAt(0).toUpperCase() || 'U'}
          </span>
        </div>
        {showLabels && (
          <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-medium truncate">{profile?.full_name || 'Utilisateur'}</p>
            <p className="text-white/50 text-xs truncate capitalize">{profile?.role?.replace('_', ' ') || ''}</p>
          </div>
        )}
        <button
          onClick={signOut}
          className="text-white/40 hover:text-white transition-colors flex-shrink-0"
          title="Déconnexion"
        >
          <LogOut size={15} />
        </button>
      </div>
    </div>
  );
}
