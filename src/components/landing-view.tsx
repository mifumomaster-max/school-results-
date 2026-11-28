
"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  LogIn, 
  Search, 
  Key, 
  FileText, 
  CreditCard,
  History,
  Zap,
  Star,
  UserCheck,
  ShieldCheck
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useTracker } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from "@/components/ui/dialog";

const APP_LOGO = "https://placehold.co/400x400/826105/ffffff.png?text=HKDC";

export function LandingView({ onParentLogin }: { onParentLogin: (studentId: string) => void }) {
  const { students } = useTracker();
  const { toast } = useToast();
  const [showParentModal, setShowParentModal] = useState(false);
  const [serialNo, setSerialNo] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const handleParentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearching(true);
    
    const student = students.find(s => s.password?.trim().toUpperCase() === serialNo.trim().toUpperCase());
    
    setTimeout(() => {
      if (student) {
        toast({ title: "Karibu", description: `Portal ya ${student.name}` });
        onParentLogin(student.id);
        setShowParentModal(false);
      } else {
        toast({ variant: "destructive", title: "Kosa", description: "Serial No si sahihi." });
      }
      setIsSearching(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col selection:bg-primary/30">
      <header className="py-12 text-center bg-primary/5">
        <div className="container mx-auto px-4 space-y-4">
          <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-1.5 rounded-full border border-primary/20 mb-4">
            <Star className="h-4 w-4 text-primary fill-primary" />
            <span className="text-[10px] font-black uppercase text-primary tracking-widest">Official School System</span>
          </div>
          <h1 className="text-4xl md:text-7xl font-black text-primary font-headline uppercase tracking-tighter leading-[0.9]">
            THE HITLERS KIDSZONE <br className="hidden md:block" /> DAYCARE CENTER
          </h1>
          <p className="text-primary/60 font-bold uppercase text-[9px] md:text-sm tracking-[0.4em] mt-4">
            Academic & Fee Management (HKDC)
          </p>
        </div>
      </header>

      <section className="flex justify-center -mt-12 md:-mt-20 mb-16 relative z-10">
        <div className="p-2 bg-white rounded-full shadow-2xl border-[12px] border-white overflow-hidden w-48 h-48 md:w-80 md:h-80">
          <img src={APP_LOGO} className="h-full w-full object-cover rounded-full" alt="HKDC Logo" />
        </div>
      </section>

      <section className="container mx-auto px-6 max-w-4xl mb-24 grid grid-cols-1 md:grid-cols-2 gap-6">
        <Button 
          onClick={() => setShowParentModal(true)}
          className="h-24 md:h-32 bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest rounded-[2rem] shadow-xl flex flex-col items-center justify-center gap-2 border-b-[6px] border-black/20"
        >
          <UserCheck className="h-8 w-8" /> 
          <span>Portal ya Mzazi</span>
        </Button>

        <Link href="/login" className="block w-full">
          <Button 
            className="w-full h-24 md:h-32 bg-blue-700 hover:bg-blue-800 text-white font-black uppercase tracking-widest rounded-[2rem] shadow-xl flex flex-col items-center justify-center gap-2 border-b-[6px] border-black/20"
          >
            <LogIn className="h-8 w-8" /> 
            <span>Ingia kama Mwalimu</span>
          </Button>
        </Link>
      </section>

      <Dialog open={showParentModal} onOpenChange={setShowParentModal}>
        <DialogContent className="bg-card border-8 border-primary rounded-[3rem] p-8 max-w-md">
          <DialogHeader className="text-center">
            <DialogTitle className="text-primary font-black uppercase text-2xl tracking-tighter">PORTAL YA MZAZI</DialogTitle>
            <DialogDescription className="text-primary/60 font-bold uppercase text-[9px] tracking-widest mt-2">
              Ingiza Serial No ya mwanafunzi.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleParentLogin} className="space-y-6 py-6">
            <Input 
              value={serialNo}
              onChange={(e) => setSerialNo(e.target.value.toUpperCase())}
              placeholder="SN-XXXX"
              className="h-20 text-center text-3xl font-black bg-primary/5 border-4 border-primary/20 rounded-2xl tracking-[0.2em] text-primary"
              required
            />
            <Button type="submit" disabled={isSearching} className="w-full h-20 bg-primary text-white font-black uppercase tracking-widest rounded-2xl shadow-xl border-b-[6px] border-black/20">
              {isSearching ? <ShieldCheck className="h-8 w-8 animate-spin" /> : <Search className="h-8 w-8" />}
              FUNGUA TAARIFA
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
