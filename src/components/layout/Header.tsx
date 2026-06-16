'use client';

import { ReactNode } from 'react';
import { Bell, Menu } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useSidebar } from '../../contexts/SidebarContext';

interface HeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export function Header({ title, subtitle, actions }: HeaderProps) {
  const { profile } = useAuth();
  const { toggle } = useSidebar();

  return (
    <header className="h-14 md:h-16 bg-white border-b border-gray-200 flex items-center px-4 md:px-6 gap-3 md:gap-4 sticky top-0 z-20">
      <button
        onClick={toggle}
        className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors flex-shrink-0"
        aria-label="Menu"
      >
        <Menu size={20} />
      </button>

      <div className="flex-1 min-w-0">
        <h1 className="text-base md:text-lg font-semibold text-gray-900 leading-tight truncate">{title}</h1>
        {subtitle && <p className="text-xs text-gray-500 truncate hidden sm:block">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        {actions}
        <button className="w-8 h-8 rounded-lg border border-gray-200 hidden sm:flex items-center justify-center text-gray-400 hover:text-gray-600 hover:border-gray-300 transition-colors">
          <Bell size={16} />
        </button>
        <div className="w-8 h-8 rounded-full bg-[#0B5D3B] flex items-center justify-center flex-shrink-0">
          <span className="text-white text-xs font-bold">
            {profile?.full_name?.charAt(0).toUpperCase() || 'U'}
          </span>
        </div>
      </div>
    </header>
  );
}
