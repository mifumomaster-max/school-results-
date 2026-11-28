
"use client";

import { useState, useMemo } from "react";
import { useTracker, ResultArchive } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Lock, 
  Key, 
  Eye, 
  EyeOff, 
  Archive, 
  PlusCircle, 
  FileText, 
  Save, 
  Loader2, 
  ChevronRight, 
  Trash2,
  GraduationCap,
  Layers,
  CalendarDays,
  FileCheck,
  Printer,
  X
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle
} from "@/components/ui/dialog";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const APP_LOGO = "https://i.imgur.com/WVxJtuq.jpeg";

export default function ResultsCabinetPage() {
  const { 
    students, subjects, classes, streams, academicYears, examTypes, grades, globalGrading, 
    systemSettings, archives, addArchive, deleteItem 
  } = useTracker();
  
  const { toast } = useToast();
  
  // Security State
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Archive Creation State
  const [isSaving, setIsSaving] = useState(false);
  const [filters, setFilters] = useState({ classId: "", streamId: "", yearId: "", examTypeId: "" });
  
  // View State
  const [selectedArchive, setSelectedArchive] = useState<ResultArchive | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === systemSettings.academicPassword) {
      setIsAuthorized(true);
      setLoginError("");
      toast({ title: "Kabati Limefunguliwa", description: "Karibu kwenye maktaba ya matokeo." });
    } else {
      setLoginError("PIN siyo sahihi. Jaribu tena.");
    }
  };

  const getArchivedResults = () => {
    if (!filters.classId || !filters.examTypeId) return [];
    
    const contextStudents = students.filter(s => 
      s.classId === filters.classId && 
      (!filters.streamId || s.streamId === filters.streamId) &&
      (!filters.yearId || s.academicYearId === filters.yearId)
    );

    const examGrades = grades.filter(g => 
      g.assignment === filters.examTypeId && 
      g.classId === filters.classId
    );

    const getGrade = (score: number) => {
      if (score >= globalGrading.A.min) return "A";
      if (score >= globalGrading.B.min) return "B";
      if (score >= globalGrading.C.min) return "C";
      if (score >= globalGrading.D.min) return "D";
      return "E";
    };

    const records = contextStudents.map(student => {
      const studentMarks: Record<string, any> = {};
      let total = 0;
      subjects.forEach(subj => {
        const g = examGrades.find(gr => gr.studentId === student.id && gr.subjectId === subj.id);
        studentMarks[subj.id] = g ? { 
          score: g.score, 
          grade: getGrade(g.score), 
          isAbsent: g.isAbsent,
          subjectName: subj.name 
        } : { score: 0, grade: "-", isAbsent: false, subjectName: subj.name };
        if (g && !g.isAbsent) total += g.score;
      });
      const avg = parseFloat((total / (subjects.length || 1)).toFixed(1));
      return { name: student.name, marks: studentMarks, total, average: avg, overallGrade: getGrade(avg) };
    }).sort((a, b) => b.average - a.average);

    return records.map((r, i) => ({ ...r, rank: i + 1 }));
  };

  const handleSaveArchive = async () => {
    const existing = archives.find(a => 
      a.classId === filters.classId && 
      a.streamId === filters.streamId && 
      a.yearId === filters.yearId && 
      a.examTypeId === filters.examTypeId
    );

    if (existing) {
      toast({ variant: "destructive", title: "Faili Tayari Lipo", description: "Huwezi kuhifadhi mara mbili kwa mtihani huu." });
      return;
    }

    const results = getArchivedResults();
    if (results.length === 0) {
      toast({ variant: "destructive", title: "Hakuna Data", description: "Hakuna matokeo ya kuhifadhi kwa vigezo hivi." });
      return;
    }

    setIsSaving(true);
    try {
      const className = classes.find(c => c.id === filters.classId)?.name;
      const examName = examTypes.find(e => e.id === filters.examTypeId)?.name;
      const yearName = academicYears.find(y => y.id === filters.yearId)?.year || "";
      
      await addArchive({
        title: `${className} - ${examName} (${yearName})`,
        ...filters,
        snapshot: results,
        subjectsSnapshot: [...subjects] // Independent copy of subjects
      });
      toast({ title: "Mafanikio", description: "Matokeo yamehifadhiwa kwenye kabati." });
      setFilters({ classId: "", streamId: "", yearId: "", examTypeId: "" });
    } catch (e) {
      console.error("Failed to save archive:", e);
      toast({ variant: "destructive", title: "Kosa", description: "Imeshindwa kuhifadhi faili." });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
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
              <h2 className="text-xl md:text-2xl font-black text-white uppercase tracking-tighter font-headline">KABATI LA MATOKEO</h2>
              <p className="text-white/80 text-[9px] font-bold uppercase tracking-widest leading-relaxed">Ingiza PIN kufungua kabati</p>
            </div>
          </div>
          <CardContent className="p-8 md:p-10">
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <div className="relative">
                  <Key className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary/30" />
                  <Input 
                    type={showPass ? "text" : "password"}
                    value={passwordInput}
                    onChange={(e) => { setPasswordInput(e.target.value); if (loginError) setLoginError(""); }}
                    placeholder="PIN..."
                    className={cn("h-14 text-center text-xl font-black bg-primary/5 border-primary/30 rounded-2xl tracking-[0.5em]", loginError && "border-red-500")}
                    autoFocus
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-primary/50">{showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button>
                </div>
                {loginError && <p className="text-center text-red-600 font-bold text-[10px] uppercase">{loginError}</p>}
              </div>
              <Button type="submit" className="w-full h-14 bg-primary text-white font-black uppercase rounded-2xl shadow-lg active:scale-95 transition-all">FUNGUA KABATI</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-6xl mx-auto pb-20 px-2 relative">
      <style jsx global>{`
        @media print {
          header, nav, aside, .sidebar-trigger, .no-print, [data-sidebar="trigger"], .filters-area, footer, .print-btn, .action-header {
            display: none !important;
          }
          body, html { background: white !important; color: black !important; margin: 0 !important; padding: 0 !important; }
          .dialog-content-wrapper { display: block !important; width: 100% !important; margin: 0 !important; padding: 0 !important; }
          .archive-print-header { display: flex !important; flex-direction: column !important; align-items: center !important; text-align: center !important; margin-bottom: 20px !important; border-bottom: 4px solid black !important; padding-bottom: 10px !important; }
          .print-logo { width: 80px !important; height: 80px !important; margin-bottom: 10px !important; display: block !important; border-radius: 9999px !important; border: 2px solid black !important; }
          table { width: 100% !important; border-collapse: collapse !important; margin-top: 10px !important; }
          th { background-color: #f3f4f6 !important; color: black !important; border: 1.5px solid black !important; font-size: 8pt !important; padding: 4px !important; -webkit-print-color-adjust: exact; text-transform: uppercase !important; }
          td { border: 1.5px solid black !important; font-size: 8pt !important; padding: 4px !important; color: black !important; font-weight: bold !important; text-align: center !important; }
          .student-name-col { text-align: left !important; font-weight: 900 !important; }
          .watermark-print { position: fixed !important; top: 50% !important; left: 50% !important; transform: translate(-50%, -50%) !important; width: 500px !important; height: 500px !important; opacity: 0.05 !important; z-index: -1 !important; border-radius: 9999px !important; display: block !important; }
        }
      `}</style>

      <div className="text-center space-y-1 no-print">
        <h1 className="text-3xl font-black text-primary font-headline uppercase tracking-tighter flex items-center justify-center gap-3">
          <Archive className="h-10 w-10" /> KABATI LA MATOKEO
        </h1>
        <p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest">Hifadhi na Kagua Kumbukumbu Rasmi za Mitihani</p>
      </div>

      <Card className="border-4 border-primary/20 bg-white rounded-[2rem] shadow-xl overflow-hidden no-print">
        <div className="bg-[#bae6fd] p-4 border-b-2 border-primary/20 flex items-center gap-2">
          <PlusCircle className="h-5 w-5 text-primary" />
          <h2 className="text-sm font-black text-primary uppercase">HIFADHI FAILI JIPYA</h2>
        </div>
        <CardContent className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <FilterBox label="DARASA" value={filters.classId} onChange={(v) => setFilters({...filters, classId: v})} options={classes} />
            <FilterBox label="MKONDO" value={filters.streamId} onChange={(v) => setFilters({...filters, streamId: v})} options={streams} />
            <FilterBox label="MWAKA" value={filters.yearId} onChange={(v) => setFilters({...filters, yearId: v})} options={academicYears} />
            <FilterBox label="MTIHANI" value={filters.examTypeId} onChange={(v) => setFilters({...filters, examTypeId: v})} options={examTypes} />
          </div>
          <Button 
            onClick={handleSaveArchive} 
            disabled={isSaving || !filters.classId || !filters.examTypeId}
            className="w-full h-14 bg-primary text-white font-black uppercase rounded-xl shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all"
          >
            {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
            WEKA KWENYE KABATI SASA
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4 no-print">
        <h3 className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-2 ml-4">
          <FileText className="h-4 w-4" /> MAFAILI YALIYOMO ({archives.length})
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {archives.map((archive) => (
            <div 
              key={archive.id}
              onClick={() => setSelectedArchive(archive)}
              className="group cursor-pointer space-y-2 text-center transition-all hover:scale-105"
            >
              <div className="aspect-square bg-primary/10 border-4 border-primary/20 rounded-[2rem] flex flex-col items-center justify-center relative overflow-hidden group-hover:bg-primary/20 shadow-lg">
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className="h-8 w-8 text-red-500 hover:bg-red-50 rounded-full"
                    onClick={async (e) => {
                      e.stopPropagation();
                      if (confirm("Unataka kufuta faili hili?")) {
                        try {
                          await deleteItem('archives', archive.id);
                        } catch (error) {
                          console.error("Failed to delete archive:", error);
                          toast({ variant: "destructive", title: "Kosa", description: "Imeshindwa kufuta faili." });
                        }
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <Archive className="h-12 w-12 text-primary/40 group-hover:text-primary transition-colors" />
                <div className="mt-2 flex items-center gap-1 bg-white/50 px-2 py-0.5 rounded-full border border-primary/10">
                  <span className="text-[8px] font-black text-primary uppercase">FUNGUA FAILI</span>
                  <ChevronRight className="h-2 w-2 text-primary" />
                </div>
              </div>
              <div className="px-2">
                <p className="text-[10px] font-black text-primary uppercase leading-tight">{archive.title}</p>
                <p className="text-[8px] font-bold text-primary/40 uppercase mt-0.5">
                  {new Date(archive.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
          {archives.length === 0 && (
            <div className="col-span-full py-20 text-center bg-white/30 border-4 border-dashed border-primary/10 rounded-[3rem] space-y-3">
              <Archive className="h-12 w-12 text-primary/10 mx-auto" />
              <p className="text-[10px] font-black text-primary/40 uppercase tracking-widest">Kabati ni tupu kwa sasa.</p>
            </div>
          )}
        </div>
      </div>

      <Dialog open={!!selectedArchive} onOpenChange={(o) => !o && setSelectedArchive(null)}>
        <DialogContent className="max-w-5xl bg-white border-8 border-primary rounded-[3rem] p-0 overflow-hidden h-[90vh] flex flex-col">
          <div className="archive-print-header hidden print:flex">
            <img src={APP_LOGO} className="print-logo" alt="Logo" referrerPolicy="no-referrer" crossOrigin="anonymous" />
            <h1 className="text-xl font-black uppercase">THE HITLERS KIDSZONE DAYCARE CENTER (HKDC)</h1>
            <h2 className="text-sm font-bold uppercase border-y border-black py-1 px-8 my-2">Official Results Archive Report</h2>
            <p className="text-[10px] font-black uppercase">{selectedArchive?.title}</p>
          </div>
          <img src={APP_LOGO} className="watermark-print hidden print:block" alt="Watermark" referrerPolicy="no-referrer" crossOrigin="anonymous" />

          <DialogHeader className="bg-[#bae6fd] p-6 border-b-4 border-primary/20 shrink-0 no-print">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white rounded-2xl text-primary shadow-md"><FileCheck className="h-8 w-8" /></div>
                <div>
                  <DialogTitle className="text-xl font-black text-primary uppercase tracking-tighter">{selectedArchive?.title}</DialogTitle>
                  <p className="text-[9px] font-bold text-primary/60 uppercase tracking-widest">Hifadhi ya Faili: {selectedArchive && new Date(selectedArchive.createdAt).toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button onClick={handlePrint} variant="outline" className="h-10 border-2 border-primary/20 font-black uppercase text-[10px] tracking-widest px-4 rounded-xl hover:bg-white/50 transition-all"><Printer className="h-4 w-4 mr-2" /> Print</Button>
                <Button variant="ghost" size="icon" onClick={() => setSelectedArchive(null)} className="h-10 w-10 rounded-full hover:bg-white/50"><X className="h-6 w-6" /></Button>
              </div>
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-auto p-6 bg-[#f8fafc] dialog-content-wrapper">
            <div className="bg-white border-4 border-primary/10 rounded-2xl overflow-hidden shadow-2xl">
              <Table>
                <TableHeader className="bg-[#bae6fd]">
                  <TableRow>
                    <TableHead className="w-12 text-center text-primary font-black text-[9px] uppercase p-1">Rank</TableHead>
                    <TableHead className="text-left text-primary font-black text-[9px] uppercase border-r border-primary/10 p-1">Student Full Name</TableHead>
                    {(selectedArchive?.subjectsSnapshot || subjects).map(s => (
                      <TableHead key={s.id} className="text-center text-primary font-black text-[9px] uppercase border-r border-primary/10 p-1">{s.name.substring(0, 4)}</TableHead>
                    ))}
                    <TableHead className="text-center text-primary font-black text-[9px] uppercase border-r border-primary/10 p-1">Avg %</TableHead>
                    <TableHead className="text-center text-primary font-black text-[9px] uppercase p-1">Grade</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedArchive?.snapshot.map((res, idx) => (
                    <TableRow key={idx} className={cn("h-12 border-b border-primary/5", idx % 2 === 0 ? "bg-white" : "bg-[#f0f9ff]")}>
                      <TableCell className="text-center font-black text-primary/40 text-[11px] p-1">{res.rank}</TableCell>
                      <TableCell className="font-black text-primary text-[11px] uppercase student-name-col border-r border-primary/10 px-3">{res.name}</TableCell>
                      {(selectedArchive?.subjectsSnapshot || subjects).map(s => (
                        <TableCell key={s.id} className="text-center font-bold text-[10px] border-r border-primary/10 p-1">
                          {res.marks[s.id]?.isAbsent ? "ABS" : (res.marks[s.id]?.score ?? "-")}
                        </TableCell>
                      ))}
                      <TableCell className="text-center font-black text-primary text-[11px] border-r border-primary/10 p-1">{res.average}%</TableCell>
                      <TableCell className="text-center p-1">
                        <span className={cn(
                          "px-2 py-0.5 rounded-full font-black text-[10px]",
                          res.overallGrade === 'A' ? "bg-green-100 text-green-700" : res.overallGrade === 'B' ? "bg-blue-100 text-blue-700" : "bg-red-100 text-red-700"
                        )}>{res.overallGrade}</span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="mt-8 hidden print:block text-center border-t border-dashed border-black pt-4">
              <p className="text-[8pt] font-black uppercase">Official HKDC Digital Archive Report &bull; Printed on {new Date().toLocaleString()}</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FilterBox({ label, value, onChange, options }: any) {
  const iconMap: any = { "DARASA": <GraduationCap className="h-3 w-3" />, "MKONDO": <Layers className="h-3 w-3" />, "MWAKA": <CalendarDays className="h-3 w-3" />, "MTIHANI": <FileText className="h-3 w-3" /> };
  return (
    <div className="space-y-1">
      <label className="text-[10px] font-black uppercase text-black ml-2 tracking-widest flex items-center gap-1.5">{iconMap[label]} {label}</label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-12 bg-white border-primary/30 rounded-xl font-bold text-black"><SelectValue placeholder={label} /></SelectTrigger>
        <SelectContent className="bg-white border-2 border-primary/20 rounded-xl">
          {options.map((o: any) => <SelectItem key={o.id} value={o.id} className="text-[13px] font-bold uppercase text-black">{o.name || o.year}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}
