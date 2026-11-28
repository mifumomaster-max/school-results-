
"use client";

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Smartphone, X, Download, Share } from 'lucide-react';
import { cn } from '@/lib/utils';

export function PWAInstaller() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // Check if already in standalone mode (installed)
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches 
      || (window.navigator as any).standalone 
      || document.referrer.includes('android-app://');

    if (isStandalone) return;

    // Detect iOS
    const isIosDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    setIsIOS(isIosDevice);

    // Capture Android/Chrome install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsVisible(true);
    });

    // For iOS, we show it after a small delay if not standalone
    if (isIosDevice) {
      const timer = setTimeout(() => setIsVisible(true), 3000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    try {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsVisible(false);
      }
      setDeferredPrompt(null);
    } catch (error) {
      console.error("PWA install prompt failed:", error);
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-24 left-4 right-4 z-[100] animate-in slide-in-from-bottom-10 duration-500 md:hidden">
      <Card className="border-4 border-primary bg-card shadow-2xl rounded-2xl overflow-hidden">
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <div className="bg-primary/20 p-3 rounded-xl">
              <Smartphone className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-primary uppercase text-[11px] tracking-tight">Install HKDC App</h3>
                <button onClick={() => setIsVisible(false)} className="text-primary/40 hover:text-primary">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-[10px] font-bold text-primary/70 uppercase leading-relaxed">
                Add this system to your home screen for faster access and a better mobile experience.
              </p>
              
              {isIOS ? (
                <div className="mt-3 flex items-center gap-2 bg-primary/10 p-2 rounded-lg border border-primary/20">
                  <Share className="h-3 w-3 text-primary" />
                  <p className="text-[9px] font-black text-primary uppercase">
                    Tap <span className="underline">Share</span> then <span className="underline">"Add to Home Screen"</span>
                  </p>
                </div>
              ) : (
                <Button 
                  onClick={handleInstall}
                  className="mt-3 w-full h-10 bg-primary text-white font-black uppercase text-[10px] tracking-widest rounded-xl shadow-lg flex items-center justify-center gap-2"
                >
                  <Download className="h-4 w-4" /> Install Now
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
