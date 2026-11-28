
"use client";

import { useState, useEffect } from "react";
import { useTracker } from "@/lib/store";
import Dashboard from "./(dashboard)/page";
import { LandingView } from "@/components/landing-view";
import { ParentDashboard } from "@/components/parent-dashboard";

export default function Home() {
  const { user, loading } = useTracker();
  const [parentStudentId, setParentStudentId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedId = typeof window !== 'undefined' ? localStorage.getItem("parent_portal_id") : null;
    if (savedId) setParentStudentId(savedId);
  }, []);

  if (!mounted) {
    return <div className="min-h-screen bg-background" />;
  }

  const handleParentLogin = (id: string) => {
    setParentStudentId(id);
    if (typeof window !== 'undefined') {
      localStorage.setItem("parent_portal_id", id);
    }
  };

  const handleParentLogout = () => {
    setParentStudentId(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem("parent_portal_id");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <div className="animate-pulse space-y-4 text-center">
          <div className="w-20 h-20 bg-primary/20 rounded-full mx-auto" />
          <p className="text-[10px] font-black uppercase text-primary tracking-widest">Inapakia mfumo...</p>
        </div>
      </div>
    );
  }

  if (user) {
    return <Dashboard />;
  }

  if (parentStudentId) {
    return <ParentDashboard studentId={parentStudentId} onLogout={handleParentLogout} />;
  }

  return <LandingView onParentLogin={handleParentLogin} />;
}
