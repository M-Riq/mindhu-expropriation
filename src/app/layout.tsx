import type { Metadata } from 'next';
import { AuthProvider } from '@/contexts/AuthContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'MINDUH — Plateforme de Gestion des Expropriations',
  description: 'Plateforme officielle de gestion des dossiers d\'expropriation pour le Ministère de l\'Habitat et du Développement Urbain',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="antialiased">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
