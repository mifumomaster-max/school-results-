
"use client";

import { useState } from "react";
import { useTracker, SystemSettings } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Users, 
  PlusCircle, 
  FileSpreadsheet, 
  ArrowRight,
  TrendingUp,
  LayoutDashboard,
  MessageSquare,
  GraduationCap,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  LogOut,
  Key,
  Settings2,
  Calendar,
  PenTool,
  BellRing,
  Save,
  Unlock,
  ChevronRight,
  Loader2,
  AlertCircle,
  Pen
} from "lucide-react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export default function AcademicOfficePage() {
  const { students, subjects, grades, classes, systemSettings, updateSystemSettings } = useTracker();
  const { toast } = useToast();
  
  // Security State
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Management State
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<Partial<SystemSettings>>({
    closingDate: systemSettings.closingDate || "",
    openingDate: systemSettings.openingDate || "",
    showSignatures: systemSettings.showSignatures ?? true,
    canEditResults: systemSettings.canEditResults ?? true,
    announcement: systemSettings.announcement || "",
    academicPassword: systemSettings.academicPassword || "1340",
    teacherSignature: systemSettings.teacherSignature || "",
    headSignature: systemSettings.headSignature || ""
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Safety check for password
    const officePIN = systemSettings.academicPassword || "1340";
    
    if (passwordInput === officePIN) {
      setIsAuthorized(true);
      setLoginError("");
      toast({
        title: "Ufikiaji Umekubaliwa",
        description: "Karibu Idara ya Taaluma (HKDC).",
      });
    } else {
      setLoginError("PIN uliyoingiza siyo sahihi. Tafadhali jaribu tena.");
      toast({
        variant: "destructive",
        title: "Kosa la Usalama",
        description: "PIN siyo sahihi. Jaribu tena.",
      });
    }
  };

  const handleSaveSettings = async () => {
    setIsSaving(true);
    try {
      await updateSystemSettings(formData);
      toast({ title: "Mafanikio", description: "Mipangilio ya mfumo imesasishwa." });
    } catch (e) {
      console.error("Failed to save system settings:", e);
      toast({ variant: "destructive", title: "Kosa", description: "Imeshindwa kukamilisha mabadiliko." });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    setIsAuthorized(false);
    setPasswordInput("");
    setLoginError("");
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 animate-in fade-in duration-500">
        <Card className="w-full max-w-[340px] md:max-w-md border-4 border-primary/40 bg-card shadow-2xl rounded-[2.5rem] overflow-hidden">
          <div className="bg-primary p-8 md:p-10 text-center space-y-4">
            <div className="bg-white/20 w-16 h-16 md:w-20 md:h-20 rounded-3xl flex items-center justify-center mx-auto backdrop-blur-md border-2 border-white/30">
              <Lock className="h-8 w-8 md:h-10 md:w-10 text-white" />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tighter font-headline">IDARA YA TAALUMA</h2>
              <p className="text-white/80 text-[9px] font-bold uppercase tracking-widest leading-relaxed">
                Ingiza PIN kufungua vipengele
              </p>
            </div>
          </div>
          <CardContent className="p-8 md:p-10 bg-white">
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <div className="relative">
                  <Key className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary/30" />
                  <Input 
                    type={showPass ? "text" : "password"}
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (loginError) setLoginError("");
                    }}
                    placeholder="PIN..."
                    className={cn(
                      "h-14 md:h-16 pl-12 text-center text-xl md:text-2xl font-black bg-primary/5 border-primary/30 rounded-2xl tracking-[0.5em] focus:ring-primary",
                      loginError && "border-red-500 bg-red-50"
                    )}
                    autoFocus
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-primary/50 hover:text-primary transition-colors"
                  >
                    {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {loginError && (
                  <div className="flex items-center gap-2 text-red-600 bg-red-50 p-2 rounded-lg animate-in slide-in-from-top-1 duration-300">
                    <AlertCircle className="h-4 w-4" />
                    <p className="text-[10px] font-bold uppercase">{loginError}</p>
                  </div>
                )}
              </div>
              <Button type="submit" className="w-full h-14 md:h-16 text-md font-black uppercase tracking-widest rounded-2xl bg-primary hover:bg-primary/90 text-white shadow-lg active:scale-95 transition-all">
                Fungua Idara
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const menu = [
    { title: "Usajili wa Wanafunzi", desc: "Sajili majina mapya ya wanafunzi kwa mkupuo", href: "/students/register", icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Weka Matokeo", desc: "Ingiza alama za mitihani na majaribio ya kila somo", href: "/subjects", icon: PlusCircle, color: "text-green-600", bg: "bg-green-50" },
    { title: "Ripoti za Kitaaluma", desc: "Tazama, kagua na pakua ripoti za NECTA", href: "/reports", icon: FileSpreadsheet, color: "text-purple-600", bg: "bg-purple-50" },
    { title: "Ujumbe kwa Mzazi", desc: "Tuma SMS kwa wazazi kuhusu maendeleo", href: "/messages", icon: MessageSquare, color: "text-pink-600", bg: "bg-pink-50" },
    { title: "Uchambuzi wa Masomo", desc: "Maendeleo ya kila somo kwa kina na muhtasari", href: "/analysis", icon: TrendingUp, color: "text-orange-600", bg: "bg-orange-50" },
    { title: "Orodha ya Majina", desc: "Kagua orodha kamili ya wanafunzi na namba", href: "/students", icon: GraduationCap, color: "text-indigo-600", bg: "bg-indigo-50" },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-5xl mx-auto pb-20 px-2">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="space-y-1 text-center md:text-left">
          <h1 className="text-xl font-black text-primary font-headline uppercase tracking-tighter flex items-center gap-2 justify-center md:justify-start">
            <ShieldCheck className="h-6 w-6" /> IDARA YA TAALUMA (HKDC)
          </h1>
          <p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest">Kituo cha Usimamizi Mkuu wa Kitaaluma</p>
        </div>
        <Button variant="ghost" onClick={handleLogout} className="text-red-600 font-black uppercase text-[10px] tracking-widest border-2 border-red-100 hover:bg-red-50 rounded-xl">
          <LogOut className="h-4 w-4 mr-2" /> Funga Ufikiaji
        </Button>
      </div>

      <Tabs defaultValue="system" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-primary/10 h-16 p-1 rounded-2xl mb-8 border-2 border-primary/20 shadow-md">
          <TabsTrigger value="system" className="font-black uppercase text-[11px] tracking-widest data-[state=active]:bg-primary data-[state=active]:text-white transition-all rounded-xl">
            <Settings2 className="h-4 w-4 mr-1" /> Usimamizi wa Mfumo
          </TabsTrigger>
          <TabsTrigger value="menu" className="font-black uppercase text-[11px] tracking-widest data-[state=active]:bg-primary data-[state=active]:text-white transition-all rounded-xl">
            <LayoutDashboard className="h-4 w-4 mr-1" /> Menyu ya Kazi
          </TabsTrigger>
        </TabsList>

        <TabsContent value="system">
          <Card className="border-4 border-primary/20 bg-white rounded-[2.5rem] shadow-xl overflow-hidden">
            <div className="bg-[#bae6fd] p-6 border-b-2 border-primary/20 flex items-center gap-3">
              <div className="p-3 bg-white rounded-2xl text-primary shadow-sm"><Settings2 className="h-6 w-6" /></div>
              <div>
                <h2 className="text-lg font-black text-[#0369a1] uppercase tracking-tighter">Mipangilio ya Kitaaluma</h2>
                <p className="text-[9px] font-bold text-[#0369a1]/60 uppercase tracking-widest">Dhibiti tarehe, saini, na usalama wa matokeo</p>
              </div>
            </div>
            <CardContent className="p-8 space-y-8 bg-white">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Dates Section */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-2 border-b border-primary/10 pb-2">
                    <Calendar className="h-4 w-4" /> Tarehe za Muhula (Kwenye Ripoti)
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-primary/60 ml-1">Tarehe ya Kufunga</label>
                      <Input 
                        value={formData.closingDate}
                        onChange={(e) => setFormData({...formData, closingDate: e.target.value})}
                        placeholder="mf. 15 / 06 / 2024"
                        className="h-12 bg-primary/5 border-primary/20 rounded-xl font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-primary/60 ml-1">Tarehe ya Kufungua</label>
                      <Input 
                        value={formData.openingDate}
                        onChange={(e) => setFormData({...formData, openingDate: e.target.value})}
                        placeholder="mf. 10 / 07 / 2024"
                        className="h-12 bg-primary/5 border-primary/20 rounded-xl font-bold"
                      />
                    </div>
                  </div>
                </div>

                {/* Toggles Section */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-2 border-b border-primary/10 pb-2">
                    <PenTool className="h-4 w-4" /> Udhibiti wa Ripoti & Matokeo
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-primary/5 rounded-xl border border-primary/10">
                      <div>
                        <p className="text-[11px] font-black uppercase text-primary">Saini za Ripoti</p>
                        <p className="text-[9px] font-bold text-primary/60 uppercase">Onyesha/Ficha sehemu ya saini mwisho wa ripoti</p>
                      </div>
                      <Switch 
                        checked={formData.showSignatures}
                        onCheckedChange={(v) => setFormData({...formData, showSignatures: v})}
                      />
                    </div>
                    <div className="flex items-center justify-between p-3 bg-primary/5 rounded-xl border border-primary/10">
                      <div>
                        <p className="text-[11px] font-black uppercase text-primary">Kalamu ya Kuhariri</p>
                        <p className="text-[9px] font-bold text-primary/60 uppercase">Ruhusu/Zuia walimu kuhariri matokeo yaliyohifadhiwa</p>
                      </div>
                      <Switch 
                        checked={formData.canEditResults}
                        onCheckedChange={(v) => setFormData({...formData, canEditResults: v})}
                      />
                    </div>
                  </div>
                </div>

                {/* Digital Signatures Section */}
                <div className="space-y-4 md:col-span-2">
                  <h3 className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-2 border-b border-primary/10 pb-2">
                    <Pen className="h-4 w-4" /> Majina ya Saini (Yatokea kama mwandiko wa mkono)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-primary/60 ml-1">Jina la Mwalimu wa Darasa (Teacher Sign)</label>
                      <Input 
                        value={formData.teacherSignature}
                        onChange={(e) => setFormData({...formData, teacherSignature: e.target.value})}
                        placeholder="mf. Mwl. Sophia Ally"
                        className="h-12 bg-primary/5 border-primary/20 rounded-xl font-bold italic"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-primary/60 ml-1">Jina la Mkuu wa Shule (Head Sign)</label>
                      <Input 
                        value={formData.headSignature}
                        onChange={(e) => setFormData({...formData, headSignature: e.target.value})}
                        placeholder="mf. Mme. Lydia Joshua"
                        className="h-12 bg-primary/5 border-primary/20 rounded-xl font-bold italic"
                      />
                    </div>
                  </div>
                </div>

                {/* Announcement Section */}
                <div className="space-y-4 md:col-span-2">
                  <h3 className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-2 border-b border-primary/10 pb-2">
                    <BellRing className="h-4 w-4" /> Tangazo la Dashboard (Linaonekana Kila Ukurasa)
                  </h3>
                  <div className="space-y-2">
                    <Textarea 
                      value={formData.announcement}
                      onChange={(e) => setFormData({...formData, announcement: e.target.value})}
                      placeholder="Andika tangazo hapa litatokea juu ya Dashboard..."
                      className="min-h-[80px] bg-primary/5 border-primary/20 rounded-2xl font-bold text-primary p-4 resize-none"
                    />
                    <p className="text-[8px] font-bold text-red-500 uppercase ml-2 italic">* Wacha wazi ili kuondoa tangazo kwenye dashboard.</p>
                  </div>
                </div>

                {/* Password Section */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-2 border-b border-primary/10 pb-2">
                    <Unlock className="h-4 w-4" /> Badilisha PIN ya Academic Office
                  </h3>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-primary/60 ml-1">PIN Mpya (Sasa hivi ni {systemSettings.academicPassword})</label>
                    <div className="relative">
                      <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/30" />
                      <Input 
                        type="text"
                        value={formData.academicPassword}
                        onChange={(e) => setFormData({...formData, academicPassword: e.target.value})}
                        placeholder="mf. 1340"
                        className="h-12 pl-10 bg-primary/5 border-primary/20 rounded-xl font-bold text-primary"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <Button 
                onClick={handleSaveSettings}
                disabled={isSaving}
                className="w-full h-16 bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl transition-all active:scale-95 mt-4"
              >
                {isSaving ? <Loader2 className="h-6 w-6 animate-spin" /> : <Save className="h-6 w-6 mr-2" />}
                HIFADHI MIPANGILIO SASA
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="menu" className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatSmall label="WANAFUNZI" value={students.length.toString()} />
            <StatSmall label="MASOMO" value={subjects.length.toString()} />
            <StatSmall label="MADARASA" value={classes.length.toString()} />
            <StatSmall label="REKODI" value={grades.length.toString()} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {menu.map((item, idx) => (
              <Link key={idx} href={item.href}>
                <Card className="border border-primary/20 bg-white rounded-xl shadow-xl overflow-hidden hover:scale-[1.02] transition-all group active:scale-95 cursor-pointer h-full">
                  <CardContent className="p-6 flex flex-col items-center text-center gap-3 h-full justify-center">
                    <div className={`p-4 rounded-xl ${item.bg} ${item.color} shadow-sm group-hover:rotate-6 transition-transform`}>
                      <item.icon className="h-8 w-8" />
                    </div>
                    <div>
                      <h3 className={`text-sm font-black uppercase tracking-tight ${item.color}`}>{item.title}</h3>
                      <p className="text-[9px] font-bold text-muted-foreground uppercase leading-relaxed mt-1">{item.desc}</p>
                    </div>
                    <div className="mt-1 text-primary/30 group-hover:text-primary transition-colors">
                      <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <div className="bg-white/50 border-2 border-dashed border-primary/20 p-6 rounded-2xl text-center space-y-3 backdrop-blur-sm">
        <LayoutDashboard className="h-8 w-8 text-primary/30 mx-auto" />
        <h4 className="text-primary font-black uppercase text-xs">Maelezo ya Usimamizi</h4>
        <p className="text-[10px] font-bold text-primary/60 uppercase max-w-2xl mx-auto leading-relaxed">
          Kila mabadiliko unayofanya hapa kwenye "Usimamizi wa Mfumo" yataathiri mfumo mzima kwa walimu wote. Hakikisha umehifadhi kabla ya kutoka.
        </p>
      </div>
    </div>
  );
}

function StatSmall({ label, value }: { label: string, value: string }) {
  return (
    <div className="bg-white border border-primary/20 p-3 rounded-xl text-center shadow-md">
      <p className="text-[8px] font-black text-primary/40 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-xl font-black text-primary">{value}</p>
    </div>
  );
}
