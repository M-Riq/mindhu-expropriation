'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

type SidebarState = 'expanded' | 'collapsed' | 'mobile-open' | 'mobile-closed';

interface SidebarContextValue {
  state: SidebarState;
  isExpanded: boolean;
  isMobileOpen: boolean;
  toggle: () => void;
  closeMobile: () => void;
  effectiveWidth: string;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SidebarState>(() => {
    if (typeof window === 'undefined') return 'expanded';
    return window.innerWidth < 768 ? 'mobile-closed' : window.innerWidth < 1024 ? 'collapsed' : 'expanded';
  });

  useEffect(() => {
    function handleResize() {
      const w = window.innerWidth;
      if (w < 768) {
        setState((prev) => (prev === 'mobile-open' ? 'mobile-open' : 'mobile-closed'));
      } else if (w < 1024) {
        setState('collapsed');
      } else {
        setState('expanded');
      }
    }
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggle = useCallback(() => {
    setState((prev) => {
      if (prev === 'expanded') return 'collapsed';
      if (prev === 'collapsed') return 'expanded';
      if (prev === 'mobile-closed') return 'mobile-open';
      if (prev === 'mobile-open') return 'mobile-closed';
      return prev;
    });
  }, []);

  const closeMobile = useCallback(() => {
    setState((prev) => (prev === 'mobile-open' ? 'mobile-closed' : prev));
  }, []);

  const isExpanded = state === 'expanded';
  const isMobileOpen = state === 'mobile-open';
  const effectiveWidth = state === 'expanded' ? 'ml-64' : state === 'collapsed' ? 'ml-16' : 'ml-0';

  return (
    <SidebarContext.Provider value={{ state, isExpanded, isMobileOpen, toggle, closeMobile, effectiveWidth }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const ctx = useContext(SidebarContext);
  if (!ctx) throw new Error('useSidebar must be used within SidebarProvider');
  return ctx;
}
