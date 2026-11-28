
"use client";

import { useState, useEffect } from "react";
import { useTracker, GradingScale } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from "@/components/ui/alert-dialog";
import { 
  GraduationCap, 
  Layers, 
  BookOpen, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Lock, 
  ShieldCheck,
  Eye,
  EyeOff,
  Settings2,
  FileText,
  Loader2,
  LogOut,
  AlertCircle,
  User,
  CalendarDays,
  FileCheck,
  Key,
  Check
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { 
    classes, addClass, 
    subjects, addSubject, 
    streams, addStream, 
    examTypes, addExamType,
    academicYears, addAcademicYear,
    deleteItem,
    classSettings,
    updateClassSettings,
    globalGrading,
    updateGlobalGrading,
    settingsPassword,
    updateSettingsPassword
  } = useTracker();

  const { toast } = useToast();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [newSubj, setNewSubj] = useState({ name: "", teacher: "" });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const masterPIN = typeof settingsPassword === 'string' ? settingsPassword : "1340";
    if (passwordInput === masterPIN) {
      setIsAuthorized(true);
      setLoginError("");
      toast({ title: "Ufikiaji Umekubaliwa", description: "Karibu kwenye mipangilio ya mfumo." });
    } else {
      setLoginError("PIN uliyoingiza siyo sahihi.");
    }
  };

  const handleLogout = () => {
    setIsAuthorized(false);
    setPasswordInput("");
  };

  const handleGlobalGradingChange = (grade: keyof GradingScale, field: 'min' | 'max', value: string) => {
    const numValue = parseInt(value) || 0;
    updateGlobalGrading({ ...globalGrading, [grade]: { ...globalGrading[grade], [field]: numValue } })
      .catch((error) => {
        console.error("Failed to update global grading:", error);
        toast({ variant: "destructive", title: "Kosa", description: "Imeshindwa kuhifadhi alama za ufaulu." });
      });
  };

  if (!isAuthorized) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 animate-in fade-in duration-500">
        <Card className="w-full max-w-[340px] md:max-w-md border-4 border-primary/40 bg-card shadow-2xl rounded-[2.5rem] overflow-hidden">
          <div className="bg-primary p-8 md:p-10 text-center space-y-4">
            <div className="bg-white/20 w-16 h-16 md:w-20 md:h-20 rounded-3xl flex items-center justify-center mx-auto backdrop-blur-md border-2 border-white/30">
              <Lock className="h-8 w-8 md:h-10 md:w-10 text-white" />
            </div>
            <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tighter font-headline">Mipangilio ya Mfumo</h2>
            <p className="text-white/80 text-[9px] font-bold uppercase tracking-widest leading-relaxed">Ingiza PIN kufungua (Default: 1340)</p>
          </div>
          <CardContent className="p-8 md:p-10 bg-white">
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <div className="relative">
                  <Key className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary/30" />
                  <Input 
                    type={showPass ? "text" : "password"}
                    value={passwordInput}
                    onChange={(e) => { setPasswordInput(e.target.value); if (loginError) setLoginError(""); }}
                    placeholder="PIN..."
                    className={cn("h-14 md:h-16 pl-12 text-center text-xl md:text-2xl font-black bg-primary/5 border-primary/30 rounded-2xl tracking-[0.5em]", loginError && "border-red-500 bg-red-50")}
                    autoFocus
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-primary/50">
                    {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                {loginError && <div className="flex items-center gap-2 text-red-600 bg-red-50 p-2 rounded-lg animate-in slide-in-from-top-1 duration-300"><AlertCircle className="h-4 w-4" /><p className="text-[10px] font-bold uppercase">{loginError}</p></div>}
              </div>
              <Button type="submit" className="w-full h-14 md:h-16 text-md font-black uppercase tracking-widest rounded-2xl bg-primary hover:bg-primary/90 text-white shadow-lg active:scale-95 transition-all">Fungua</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-6xl mx-auto pb-20 px-4 md:px-0">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="space-y-1 text-center md:text-left">
          <h1 className="text-xl font-black text-primary font-headline uppercase tracking-tighter flex items-center gap-2 justify-center md:justify-start">
            <Settings2 className="h-6 w-6" /> MIPANGILIO YA MFUMO
          </h1>
          <p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest">Usimamizi wa Shule (Admin)</p>
        </div>
        <Button variant="ghost" onClick={handleLogout} className="text-red-600 font-black uppercase text-[10px] tracking-widest border-2 border-red-100 hover:bg-red-50 rounded-xl">
          <LogOut className="h-4 w-4 mr-2" /> Funga Ufikiaji
        </Button>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-primary/10 border-2 border-primary/20 h-14 md:h-16 p-1 rounded-2xl mb-8">
          <TabsTrigger value="general" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white font-black uppercase text-[10px] md:text-xs tracking-widest transition-all">Mikuu (Pool)</TabsTrigger>
          <TabsTrigger value="class" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white font-black uppercase text-[10px] md:text-xs tracking-widest transition-all">Darasa (Settings)</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <Accordion type="single" collapsible className="w-full space-y-4">
            <ManageListSection id="academicYears" title="MIAKA YA MASOMO" icon={<CalendarDays className="h-5 w-5" />} items={academicYears} onDelete={(id) => deleteItem('academicYears', id)} onAdd={(year) => addAcademicYear({ year, status: 'active' })} placeholder="mf. 2024 / 2025" description="Ongeza miaka ya masomo kwa ajili ya usajili na ripoti." />
            <ManageListSection id="examTypes" title="AINA ZA MITIHANI (POOL)" icon={<FileCheck className="h-5 w-5" />} items={examTypes} onDelete={(id) => deleteItem('examTypes', id)} onAdd={(name) => addExamType({ name })} placeholder="mf. Midterm Exam" description="Dhibiti aina zote za mitihani zinazotambulika na mfumo." />
            <ManageListSection id="classes" title="MADARASA" icon={<GraduationCap className="h-5 w-5" />} items={classes} onDelete={(id) => deleteItem('classes', id)} onAdd={(name) => addClass({ name })} placeholder="mf. Darasa la 1" description="Usimamizi wa madarasa yote." />
            <AccordionItem value="subjects" className="border-2 border-primary/20 rounded-2xl bg-white overflow-hidden shadow-md">
              <AccordionTrigger className="px-6 py-5 hover:no-underline"><div className="flex items-center gap-4"><div className="p-2.5 bg-primary/20 rounded-xl text-primary"><BookOpen className="h-5 w-5" /></div><span className="font-black uppercase tracking-widest text-primary text-sm md:text-lg">MASOMO (POOL)</span></div></AccordionTrigger>
              <AccordionContent className="px-6 pb-8 pt-2">
                <div className="space-y-6 max-w-2xl mx-auto">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input value={newSubj.name} onChange={(e) => setNewSubj({...newSubj, name: e.target.value})} placeholder="Jina la Somo..." className="bg-primary/5 border-primary/30 h-12 font-bold rounded-xl" />
                    <div className="flex gap-2"><Input value={newSubj.teacher} onChange={(e) => setNewSubj({...newSubj, teacher: e.target.value})} placeholder="Jina la Mwalimu..." className="bg-primary/5 border-primary/30 h-12 font-bold rounded-xl flex-1" /><Button onClick={async () => { if (newSubj.name) { try { await addSubject({ name: newSubj.name, teacherName: newSubj.teacher }); setNewSubj({ name: "", teacher: "" }); } catch (error) { console.error("Failed to add subject:", error); toast({ variant: "destructive", title: "Kosa", description: "Imeshindwa kuongeza somo." }); } } }} className="h-12 w-12 rounded-xl bg-primary text-white"><Plus className="h-5 w-5" /></Button></div>
                  </div>
                  <div className="border-4 border-primary/10 rounded-2xl overflow-hidden bg-white">
                    {subjects.map((item: any, idx: number) => (
                      <div key={item.id} className={cn("flex items-center justify-between p-4 border-b last:border-0", idx % 2 === 0 ? "bg-transparent" : "bg-primary/5")}>
                        <div className="flex-1"><p className="font-black uppercase text-primary text-sm">{item.name}</p><p className="text-[10px] font-bold text-primary/60 uppercase">Mwl: {item.teacherName || "Hajapangwa"}</p></div>
                        <Button variant="ghost" size="icon" onClick={() => deleteItem('subjects', item.id).catch((error) => { console.error("Failed to delete subject:", error); toast({ variant: "destructive", title: "Kosa", description: "Imeshindwa kufuta somo." }); })} className="text-red-500 h-10 w-10"><Trash2 className="h-5 w-5" /></Button>
                      </div>
                    ))}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
            <ManageListSection id="streams" title="MIKONDO (POOL)" icon={<Layers className="h-5 w-5" />} items={streams} onDelete={(id) => deleteItem('streams', id)} onAdd={(name) => addStream({ name })} placeholder="mf. Mkondo A" description="Usimamizi wa mikondo ya madarasa." />
            <AccordionItem value="global-grading" className="border-2 border-primary/20 rounded-2xl bg-white overflow-hidden shadow-md">
              <AccordionTrigger className="px-6 py-5 hover:no-underline"><div className="flex items-center gap-4"><div className="p-2.5 bg-primary/10 rounded-xl text-primary"><CheckCircle2 className="h-5 w-5" /></div><span className="font-black uppercase tracking-widest text-primary text-sm md:text-lg">UFAULU (NECTA)</span></div></AccordionTrigger>
              <AccordionContent className="px-6 pb-8"><div className="grid grid-cols-1 gap-4 max-w-xl mx-auto">{['A', 'B', 'C', 'D', 'E'].map(grade => { const g = grade as keyof GradingScale; return (<div key={grade} className="flex items-center gap-6 p-4 rounded-2xl border-2 border-primary/10 bg-primary/5"><span className="w-12 text-3xl font-black text-primary">{grade}</span><div className="flex items-center gap-4 flex-1"><div className="flex-1 space-y-1"><label className="text-[9px] font-black uppercase text-primary/60">Min</label><input type="number" value={globalGrading[g].min} onChange={(e) => handleGlobalGradingChange(g, 'min', e.target.value)} className="h-12 w-full text-center font-black text-lg bg-white border-primary/20 rounded-lg outline-none" /></div><span className="text-xl font-black text-primary/40 mt-4">-</span><div className="flex-1 space-y-1"><label className="text-[9px] font-black uppercase text-primary/60">Max</label><input type="number" value={globalGrading[g].max} onChange={(e) => handleGlobalGradingChange(g, 'max', e.target.value)} className="h-12 w-full text-center font-black text-lg bg-white border-primary/20 rounded-lg outline-none" /></div></div></div>); })}</div></AccordionContent>
            </AccordionItem>
            <AccordionItem value="security" className="border-2 border-red-200 rounded-2xl bg-white overflow-hidden shadow-md">
              <AccordionTrigger className="px-6 py-5 hover:no-underline"><div className="flex items-center gap-4"><div className="p-2.5 bg-red-100 rounded-xl text-red-600"><Lock className="h-5 w-5" /></div><span className="font-black uppercase tracking-widest text-red-600 text-sm md:text-lg">USALAMA (PIN)</span></div></AccordionTrigger>
              <AccordionContent className="px-6 pb-8 pt-2"><div className="max-w-md mx-auto space-y-4"><div className="space-y-1"><label className="text-[10px] font-black uppercase text-red-600/60 ml-1">Badilisha PIN ya Mipangilio</label><div className="relative"><Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-red-300" /><Input type="text" value={settingsPassword} onChange={(e) => updateSettingsPassword(e.target.value).catch((error) => { console.error("Failed to update settings password:", error); })} className="h-12 pl-10 border-2 border-red-100 bg-red-50/30 rounded-xl font-black text-red-600" /></div><p className="text-[9px] font-bold text-red-400 uppercase mt-2 italic">* PIN hii ndiyo itatumika kufungua ukurasa huu wakati mwingine.</p></div></div></AccordionContent>
            </AccordionItem>
          </Accordion>
        </TabsContent>

        <TabsContent value="class" className="space-y-8">
          <Card className="border-4 border-primary/10 bg-primary/5 p-6 md:p-10 rounded-[2.5rem] shadow-xl">
            <div className="max-w-md space-y-4 mx-auto text-center">
              <label className="text-[10px] md:text-sm font-black uppercase tracking-[0.2em] text-primary">Chagua Darasa la Kufanyia Mipangilio</label>
              <Select onValueChange={setSelectedClassId} value={selectedClassId}>
                <SelectTrigger className="h-14 bg-white border-primary/20 text-lg font-black rounded-2xl shadow-inner"><SelectValue placeholder="--- CHAGUA DARASA ---" /></SelectTrigger>
                <SelectContent className="bg-white border-2 border-primary/20 rounded-2xl">{classes.map(c => (<SelectItem key={c.id} value={c.id} className="font-black py-4 text-primary uppercase">{c.name}</SelectItem>))}</SelectContent>
              </Select>
            </div>
          </Card>

          {selectedClassId ? (
            <div className="animate-in slide-in-from-bottom-10 duration-700 space-y-6">
              <div className="flex items-center gap-4 bg-primary p-6 md:p-8 rounded-[1.5rem] text-white shadow-2xl"><Settings2 className="h-8 w-8" /><div><h2 className="text-xl md:text-3xl font-black uppercase tracking-tighter">{classes.find(c => c.id === selectedClassId)?.name}</h2><p className="text-[8px] md:text-[10px] font-bold uppercase tracking-widest opacity-80">Mipangilio Maalum ya Darasa hili Pekee</p></div></div>

              <Accordion type="multiple" defaultValue={['c-subj', 'c-streams', 'c-exams']} className="w-full space-y-4">
                <AccordionItem value="c-subj" className="border-2 border-primary/20 rounded-2xl bg-white overflow-hidden shadow-md">
                  <AccordionTrigger className="px-6 py-5 hover:no-underline"><div className="flex items-center gap-4"><div className="p-2.5 bg-primary/10 rounded-xl text-primary"><BookOpen className="h-5 w-5" /></div><span className="font-black uppercase tracking-widest text-primary text-sm">MASOMO YA DARASA HILI</span></div></AccordionTrigger>
                  <AccordionContent className="px-6 pb-8 pt-2">
                    <p className="text-center text-[10px] font-bold text-primary/40 uppercase mb-4">Masomo yatakayoonekana wakati wa kuingiza alama za darasa hili.</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {subjects.map(s => {
                        const current = classSettings[selectedClassId]?.subjects || [];
                        const isActive = current.includes(s.name);
                        return (<ToggleButton key={s.id} label={s.name} subtitle={s.teacherName} active={isActive} onClick={() => {
                          const updated = isActive ? current.filter(x => x !== s.name) : [...current, s.name];
                          updateClassSettings(selectedClassId, { subjects: updated }).catch((error) => {
                            console.error("Failed to update class subjects:", error);
                            toast({ variant: "destructive", title: "Kosa", description: "Imeshindwa kusasisha masomo ya darasa." });
                          });
                        }} />);
                      })}
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="c-streams" className="border-2 border-primary/20 rounded-2xl bg-white overflow-hidden shadow-md">
                  <AccordionTrigger className="px-6 py-5 hover:no-underline"><div className="flex items-center gap-4"><div className="p-2.5 bg-blue-100 rounded-xl text-blue-600"><Layers className="h-5 w-5" /></div><span className="font-black uppercase tracking-widest text-primary text-sm">MIKONDO YA DARASA HILI</span></div></AccordionTrigger>
                  <AccordionContent className="px-6 pb-8 pt-2">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {streams.map(s => {
                        const current = classSettings[selectedClassId]?.streams || [];
                        const isActive = current.includes(s.name);
                        return (<ToggleButton key={s.id} label={s.name} active={isActive} onClick={() => {
                          const updated = isActive ? current.filter(x => x !== s.name) : [...current, s.name];
                          updateClassSettings(selectedClassId, { streams: updated }).catch((error) => {
                            console.error("Failed to update class streams:", error);
                            toast({ variant: "destructive", title: "Kosa", description: "Imeshindwa kusasisha mikondo ya darasa." });
                          });
                        }} />);
                      })}
                    </div>
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="c-exams" className="border-2 border-primary/20 rounded-2xl bg-white overflow-hidden shadow-md">
                  <AccordionTrigger className="px-6 py-5 hover:no-underline"><div className="flex items-center gap-4"><div className="p-2.5 bg-green-100 rounded-xl text-green-600"><FileText className="h-5 w-5" /></div><span className="font-black uppercase tracking-widest text-primary text-sm">MITIHANI YA DARASA HILI</span></div></AccordionTrigger>
                  <AccordionContent className="px-6 pb-8 pt-2">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {examTypes.map(e => {
                        const current = classSettings[selectedClassId]?.examTypes || [];
                        const isActive = current.includes(e.name);
                        return (<ToggleButton key={e.id} label={e.name} active={isActive} onClick={() => {
                          const updated = isActive ? current.filter(x => x !== e.name) : [...current, e.name];
                          updateClassSettings(selectedClassId, { examTypes: updated }).catch((error) => {
                            console.error("Failed to update class exam types:", error);
                            toast({ variant: "destructive", title: "Kosa", description: "Imeshindwa kusasisha mitihani ya darasa." });
                          });
                        }} />);
                      })}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          ) : (
            <div className="h-[300px] flex flex-col items-center justify-center text-center p-8 bg-primary/10 border-4 border-dashed border-primary/20 rounded-[2.5rem]">
               <GraduationCap className="h-20 w-20 text-primary/20 mb-6 animate-pulse" />
               <h3 className="text-xl font-black text-primary uppercase tracking-tighter">Hujachagua Darasa</h3>
               <p className="text-primary/60 mt-3 font-bold uppercase text-[9px] tracking-[0.2em]">Tafadhali chagua darasa hapo juu ili kulisimamia.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ToggleButton({ label, subtitle, active, onClick }: { label: string, subtitle?: string, active: boolean, onClick: () => void }) {
  return (
    <Button 
      variant={active ? "default" : "outline"} 
      onClick={onClick}
      className={cn(
        "h-16 font-black uppercase text-[10px] rounded-xl flex flex-col items-center justify-center gap-1 shadow-sm transition-all",
        active ? "bg-primary text-white scale-100" : "border-primary/20 text-primary/50 hover:bg-primary/5 hover:text-primary"
      )}
    >
      <div className="flex items-center gap-2">
        {active && <Check className="h-3 w-3" />}
        <span className="truncate">{label}</span>
      </div>
      {subtitle && <span className="text-[7px] font-bold opacity-60">Mwl: {subtitle}</span>}
    </Button>
  );
}

function ManageListSection({ id, title, icon, items, onDelete, onAdd, placeholder, description }: any) {
  const [newValue, setNewValue] = useState("");
  const handleAdd = async () => {
    if (newValue) {
      try {
        await onAdd(newValue);
        setNewValue("");
      } catch (error) {
        console.error(`Failed to add item in ${id}:`, error);
      }
    }
  };
  const handleDelete = async (itemId: string) => {
    try {
      await onDelete(itemId);
    } catch (error) {
      console.error(`Failed to delete item '${itemId}' in ${id}:`, error);
    }
  };
  return (
    <AccordionItem value={id} className="border-2 border-primary/20 rounded-2xl bg-white overflow-hidden shadow-md">
      <AccordionTrigger className="px-6 py-5 hover:no-underline"><div className="flex items-center gap-4"><div className="p-2.5 bg-primary/10 rounded-xl text-primary">{icon}</div><span className="font-black uppercase tracking-widest text-primary text-sm md:text-lg">{title}</span></div></AccordionTrigger>
      <AccordionContent className="px-6 pb-8 pt-2">
        <div className="space-y-6 max-w-2xl mx-auto">
          <p className="text-center text-[10px] font-bold text-primary/60 uppercase">{description}</p>
          <div className="flex gap-2"><Input value={newValue} onChange={(e) => setNewValue(e.target.value)} placeholder={placeholder} className="bg-primary/5 border-primary/30 h-12 font-bold rounded-xl" /><Button onClick={handleAdd} className="h-12 px-8 font-black uppercase text-[10px] rounded-xl bg-primary text-white shadow-lg"><Plus className="h-5 w-5" /></Button></div>
          <div className="border-4 border-primary/10 rounded-2xl overflow-hidden bg-white">
            {(items || []).map((item: any, idx: number) => (
              <div key={item.id} className={cn("flex items-center justify-between p-4 border-b last:border-0", idx % 2 === 0 ? "bg-transparent" : "bg-primary/5")}>
                <span className="flex-1 text-center font-black uppercase text-primary text-sm">{item.name || item.year}</span>
                <AlertDialog><AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-red-500 h-10 w-10"><Trash2 className="h-5 w-5" /></Button></AlertDialogTrigger><AlertDialogContent className="bg-white border-4 border-primary/40 rounded-[2rem]"><AlertDialogHeader><AlertDialogTitle className="text-primary font-black uppercase text-xl text-center">Thibitisha</AlertDialogTitle><AlertDialogDescription className="font-bold text-primary/70 text-center text-xs">Je, una uhakika unataka kufuta "{item.name || item.year}"?</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter className="pt-6 flex gap-3"><AlertDialogCancel className="font-black uppercase text-[10px] rounded-xl border-primary/30">Ghairi</AlertDialogCancel><AlertDialogAction onClick={() => handleDelete(item.id)} className="bg-red-500 hover:bg-red-600 font-black uppercase text-[10px] text-white rounded-xl">Futa</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
              </div>
            ))}
            {(!items || items.length === 0) && <p className="p-10 text-center text-[10px] font-black text-primary/20 uppercase tracking-widest">Orodha ni tupu.</p>}
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
