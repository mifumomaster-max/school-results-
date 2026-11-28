
"use client";

import { useState, useMemo } from "react";
import { useTracker } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  MessageSquare, 
  Search, 
  Phone, 
  Send, 
  GraduationCap, 
  Layers, 
  CalendarDays, 
  FileText,
  AlertCircle,
  Check,
  CheckCheck
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const abbreviateSubject = (name: string) => {
  const custom: Record<string, string> = {
    "Mathematics": "HISABATI", "Science": "SAYANSI", "English": "KIINGEREZA", "Kiswahili": "KISWAHILI", "Social Studies": "MAARIFA YA JAMII",
    "Civics": "URAIA", "History": "HISTORIA", "Geography": "JIOGRAFIA"
  };
  if (custom[name]) return custom[name];
  return name.toUpperCase();
};

export default function MessagesPage() {
  const { 
    students, 
    subjects, 
    classes, 
    streams, 
    academicYears, 
    examTypes, 
    grades, 
    globalGrading,
    reportMetadata,
    updateStudent,
    incrementSentCount
  } = useTracker();
  
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ classId: "", streamId: "", yearId: "", examTypeId: "" });
  const [localPhones, setLocalPhones] = useState<Record<string, string>>({});

  const getGrade = (score: number, isAbsent?: boolean) => {
    if (isAbsent) return "ABS";
    if (score >= globalGrading.A.min) return "A";
    if (score >= globalGrading.B.min) return "B";
    if (score >= globalGrading.C.min) return "C";
    if (score >= globalGrading.D.min) return "D";
    return "E";
  };

  const studentsResults = useMemo(() => {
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

    const records = contextStudents.map(student => {
      const studentMarks: string[] = [];
      let total = 0;

      subjects.forEach(subj => {
        const g = examGrades.find(gr => gr.studentId === student.id && gr.subjectId === subj.id);
        if (g) {
          const grade = getGrade(g.score, g.isAbsent);
          studentMarks.push(`${abbreviateSubject(subj.name)}: ${g.isAbsent ? 'ABS' : g.score + '(' + grade + ')'}`);
          if (!g.isAbsent) {
            total += g.score;
          }
        }
      });

      const divisor = subjects.length || 1;
      const average = parseFloat((total / divisor).toFixed(1));
      const overallGrade = getGrade(average);

      const metadataKey = `${student.id}_${filters.examTypeId}`;
      const sentCount = reportMetadata[metadataKey]?.sentCount || 0;

      return {
        ...student,
        marksList: studentMarks,
        total,
        average,
        overallGrade,
        sentCount,
        hasData: studentMarks.length > 0
      };
    });

    const sorted = records.sort((a, b) => b.average - a.average);
    
    let currentRank = 1;
    return sorted.map((r, idx) => {
      if (idx > 0 && r.average < sorted[idx - 1].average) {
        currentRank = idx + 1;
      }
      return { ...r, rank: currentRank };
    });
  }, [students, subjects, grades, filters, globalGrading, reportMetadata]);

  const filteredList = studentsResults.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSendSMS = async (student: any) => {
    const phone = localPhones[student.id] || student.phoneNumber;
    if (!phone) {
      toast({ variant: "destructive", title: "Namba ya Simu", description: `Tafadhali weka namba ya simu kwa ajili ya ${student.name}` });
      return;
    }

    try {
      if (filters.examTypeId) {
        await incrementSentCount(student.id, filters.examTypeId);
      }

      const examName = examTypes.find(e => e.id === filters.examTypeId)?.name || "MTIHANI";
      
      const message = `THE HITLERS KIDSZONE DAYCARE CENTER.
Ndugu mzazi wa ${student.name.toUpperCase()}, haya hapa ni matokeo ya ${examName.toUpperCase()}.

ALAMA KWA MASOMO:
${student.marksList.join('\n')}

MUHTASARI WA UFAULU:
JUMLA: ${student.total}
WASTANI: ${student.average}%
DARAJA: ${student.overallGrade}
NAFASI: ${student.rank}/${studentsResults.length}

KUMBUKA: Akitaka kuangalia matokeo na ripoti kamili ya mwanae mtandaoni, atumie SERIAL NO hii: ${student.password || '---'} ili aingie kwenye mfumo letu kama mzazi.

Asante kwa ushirikiano wako.`;

      const url = `sms:${phone}?body=${encodeURIComponent(message)}`;
      window.location.href = url;

      if (localPhones[student.id]) {
        await updateStudent(student.id, { phoneNumber: localPhones[student.id] });
      }
    } catch (error) {
      console.error("Failed to send SMS or update student record:", error);
      toast({ variant: "destructive", title: "Kosa", description: "Imeshindwa kusasisha taarifa za SMS." });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-6xl mx-auto pb-20 px-2 md:px-4">
      <div className="text-center space-y-1">
        <h1 className="text-2xl font-black text-primary font-headline uppercase tracking-tighter">Ujumbe kwa Mzazi</h1>
        <p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest">Tuma matokeo rasmi kwa SMS moja kwa moja</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 bg-white/50 p-2 rounded-xl border border-primary/20 shadow-sm">
        <FilterBox label="DARASA" value={filters.classId} onChange={(v) => setFilters({...filters, classId: v})} options={classes} />
        <FilterBox label="MKONDO" value={filters.streamId} onChange={(v) => setFilters({...filters, streamId: v})} options={streams} />
        <FilterBox label="MWAKA" value={filters.yearId} onChange={(v) => setFilters({...filters, yearId: v})} options={academicYears} />
        <FilterBox label="MTIHANI" value={filters.examTypeId} onChange={(v) => setFilters({...filters, examTypeId: v})} options={examTypes} />
      </div>

      <div className="flex flex-col md:flex-row items-center justify-between gap-4 px-2">
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40" />
          <Input placeholder="Tafuta mwanafunzi..." value={search} onChange={(e) => setSearch(e.target.value)} className="h-12 md:h-10 pl-10 bg-white border-primary/30 rounded-xl font-bold text-primary text-sm" />
        </div>
        <div className="hidden md:flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-xl border border-primary/20">
          <MessageSquare className="h-4 w-4 text-primary" />
          <span className="text-[10px] font-black uppercase text-primary tracking-widest">Wanafunzi: {filteredList.length}</span>
        </div>
      </div>

      {filteredList.length === 0 ? (
        <div className="py-24 text-center space-y-4 bg-white/30 rounded-3xl border-4 border-dashed border-primary/10">
          <AlertCircle className="h-16 w-16 text-primary/10 mx-auto animate-pulse" />
          <div className="space-y-1"><h3 className="text-primary font-black uppercase text-sm">Hakuna Data</h3><p className="text-[10px] font-bold text-primary/40 uppercase tracking-widest">Tafadhali chagua vigezo kuona orodha.</p></div>
        </div>
      ) : (
        <>
          <div className="md:hidden space-y-4">
            {filteredList.map((student) => (
              <Card key={student.id} className="border-2 border-primary/20 bg-white rounded-2xl overflow-hidden shadow-md">
                <CardContent className="p-4 space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-black text-primary/40">#{student.rank}</span>
                        <h3 className="font-black text-primary text-sm uppercase">{student.name}</h3>
                        <SentTicks count={student.sentCount} />
                      </div>
                      <p className="text-[9px] font-bold text-primary/60 uppercase">Wastani: {student.average}% | Daraja: {student.overallGrade} | Nafasi: {student.rank}</p>
                    </div>
                    <span className={cn("font-black text-[8px] px-2 py-0.5 rounded-full border uppercase", student.hasData ? "bg-green-100 text-green-700 border-green-200" : "bg-red-100 text-red-700 border-red-200")}>{student.hasData ? "TAYARI" : "EMPTY"}</span>
                  </div>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[8px] font-black uppercase text-primary/40 ml-1">Namba ya Simu</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-primary/30" />
                        <Input value={localPhones[student.id] !== undefined ? localPhones[student.id] : (student.phoneNumber || "")} onChange={(e) => setLocalPhones({...localPhones, [student.id]: e.target.value})} placeholder="07XXXXXXXX" className="h-11 pl-10 text-xs font-bold bg-primary/5 border-primary/20 rounded-xl" />
                      </div>
                    </div>
                    <Button onClick={() => handleSendSMS(student)} disabled={!student.hasData} className="w-full h-14 bg-primary text-white font-black uppercase text-[11px] tracking-widest rounded-xl shadow-lg active:scale-95 transition-all flex items-center justify-center gap-3"><Send className="h-4 w-4" /> Tuma SMS</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="hidden md:block border-4 border-primary/20 bg-card rounded-[2.5rem] shadow-xl overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-auto max-h-[600px]">
                <Table>
                  <TableHeader className="bg-[#bae6fd] sticky top-0 z-10">
                    <TableRow className="h-12 border-b-2 border-primary/20">
                      <TableHead className="w-12 text-center text-primary font-black text-[10px] uppercase">Rank</TableHead>
                      <TableHead className="text-left text-primary font-black text-[10px] uppercase">Mwanafunzi</TableHead>
                      <TableHead className="w-48 text-left text-primary font-black text-[10px] uppercase">Namba ya Simu</TableHead>
                      <TableHead className="w-32 text-center text-primary font-black text-[10px] uppercase">Hali ya Data</TableHead>
                      <TableHead className="w-40 text-right text-primary font-black text-[10px] uppercase pr-6">Kitendo</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredList.map((student) => (
                      <TableRow key={student.id} className={cn("h-16 border-b border-primary/5 hover:bg-primary/5 transition-colors", !student.hasData && "opacity-60")}>
                        <TableCell className="text-center font-black text-primary/40 text-[11px]">{student.rank}</TableCell>
                        <TableCell className="py-2">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2"><p className="font-black text-primary text-[11px] uppercase">{student.name}</p><SentTicks count={student.sentCount} /></div>
                            <p className="text-[8px] font-bold text-primary/40 uppercase">Wastani: {student.average}% | Daraja: {student.overallGrade}</p>
                          </div>
                        </TableCell>
                        <TableCell className="py-2 px-2"><div className="relative"><Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-primary/30" /><Input value={localPhones[student.id] !== undefined ? localPhones[student.id] : (student.phoneNumber || "")} onChange={(e) => setLocalPhones({...localPhones, [student.id]: e.target.value})} placeholder="07XXXXXXXX" className="h-9 pl-8 text-[11px] font-bold bg-white/50 border-primary/20 rounded-lg" /></div></TableCell>
                        <TableCell className="text-center"><span className={cn("inline-flex items-center gap-1 font-black text-[8px] px-2 py-0.5 rounded-full border uppercase", student.hasData ? "bg-green-100 text-green-700 border-green-200" : "bg-red-100 text-red-700 border-red-200")}>{student.hasData ? "TAYARI" : "EMPTY"}</span></TableCell>
                        <TableCell className="text-right pr-6"><Button onClick={() => handleSendSMS(student)} disabled={!student.hasData} className="h-10 px-4 bg-primary text-white font-black uppercase text-[10px] tracking-widest rounded-xl shadow-lg hover:bg-primary/90 active:scale-95 transition-all flex items-center justify-center gap-2"><Send className="h-3 w-3" /> Tuma SMS</Button></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function SentTicks({ count }: { count?: number }) {
  if (!count || count === 0) return null;
  return (
    <div className="flex items-center gap-1 bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200 shadow-sm animate-in zoom-in-50 duration-300">
      {count === 1 ? <Check className="h-3 w-3 stroke-[3px]" /> : <CheckCheck className="h-3 w-3 stroke-[3px]" />}
      <span className="text-[8px] font-black uppercase tracking-tighter">{count === 1 ? "IMETUMWA" : `IMETUMWA MARA ${count}`}</span>
    </div>
  );
}

function FilterBox({ label, value, onChange, options }: any) {
  const iconMap: any = { "DARASA": <GraduationCap className="h-3 w-3" />, "MKONDO": <Layers className="h-3 w-3" />, "MWAKA": <CalendarDays className="h-3 w-3" />, "MTIHANI": <FileText className="h-3 w-3" /> };
  return (
    <div className="space-y-1">
      <label className="text-[10px] font-black uppercase text-black ml-2 tracking-widest flex items-center gap-1.5">{iconMap[label]} {label}</label>
      <Select value={value} onValueChange={onChange}><SelectTrigger className="h-12 md:h-10 bg-white border-primary/30 font-bold text-black text-[13px] rounded-xl shadow-sm"><SelectValue placeholder={label} /></SelectTrigger><SelectContent className="bg-white border-2 border-primary/20 rounded-xl">{options.map((o: any) => <SelectItem key={o.id} value={o.id} className="text-[13px] font-bold uppercase text-black">{o.name || o.year}</SelectItem>)}</SelectContent></Select>
    </div>
  );
}
