
"use client";

import React, { useMemo, useEffect, useState } from "react";
import { 
  LayoutDashboard, 
  UserPlus, 
  CreditCard,
  PlusCircle, 
  FileSpreadsheet, 
  MessageSquare, 
  Building2, 
  GraduationCap,
  BellRing,
  PieChart,
  CheckCircle2,
  ShieldCheck,
  Settings2,
  Lock,
  Archive,
  BookOpen,
  ClipboardList
} from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useTracker } from "@/lib/store";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenuBadge,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";

const APP_LOGO = "https://placehold.co/400x400/826105/ffffff.png?text=HKDC";

export function MainSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, financeStudents, financePayments } = useTracker();
  const [isSuperUnlocked, setIsSuperUnlocked] = useState(false);

  const ownerEmail = "lydiaejoshua88@gmail.com";
  const isOwner = user?.email?.toLowerCase().trim() === ownerEmail.toLowerCase().trim();

  useEffect(() => {
    const checkAuth = () => {
      if (typeof window !== 'undefined') {
        const authStatus = localStorage.getItem("super_admin_authenticated");
        setIsSuperUnlocked(authStatus === "true");
      }
    };
    checkAuth();
    const interval = setInterval(checkAuth, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleLockAcademic = () => {
    localStorage.removeItem("super_admin_authenticated");
    setIsSuperUnlocked(false);
    router.push("/owner/special-registration");
  };

  const reminderCount = useMemo(() => {
    if (!financeStudents.length) return 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return financeStudents.filter(s => {
      const p = financePayments.filter(pay => pay.studentId === s.id);
      const latest = p.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
      if (latest) {
        const expiry = new Date(latest.date);
        expiry.setDate(expiry.getDate() + (latest.validityDays || 0));
        return today >= expiry;
      }
      return true;
    }).length;
  }, [financeStudents, financePayments]);

  const academicGroups = [
    {
      label: "MATOKEO & DASHBOARD",
      items: [
        { name: "Dashboard Kuu", href: "/", icon: LayoutDashboard },
        { name: "Kabati la Matokeo", href: "/kabati", icon: Archive },
        { name: "Uchambuzi (Analysis)", href: "/analysis", icon: PieChart },
      ]
    },
    {
      label: "WANAFUNZI",
      items: [
        { name: "Sajili Wanafunzi", href: "/students/register", icon: UserPlus },
        { name: "Orodha ya Majina", href: "/students", icon: GraduationCap },
      ]
    },
    {
      label: "KITAALUMA",
      items: [
        { name: "Weka Alama (Results)", href: "/subjects", icon: PlusCircle },
        { name: "Ripoti za Wanafunzi", href: "/reports", icon: FileSpreadsheet },
        { name: "Ujumbe kwa Mzazi", href: "/messages", icon: MessageSquare },
      ]
    },
    {
      label: "UTAWALA",
      items: [
        { name: "Academic Office", href: "/academic-office", icon: Building2 },
        { name: "Mipangilio", href: "/settings", icon: Settings2 },
      ]
    }
  ];

  const ownerGroups = [
    {
      label: "MAPATO & DASHBOARD",
      items: [
        { name: "Dashboard Fedha", href: "/", icon: LayoutDashboard },
        { name: "Wasifu wa Watoto", href: "/owner/records", icon: ClipboardList },
      ]
    },
    {
      label: "USAJILI NA MALIPO",
      items: [
        { name: "Sajili Mlipaji", href: "/owner/students", icon: UserPlus },
        { name: "Rekodi Malipo", href: "/owner/payments", icon: CreditCard },
        { name: "Hali ya Malipo", href: "/owner/payment-status", icon: CheckCircle2 },
      ]
    },
    {
      label: "USALAMA & KAGUZI",
      items: [
        { name: "Vikumbusho", href: "/owner/reminders", icon: BellRing, badge: reminderCount },
        { name: "Ufikiaji Walimu", href: "/owner/special-registration", icon: ShieldCheck },
      ]
    }
  ];

  const renderGroup = (group: { label: string, items: any[] }) => (
    <SidebarGroup key={group.label} className="py-2">
      <SidebarGroupLabel className="px-4 py-2 text-[9px] font-black uppercase tracking-[0.15em] text-primary/60">
        {group.label}
      </SidebarGroupLabel>
      <SidebarMenu className="px-3 space-y-0.5">
        {group.items.map((item) => {
          const isActive = pathname === item.href;
          return (
            <SidebarMenuItem key={item.name}>
              <SidebarMenuButton asChild isActive={isActive} tooltip={item.name}>
                <a href={item.href} onClick={(e) => { e.preventDefault(); router.push(item.href); }} className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200",
                  isActive ? "bg-primary text-white shadow-lg" : "text-sidebar-foreground hover:bg-primary/10"
                )}>
                  <item.icon className={cn("h-4 w-4", isActive ? "text-white" : "text-primary/50")} />
                  <span className="font-black uppercase text-[10px] tracking-tight">{item.name}</span>
                </a>
              </SidebarMenuButton>
              {item.badge !== undefined && item.badge > 0 && (
                <SidebarMenuBadge className="bg-red-600 text-white font-black rounded-full h-5 min-w-5 flex items-center justify-center text-[9px]">
                  {item.badge}
                </SidebarMenuBadge>
              )}
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );

  return (
    <Sidebar className="border-r-4 border-primary/20 bg-sidebar">
      <SidebarHeader className="p-8 bg-sidebar flex flex-col items-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white border-4 border-primary shadow-2xl overflow-hidden">
          <img src={APP_LOGO} className="h-full w-full object-contain p-2" alt="HKDC Logo" />
        </div>
        <div className="text-center mt-4 space-y-0.5">
          <span className="text-lg font-black tracking-tighter text-primary uppercase block">HKDC</span>
          <p className="text-[8px] font-black text-primary/40 uppercase tracking-widest">School Management</p>
        </div>
      </SidebarHeader>
      
      <SidebarContent className="bg-sidebar pb-10 overflow-y-auto">
        {isOwner ? (
          <div className="animate-in fade-in duration-500">
            {isSuperUnlocked ? (
               academicGroups.map(renderGroup)
            ) : (
               ownerGroups.map(renderGroup)
            )}
            {isSuperUnlocked && (
              <div className="mt-6 pt-6 border-t-2 border-primary/10 px-6">
                <Button onClick={handleLockAcademic} variant="ghost" className="w-full justify-start gap-3 text-red-600 font-black text-[10px] uppercase border-2 border-red-100 rounded-xl">
                  <Lock className="h-4 w-4" /> Exit Teacher Mode
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="animate-in fade-in duration-500">
            {academicGroups.map(renderGroup)}
          </div>
        )}
      </SidebarContent>
    </Sidebar>
  );
}
