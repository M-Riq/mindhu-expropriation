'use client';

import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { useSidebar } from '../../contexts/SidebarContext';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { effectiveWidth } = useSidebar();

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      <main className={`flex-1 ${effectiveWidth} min-h-screen flex flex-col transition-all duration-300`}>
        {children}
      </main>
    </div>
  );
}
