
"use client";

import { useState, useEffect, useMemo } from "react";
import { useTracker, Student, Grade, Subject } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  BookOpen, 
  History,
  GraduationCap,
  Layers,
  CalendarDays,
  FileText,
  Loader2,
  Search,
  User,
  Users,
  Check,
  Edit2,
  ChevronRight,
  Pencil,
  Lock,
  UserCheck
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function WekaMatokeoPage() {
  const { 
    students, 
    subjects, 
    classes, 
    streams, 
    academicYears, 
    examTypes, 
    grades, 
    addGrade,
    globalGrading,
    systemSettings,
    classSettings 
  } = useTracker();
  
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("by-subject");

  const [filters, setFilters] = useState({
    classId: "",
    streamId: "",
    yearId: "",
    examTypeId: "",
    subjectId: "",
    studentId: "" 
  });

  const [subjectBuffer, setSubjectBuffer] = useState<Record<string, string>>({});
  const [studentBuffer, setStudentBuffer] = useState<Record<string, string>>({});
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    try {
      const savedFilters = localStorage.getItem("matokeo_filters");
      if (savedFilters) setFilters(JSON.parse(savedFilters));
    } catch (error) {
      console.error("Failed to parse saved matokeo_filters:", error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("matokeo_filters", JSON.stringify(filters));
  }, [filters]);

  // Derived filtered options based on Class Settings
  const filteredStreams = useMemo(() => {
    if (!filters.classId || !classSettings[filters.classId]?.streams) return streams;
    const allowed = classSettings[filters.classId].streams;
    return streams.filter(s => allowed.includes(s.name));
  }, [streams, filters.classId, classSettings]);

  const filteredExamTypes = useMemo(() => {
    if (!filters.classId || !classSettings[filters.classId]?.examTypes) return examTypes;
    const allowed = classSettings[filters.classId].examTypes;
    return examTypes.filter(e => allowed.includes(e.name));
  }, [examTypes, filters.classId, classSettings]);

  const filteredSubjectsPool = useMemo(() => {
    if (!filters.classId || !classSettings[filters.classId]?.subjects) return subjects;
    const allowed = classSettings[filters.classId].subjects;
    return subjects.filter(s => allowed.includes(s.name));
  }, [subjects, filters.classId, classSettings]);

  const calculateGrade = (score: string) => {
    if (score === "-") return "ABS";
    const num = parseFloat(score);
    if (isNaN(num)) return "-";
    if (num >= globalGrading.A.min) return "A";
    if (num >= globalGrading.B.min) return "B";
    if (num >= globalGrading.C.min) return "C";
    if (num >= globalGrading.D.min) return "D";
    return "E";
  };

  const filteredStudents = useMemo(() => {
    return students.filter(s => 
      (!filters.classId || s.classId === filters.classId) &&
      (!filters.streamId || s.streamId === filters.streamId) &&
      (!filters.yearId || s.academicYearId === filters.yearId) &&
      (!searchQuery || s.name.toLowerCase().includes(searchQuery.toLowerCase()))
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [students, filters, searchQuery]);

  const contextBoys = filteredStudents.filter(s => s.gender === 'M').length;
  const contextGirls = filteredStudents.filter(s => s.gender === 'F').length;

  const subjectStatus = useMemo(() => {
    if (!filters.classId || !filters.examTypeId || filteredStudents.length === 0) {
      return { pending: filteredSubjectsPool, completed: [] };
    }
    
    const totalInContext = filteredStudents.length;
    const pending: Subject[] = [];
    const completed: Subject[] = [];

    filteredSubjectsPool.forEach(subj => {
      const marksForSubjectInContext = grades.filter(g => 
        g.subjectId === subj.id && 
        g.assignment === filters.examTypeId &&
        g.classId === filters.classId
      ).length;

      if (marksForSubjectInContext >= totalInContext) {
        completed.push(subj);
      } else {
        pending.push(subj);
      }
    });

    return { pending, completed };
  }, [filteredSubjectsPool, grades, filters.classId, filters.examTypeId, filteredStudents]);

  const studentsWithSubjectGradeMap = useMemo(() => {
    if (!filters.subjectId || !filters.examTypeId) return new Map<string, Grade>();
    const mapping = new Map<string, Grade>();
    grades
      .filter(g => 
        g.subjectId === filters.subjectId && 
        g.assignment === filters.examTypeId &&
        g.classId === filters.classId
      )
      .forEach(g => mapping.set(g.studentId, g));
    return mapping;
  }, [grades, filters.subjectId, filters.examTypeId, filters.classId]);

  const { pendingForSubject, completedForSubject } = useMemo(() => {
    const pending: Student[] = [];
    const completed: (Student & { grade?: Grade })[] = [];

    filteredStudents.forEach(s => {
      const existingGrade = studentsWithSubjectGradeMap.get(s.id);
      if (existingGrade) {
        completed.push({ ...s, grade: existingGrade });
      } else {
        pending.push(s);
      }
    });

    return { pendingForSubject: pending, completedForSubject: completed };
  }, [filteredStudents, studentsWithSubjectGradeMap]);

  const handleSaveBySubject = async () => {
    if (!filters.subjectId || !filters.examTypeId) return;
    const allStudents = [...pendingForSubject, ...completedForSubject];
    const targets = allStudents.filter(s => subjectBuffer[s.id] !== undefined && subjectBuffer[s.id] !== "");
    if (targets.length === 0) return;

    setIsSaving(true);
    try {
      await Promise.all(targets.map(s => {
        const score = subjectBuffer[s.id];
        const existingGrade = studentsWithSubjectGradeMap.get(s.id);
        return addGrade({
          studentId: s.id,
          subjectId: filters.subjectId,
          score: score === "-" ? 0 : parseFloat(score) || 0,
          isAbsent: score === "-",
          assignment: filters.examTypeId,
          date: new Date().toISOString().split('T')[0],
          classId: filters.classId,
          streamId: filters.streamId,
          academicYearId: filters.yearId
        }, existingGrade?.id);
      }));
      setSubjectBuffer({});
      toast({ title: "Mafanikio", description: "Alama zimehifadhiwa." });
    } catch (e) {
      console.error("Failed to save grades:", e);
      toast({ variant: "destructive", title: "Hitilafu", description: "Imeshindwa kuhifadhi." });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500 max-w-5xl mx-auto pb-20 px-2">
      <div className="text-center md:text-left space-y-1">
        <h1 className="text-xl font-black text-primary font-headline uppercase tracking-tighter">Weka Alama za Masomo</h1>
        <p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest">Mfumo wa Kitaaluma - HKDC</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 bg-white/50 p-2 rounded-xl border border-primary/20 shadow-sm">
        <FilterBox label="DARASA" value={filters.classId} onChange={(v) => setFilters({...filters, classId: v, streamId: "", subjectId: "", studentId: "", examTypeId: ""})}>
          {classes.map(c => <SelectItem key={c.id} value={c.id} className="font-bold uppercase text-[11px]">{c.name}</SelectItem>)}
        </FilterBox>
        <FilterBox label="MKONDO" value={filters.streamId} onChange={(v) => setFilters({...filters, streamId: v, subjectId: "", studentId: ""})}>
          {filteredStreams.map(s => <SelectItem key={s.id} value={s.id} className="font-bold uppercase text-[11px]">{s.name}</SelectItem>)}
        </FilterBox>
        <FilterBox label="MWAKA" value={filters.yearId} onChange={(v) => setFilters({...filters, yearId: v, subjectId: "", studentId: ""})}>
          {academicYears.map(y => <SelectItem key={y.id} value={y.id} className="font-bold uppercase text-[11px]">{y.year}</SelectItem>)}
        </FilterBox>
        <FilterBox label="MTIHANI" value={filters.examTypeId} onChange={(v) => setFilters({...filters, examTypeId: v, subjectId: "", studentId: ""})}>
          {filteredExamTypes.map(e => <SelectItem key={e.id} value={e.id} className="font-bold uppercase text-[11px]">{e.name}</SelectItem>)}
        </FilterBox>
      </div>

      {filters.classId && (
        <div className="grid grid-cols-3 gap-2 no-print">
          <MiniStat label="WANAFUNZI" value={filteredStudents.length.toString()} icon={<Users className="h-3 w-3" />} color="text-blue-600" />
          <MiniStat label="WAVULANA (ME)" value={contextBoys.toString()} icon={<UserCheck className="h-3 w-3" />} color="text-indigo-600" />
          <MiniStat label="WASICHANA (KE)" value={contextGirls.toString()} icon={<UserCheck className="h-3 w-3" />} color="text-pink-600" />
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-white border-2 border-primary/20 h-14 p-1 rounded-2xl mb-4 shadow-md">
          <TabsTrigger value="by-subject" className="rounded-xl font-black uppercase text-[10px] tracking-widest data-[state=active]:bg-primary data-[state=active]:text-white"><BookOpen className="h-4 w-4 mr-2" /> Kwa Somo</TabsTrigger>
          <TabsTrigger value="by-student" className="rounded-xl font-black uppercase text-[10px] tracking-widest data-[state=active]:bg-primary data-[state=active]:text-white"><User className="h-4 w-4 mr-2" /> Kwa Mwanafunzi</TabsTrigger>
        </TabsList>

        <TabsContent value="by-subject" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="md:col-span-1 border border-primary/20 rounded-xl overflow-hidden bg-white shadow-lg">
              <CardHeader className="bg-[#bae6fd] py-3 border-b border-primary/20"><CardTitle className="text-primary font-black uppercase text-[11px] tracking-widest flex items-center gap-2"><Layers className="h-4 w-4" /> Chagua Somo</CardTitle></CardHeader>
              <CardContent className="p-4 space-y-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-black ml-2 tracking-widest flex items-center gap-1.5"><BookOpen className="h-3 w-3" /> SOMO</label>
                  <Select value={filters.subjectId} onValueChange={(v) => setFilters({...filters, subjectId: v})}>
                    <SelectTrigger className="h-12 bg-white border-primary/30 rounded-xl font-bold text-black"><SelectValue placeholder="--- CHAGUA SOMO ---" /></SelectTrigger>
                    <SelectContent className="bg-white border-2 border-primary/20 rounded-xl">
                      {subjectStatus.pending.map(s => (<SelectItem key={s.id} value={s.id} className="font-bold uppercase text-[11px]">{s.name}</SelectItem>))}
                    </SelectContent>
                  </Select>
                </div>
                {subjectStatus.completed.length > 0 && (
                  <div className="pt-2 border-t border-primary/10">
                    <p className="text-[9px] font-black uppercase text-primary/40 mb-3">KALI-KAMILIKA (100%)</p>
                    <div className="space-y-2 max-h-[300px] overflow-auto pr-1">
                      {subjectStatus.completed.map(s => (
                        <div key={s.id} className={cn("flex items-center justify-between p-3 rounded-xl border", filters.subjectId === s.id ? "bg-primary text-white" : "bg-[#f0f9ff] text-primary")}>
                          <p className="text-[10px] font-black uppercase">{s.name}</p>
                          <Button size="icon" variant="ghost" onClick={() => setFilters({...filters, subjectId: s.id})} className="h-7 w-7 text-inherit"><Pencil className="h-3.5 w-3.5" /></Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="md:col-span-2 border border-primary/20 rounded-xl overflow-hidden bg-white shadow-xl flex flex-col">
              <CardHeader className="bg-[#bae6fd] py-3 flex flex-row items-center justify-between border-b border-primary/20">
                <CardTitle className="text-primary font-black uppercase text-[11px] tracking-widest flex items-center gap-2"><Users className="h-4 w-4" /> {filters.subjectId ? filteredSubjectsPool.find(s => s.id === filters.subjectId)?.name : 'Jedwali la Alama'}</CardTitle>
                <Badge className="bg-primary/10 text-primary border-primary/20 font-black text-[9px] uppercase">{pendingForSubject.length} Pending</Badge>
              </CardHeader>
              {!filters.subjectId ? (
                <CardContent className="flex-1 py-20 text-center space-y-4 bg-[#f0f9ff]/30"><BookOpen className="h-16 w-16 text-primary/20 mx-auto animate-pulse" /><div className="space-y-1"><h3 className="text-primary font-black uppercase text-sm">Chagua Somo</h3><p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest">Chagua somo kutoka pembeni kuanza.</p></div></CardContent>
              ) : (
                <CardContent className="p-0 flex-1 flex flex-col">
                  <div className="p-3 bg-white border-b border-primary/10"><div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40" /><Input placeholder="Tafuta mwanafunzi..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 h-10 bg-[#f0f9ff] border-primary/20 rounded-xl font-bold text-primary text-xs" /></div></div>
                  <div className="overflow-auto max-h-[500px]">
                    <Table>
                      <TableHeader className="bg-[#f0f9ff] sticky top-0 z-10"><TableRow><TableHead className="w-12 text-center text-primary font-black text-[10px] uppercase">#</TableHead><TableHead className="text-left text-primary font-black text-[10px] uppercase">Mwanafunzi</TableHead><TableHead className="w-24 text-center text-primary font-black text-[10px] uppercase">Alama</TableHead><TableHead className="w-16 text-center text-primary font-black text-[10px] uppercase">Grade</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {pendingForSubject.map((s, idx) => {
                          const val = subjectBuffer[s.id] || "";
                          const grade = calculateGrade(val);
                          return (
                            <TableRow key={s.id} className={cn("h-12", idx % 2 === 0 ? "bg-white" : "bg-[#ecfeff]")}>
                              <TableCell className="text-center font-black text-primary/40 text-[11px]">{idx + 1}</TableCell>
                              <TableCell className="py-1"><p className="font-black text-primary text-[11px] uppercase truncate">{s.name}</p></TableCell>
                              <TableCell className="py-1 px-2"><Input value={val} onChange={(e) => setSubjectBuffer({...subjectBuffer, [s.id]: e.target.value})} placeholder="0-100" className="h-9 text-center font-black text-xs bg-white/50 border-primary/30 rounded-lg" /></TableCell>
                              <TableCell className="text-center"><span className={cn("font-black text-xs", grade === "A" ? "text-green-600" : grade === "ABS" ? "text-red-600" : "text-primary")}>{grade}</span></TableCell>
                            </TableRow>
                          );
                        })}
                        {completedForSubject.length > 0 && (
                          <TableRow className="bg-green-50/50"><TableCell colSpan={4} className="py-2 text-center text-[10px] font-black text-green-700 uppercase tracking-widest flex items-center justify-center gap-2">{systemSettings.canEditResults ? <Edit2 className="h-3 w-3" /> : <Lock className="h-3 w-3" />} ALAMA ZILIZOHIFADHIWA ({completedForSubject.length})</TableCell></TableRow>
                        )}
                        {completedForSubject.map((s) => {
                          const existingScore = s.grade?.isAbsent ? "-" : s.grade?.score.toString() || "";
                          const val = subjectBuffer[s.id] !== undefined ? subjectBuffer[s.id] : existingScore;
                          const grade = calculateGrade(val);
                          return (
                            <TableRow key={s.id} className="bg-green-50/20 border-b border-green-100">
                              <TableCell className="text-center text-green-600"><Check className="h-3 w-3 mx-auto" /></TableCell>
                              <TableCell className="py-1 font-bold text-green-800 text-[11px] uppercase">{s.name}</TableCell>
                              <TableCell className="py-1 px-2"><Input value={val} onChange={(e) => setSubjectBuffer({...subjectBuffer, [s.id]: e.target.value})} className="h-9 text-center font-black text-xs border-green-300 rounded-lg bg-white" disabled={!systemSettings.canEditResults} /></TableCell>
                              <TableCell className="text-center font-black text-xs">{grade}</TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                  <div className="p-4 bg-[#f0f9ff] border-t border-primary/20 flex items-center justify-between">
                    <div className="flex flex-col"><span className="text-[8px] font-black text-primary/40 uppercase">TAYARI KUHIFADHI</span><span className="text-sm font-black text-primary">{Object.keys(subjectBuffer).length}</span></div>
                    <Button onClick={handleSaveBySubject} disabled={isSaving || Object.keys(subjectBuffer).length === 0} className="h-12 bg-primary text-white font-black uppercase text-[11px] tracking-widest rounded-xl px-10"><Save className="h-4 w-4 mr-2" /> Hifadhi Alama</Button>
                  </div>
                </CardContent>
              )}
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function MiniStat({ label, value, icon, color }: { label: string, value: string, icon: React.ReactNode, color: string }) {
  return (<div className="bg-white p-2 rounded-xl border border-primary/10 flex items-center gap-2 shadow-sm"><div className={cn("p-1.5 rounded-lg bg-primary/5", color)}>{icon}</div><div><p className="text-[7px] font-black text-primary/40 uppercase leading-none">{label}</p><p className={cn("text-xs font-black", color)}>{value}</p></div></div>);
}

function FilterBox({ label, value, onChange, children }: { label: string, value: string, onChange: (v: string) => void, children: React.ReactNode }) {
  const iconMap: any = { "DARASA": <GraduationCap className="h-3 w-3" />, "MKONDO": <Layers className="h-3 w-3" />, "MWAKA": <CalendarDays className="h-3 w-3" />, "MTIHANI": <FileText className="h-3 w-3" /> };
  return (
    <div className="space-y-1">
      <label className="text-[10px] font-black uppercase text-black ml-2 tracking-widest flex items-center gap-1.5">{iconMap[label] || <FileText className="h-3 w-3" />} {label}</label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-10 bg-white border-primary/30 font-bold text-black text-[13px] rounded-xl shadow-sm"><SelectValue placeholder={label} /></SelectTrigger>
        <SelectContent className="bg-white border-2 border-primary/20 rounded-xl">{children}</SelectContent>
      </Select>
    </div>
  );
}
