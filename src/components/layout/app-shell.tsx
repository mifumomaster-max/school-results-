
"use client";

import React, { useEffect, useState } from 'react';
import { useTracker } from '@/lib/store';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { MainSidebar } from '@/components/layout/main-sidebar';
import { LogOut, Menu, ShieldCheck, User } from "lucide-react";
import { Button } from '@/components/ui/button';
import { usePathname, useRouter } from 'next/navigation';

const APP_LOGO = "https://placehold.co/400x400/826105/ffffff.png?text=HKDC";

function LoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background">
      <div className="relative p-1 bg-white rounded-full shadow-2xl border-4 border-primary/20 animate-bounce overflow-hidden">
        <img src={APP_LOGO} className="h-24 w-24 rounded-full object-contain" alt="HKDC Logo" />
      </div>
      <div className="mt-8 text-center space-y-2">
        <h2 className="text-xl font-black text-primary uppercase tracking-tighter">HKDC SYSTEM</h2>
        <p className="text-[10px] font-bold text-primary/40 uppercase tracking-widest">Inapakia mfumo...</p>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useTracker();
  const [mounted, setMounted] = useState(false);
  const [parentId, setParentId] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      setParentId(localStorage.getItem("parent_portal_id"));
    }
  }, [pathname]);

  const handleLogout = async () => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.clear();
        sessionStorage.clear();
      }
      await logout();
      window.location.href = "/";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (!mounted || loading) return <LoadingScreen />;

  const isAuthPage = pathname === '/login';
  const ownerEmail = 'lydiaejoshua88@gmail.com';
  // Ukaguzi thabiti wa email ya mmiliki
  const isOwner = user?.email?.toLowerCase().trim() === ownerEmail.toLowerCase().trim();

  if ((!user && !parentId) || isAuthPage) {
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <MainSidebar />
        <SidebarInset className="flex-1 flex flex-col min-w-0 bg-background">
          <header className="sticky top-0 z-50 w-full bg-gold-gradient shadow-md border-b-4 border-primary/20 py-4 no-print">
            <div className="container relative mx-auto px-4 flex items-center justify-between">
              <SidebarTrigger className="text-white hover:bg-white/20 h-10 w-10 border-2 border-white/30 rounded-xl">
                <Menu className="h-5 w-5" />
              </SidebarTrigger>
              
              <div className="text-center">
                <h1 className="text-lg font-black text-white uppercase tracking-tighter">HKDC SYSTEM</h1>
                <div className="flex items-center justify-center gap-1.5">
                  {isOwner ? (
                    <div className="flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full border-2 border-white/40 shadow-lg animate-in zoom-in-50 duration-500">
                      <ShieldCheck className="h-3.5 w-3.5 text-white" />
                      <p className="text-[9px] text-white font-black uppercase tracking-[0.2em]">OWNER PORTAL (MUMILIKI)</p>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded-full border border-white/20">
                      <User className="h-3 w-3 text-white/70" />
                      <p className="text-[8px] text-white font-black uppercase tracking-[0.2em]">
                        {parentId ? "PARENT PORTAL" : "TEACHER PORTAL (MWALIMU)"}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <Button 
                onClick={handleLogout} 
                variant="ghost" 
                className="text-white border-2 border-white/20 rounded-xl h-10 px-3 text-[9px] font-black uppercase bg-red-600/20 hover:bg-red-600 shadow-lg"
              >
                <LogOut className="h-4 w-4 md:mr-2" />
                <span className="hidden md:inline">Ondoka</span>
              </Button>
            </div>
          </header>
          
          <main className="flex-1 p-4 md:p-8 w-full max-w-7xl mx-auto">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
