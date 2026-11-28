
import React from 'react';
import './globals.css';
import { StoreProvider } from '@/lib/store';
import { Toaster } from '@/components/ui/toaster';
import { AppShell } from '@/components/layout/app-shell';
import { PWAInstaller } from '@/components/pwa-installer';
import { Metadata, Viewport } from 'next';

const APP_LOGO = "https://placehold.co/400x400/826105/ffffff.png?text=HKDC";

export const metadata: Metadata = {
  title: 'HKDC System',
  description: 'THE HITLERS KIDSZONE DAYCARE CENTER Management System',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: APP_LOGO,
    apple: APP_LOGO,
  }
};

export const viewport: Viewport = {
  themeColor: '#826105',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="sw">
      <body className="font-body antialiased selection:bg-primary/30">
        <StoreProvider>
          <AppShell>
            {children}
          </AppShell>
          <Toaster />
          <PWAInstaller />
        </StoreProvider>
      </body>
    </html>
  );
}
