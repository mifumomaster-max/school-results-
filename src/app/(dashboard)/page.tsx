
"use client";

import { useState, useMemo } from "react";
import { useTracker } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { 
  Printer, 
  Copy, 
  TrendingUp, 
  Search, 
  Award,
  Trophy,
  Users as UsersIcon,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  Layers,
  CalendarDays,
  BellRing,
  BookOpen,
  UserCheck
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const APP_LOGO = "https://picsum.photos/seed/hkdc-logo/400/400";

const abbreviateSubject = (name: string) => {
  const custom: Record<string, string> = {
    "Mathematics": "MATH", "Science": "SCIE", "English": "ENGL", "Kiswahili": "KISW", "Social Studies": "SOC",
    "Civics": "CIV", "History": "HIST", "Geography": "GEOG", "Physics": "PHYS", "Chemistry": "CHEM", "Biology": "BIOL",
    "Religious Education": "RE", "Physical Education": "PE", "Vocational Skills": "VOC", "Fine Arts": "ART"
  };
  if (custom[name]) return custom[name];
  return name.length > 4 ? name.substring(0, 4).toUpperCase() : name.toUpperCase();
};

export default function SchoolResultsPage() {
  const { students, subjects, classes, streams, academicYears, examTypes, grades, globalGrading, systemSettings } = useTracker();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [showNames, setShowNames] = useState(true);
  const [filters, setFilters] = useState({ classId: "", streamId: "", yearId: "", examTypeId: "" });

  const getGrade = (score: number, isAbsent?: boolean) => {
    if (isAbsent) return "ABS";
    if (score >= globalGrading.A.min) return "A";
    if (score >= globalGrading.B.min) return "B";
    if (score >= globalGrading.C.min) return "C";
    if (score >= globalGrading.D.min) return "D";
    return "E";
  };

  const resultsData = useMemo(() => {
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
      const studentMarks: Record<string, { score: number; grade: string }> = {};
      let total = 0;
      
      subjects.forEach(subj => {
        const gradeRecord = examGrades.find(g => g.studentId === student.id && g.subjectId === subj.id);
        if (gradeRecord) {
          const score = gradeRecord.score;
          const grade = getGrade(score, gradeRecord.isAbsent);
          studentMarks[subj.id] = { score, grade };
          if (!gradeRecord.isAbsent) { 
            total += score; 
          }
        } else {
          studentMarks[subj.id] = { score: 0, grade: "-" };
        }
      });
      
      const divisor = subjects.length || 1;
      const average = parseFloat((total / divisor).toFixed(1));
      const overallGrade = getGrade(average);
      return { ...student, marks: studentMarks, total, average, overallGrade };
    });

    const sorted = records.sort((a, b) => b.average - a.average);
    
    let currentRank = 1;
    const finalRecords = sorted.map((r, idx) => {
      if (idx > 0 && r.average < sorted[idx - 1].average) {
        currentRank = idx + 1;
      }
      return { ...r, rank: currentRank };
    });

    return finalRecords;
  }, [students, subjects, grades, filters, globalGrading]);

  const filteredResults = resultsData.filter(r => {
    const term = search.toLowerCase();
    return showNames ? r.name.toLowerCase().includes(term) : (r.examNumber || "").toLowerCase().includes(term);
  });

  const handleCopyResults = () => {
    if (filteredResults.length === 0) return;
    const identityHeader = showNames ? "Name" : "Exam Number";
    const header = `${identityHeader}\t${subjects.map(s => s.name).join('\t')}\tTotal\tAvg\tGrade\tRank`;
    const rows = filteredResults.map(r => {
      const identity = showNames ? r.name : (r.examNumber || "Pending");
      const marks = subjects.map(s => `${r.marks[s.id].score}${r.marks[s.id].grade}`).join('\t');
      return `${identity}\t${marks}\t${r.total}\t${r.average}\t${r.overallGrade}\t${r.rank}`;
    }).join('\n');
    navigator.clipboard.writeText(`${header}\n${rows}`);
    toast({ title: "Results Copied", description: "List saved to clipboard." });
  };

  const handlePrint = () => { 
    window.focus();
    window.print();
  };

  const boysCount = students.filter(s => s.gender === 'M').length;
  const girlsCount = students.filter(s => s.gender === 'F').length;

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-7xl mx-auto pb-20 px-2 relative">
      <style jsx global>{`
        @media print {
          header, nav, [data-sidebar="trigger"], aside, .sidebar-trigger, .no-print, .print-hidden, .action-buttons, .filters-container, footer { display: none !important; }
          body, html { background: white !important; color: black !important; margin: 0 !important; padding: 0 !important; }
          main, .SidebarProvider, div { display: block !important; width: 100% !important; margin: 0 !important; padding: 0 !important; }
          
          .results-header {
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            justify-content: center !important;
            text-align: center !important;
            width: 100% !important;
            margin-bottom: 20px !important;
          }
          
          .print-logo-centered { 
            width: 90px !important; 
            height: 90px !important; 
            margin-bottom: 10px !important; 
            display: block !important; 
            border-radius: 9999px !important; 
            margin-left: auto !important; 
            margin-right: auto !important;
            object-fit: cover !important;
            border: 2px solid black !important;
          }

          .table-container { border: 1.5px solid #000 !important; box-shadow: none !important; border-radius: 0 !important; }
          table { width: 100% !important; border-collapse: collapse !important; }
          th { background-color: #f3f4f6 !important; color: #000 !important; border: 1.5px solid #000 !important; font-size: 7pt !important; padding: 4px !important; -webkit-print-color-adjust: exact; text-align: center !important; }
          td { border: 1.5px solid #000 !important; font-size: 7pt !important; padding: 4px !important; color: #000 !important; background-color: white !important; font-weight: 900 !important; text-transform: uppercase !important; }
          
          .watermark {
            position: fixed !important;
            top: 50% !important;
            left: 50% !important;
            transform: translate(-50%, -50%) !important;
            width: 500px !important;
            height: 500px !important;
            opacity: 0.05 !important;
            z-index: -1 !important;
            pointer-events: none !important;
            border-radius: 9999px !important;
            display: block !important;
          }
        }
      `}</style>

      {systemSettings.announcement && (
        <Card className="no-print bg-red-600 border-4 border-primary shadow-2xl rounded-2xl animate-in zoom-in duration-500 overflow-hidden">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="bg-white/20 p-2 rounded-xl"><BellRing className="h-6 w-6 text-white" /></div>
            <div className="flex-1">
              <p className="text-[10px] font-black text-white/80 uppercase tracking-widest mb-0.5">Taarifa ya Kitaaluma</p>
              <p className="text-sm font-black text-white uppercase leading-tight">{systemSettings.announcement}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Overview Statistics Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 no-print">
        <StatCard label="WANAFUNZI WOTE" value={students.length.toString()} icon={<UsersIcon className="h-6 w-6" />} color="text-blue-600" bg="bg-blue-50" />
        <StatCard label="WAVULANA (ME)" value={boysCount.toString()} icon={<UserCheck className="h-6 w-6" />} color="text-indigo-600" bg="bg-indigo-50" />
        <StatCard label="WASICHANA (KE)" value={girlsCount.toString()} icon={<UserCheck className="h-6 w-6" />} color="text-pink-600" bg="bg-pink-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-6 no-print">
          <Card className="border-4 border-primary/20 bg-card rounded-[2rem] shadow-xl overflow-hidden">
            <CardHeader className="bg-[#bae6fd] py-4 border-b-2 border-primary/20">
              <CardTitle className="text-primary font-black uppercase text-[11px] tracking-widest flex items-center gap-2">
                <BookOpen className="h-4 w-4" /> WALIMU & MASOMO
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {subjects.map((subj) => (
                <div key={subj.id} className="p-3 bg-white border-2 border-primary/10 rounded-2xl hover:border-primary/30 transition-all group">
                  <p className="text-[9px] font-black text-primary uppercase tracking-tighter mb-1">{subj.name}</p>
                  <p className="text-[11px] font-bold text-black uppercase group-hover:text-primary">
                    {subj.teacherName || "Hajapangwa"}
                  </p>
                </div>
              ))}
              {subjects.length === 0 && (
                <p className="text-[10px] font-bold text-primary/40 uppercase text-center py-10 italic">Hakuna masomo yaliyosajiliwa bado.</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 bg-white/50 p-2 rounded-xl border border-primary/20 shadow-sm no-print filters-container">
            <FilterBox label="DARASA" value={filters.classId} onChange={(v) => setFilters({...filters, classId: v})} options={classes} />
            <FilterBox label="MKONDO" value={filters.streamId} onChange={(v) => setFilters({...filters, streamId: v})} options={streams} />
            <FilterBox label="MWAKA" value={filters.yearId} onChange={(v) => setFilters({...filters, yearId: v})} options={academicYears} />
            <FilterBox label="MTIHANI" value={filters.examTypeId} onChange={(v) => setFilters({...filters, examTypeId: v})} options={examTypes} />
          </div>

          <div className="flex flex-col md:flex-row gap-3 no-print">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40" />
              <input placeholder={showNames ? "Tafuta jina..." : "Tafuta namba..."} className="w-full pl-11 h-12 bg-white border-2 border-primary/20 rounded-xl font-bold text-primary shadow-sm outline-none focus:border-primary/40 transition-all" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="flex gap-2">
              <Button type="button" onClick={() => setShowNames(!showNames)} variant="outline" className={cn("h-12 border-2 font-black uppercase text-[10px] tracking-widest px-4 rounded-xl transition-all shadow-md", showNames ? "border-primary/20 bg-white text-primary" : "bg-primary text-white border-primary")}>{showNames ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />} {showNames ? "Ficha Majina" : "Onyesha Majina"}</Button>
              <Button type="button" onClick={handleCopyResults} variant="outline" className="h-12 border-2 border-primary/20 bg-white text-primary font-black uppercase text-[10px] tracking-widest px-4 rounded-xl hover:bg-primary/5 shadow-md"><Copy className="h-4 w-4 mr-2" /> Nakili</Button>
              <Button type="button" onClick={handlePrint} className="h-12 bg-primary text-white font-black uppercase text-[10px] tracking-widest px-4 rounded-xl shadow-lg shadow-primary/20 active:scale-95 transition-all"><Printer className="h-4 w-4 mr-2" /> Print</Button>
            </div>
          </div>

          <Card className="border-4 border-primary/20 rounded-[2rem] overflow-hidden bg-[#ffffff] shadow-2xl table-container">
            <div className="hidden print:block results-header p-6 border-b-4 border-black mb-4">
              <img src={APP_LOGO} className="print-logo-centered" alt="Logo" referrerPolicy="no-referrer" crossOrigin="anonymous" loading="eager" />
              <h1 className="text-2xl font-black text-black uppercase tracking-tight mb-1 text-center">THE HITLERS KIDSZONE DAYCARE CENTER (HKDC)</h1>
              <h2 className="text-sm font-bold text-black uppercase tracking-[0.2em] border-y border-black py-1.5 inline-block px-10 text-center">Official Student Performance Report</h2>
              <div className="mt-4 flex flex-wrap justify-center gap-6 text-[11px] font-black uppercase text-black">
                <div><span className="opacity-60 italic">CLASS:</span> {classes.find(c => c.id === filters.classId)?.name || "N/A"}</div>
                <div><span className="opacity-60 italic">STREAM:</span> {streams.find(s => s.id === filters.streamId)?.name || "N/A"}</div>
                <div><span className="opacity-60 italic">YEAR:</span> {academicYears.find(y => y.id === filters.yearId)?.year || "N/A"}</div>
                <div><span className="opacity-60 italic">EXAM:</span> {examTypes.find(e => e.id === filters.examTypeId)?.name || "N/A"}</div>
              </div>
            </div>
            <CardContent className="p-0 overflow-auto bg-[#ffffff]">
              {filteredResults.length > 0 ? (
                <Table className="w-full border-collapse">
                  <TableHeader className="bg-[#bae6fd]">
                    <TableRow className="border-b-4 border-primary/20 h-12">
                      <TableHead className="w-10 text-center text-[#0369a1] font-black text-[9px] uppercase p-1">#</TableHead>
                      <TableHead className="w-48 text-left text-[#0369a1] font-black text-[9px] uppercase border-r-2 border-primary/10 p-1">{showNames ? "Student Name" : "Exam Number"}</TableHead>
                      {subjects.map(subj => (<TableHead key={subj.id} className="text-center text-[#0369a1] font-black text-[9px] uppercase border-r-2 border-primary/10 p-1 min-w-[45px]">{abbreviateSubject(subj.name)}</TableHead>))}
                      <TableHead className="w-16 text-center bg-primary/10 text-[#0369a1] font-black text-[9px] uppercase border-r-2 border-primary/10 p-1">Total</TableHead>
                      <TableHead className="w-14 text-center bg-primary/10 text-[#0369a1] font-black text-[9px] uppercase border-r-2 border-primary/10 p-1">Avg</TableHead>
                      <TableHead className="w-14 text-center bg-primary/10 text-[#0369a1] font-black text-[9px] uppercase border-r-2 border-primary/10 p-1">Grade</TableHead>
                      <TableHead className="w-14 text-center bg-primary text-white font-black text-[9px] uppercase p-1">Rank</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="bg-[#ffffff]">
                    {filteredResults.map((row, idx) => (
                      <TableRow key={row.id} className={cn("h-12 border-b-2 border-primary/5 bg-[#ffffff] hover:bg-primary/5 transition-colors")}>
                        <TableCell className="text-center font-black text-black text-[11px] p-1">{idx + 1}</TableCell>
                        <TableCell className="text-left py-1 px-3 border-r-2 border-primary/10"><p className="font-black text-black text-[11px] uppercase truncate">{showNames ? row.name : (row.examNumber || "Pending")}</p></TableCell>
                        {subjects.map(subj => { const mark = row.marks[subj.id]; return (<TableCell key={subj.id} className="text-center border-r-2 border-primary/10 p-1"><span className={cn("font-black text-[11px] text-black", mark.grade === "-" || mark.grade === "ABS" ? "text-black/30" : "text-black")}>{mark.grade === "-" || mark.grade === "ABS" ? mark.grade : `${mark.score}${mark.grade}`}</span></TableCell>); })}
                        <TableCell className="text-center font-black text-black text-[11px] bg-[#ffffff] border-r-2 border-primary/10 p-1">{row.total}</TableCell>
                        <TableCell className="text-center font-black text-black text-[11px] bg-[#ffffff] border-r-2 border-primary/10 p-1">{row.average}%</TableCell>
                        <TableCell className="text-center border-r-2 border-primary/10 bg-[#ffffff] p-1"><span className={cn("inline-flex items-center justify-center w-7 h-7 rounded-full font-black text-[10px]", row.overallGrade === "A" ? "bg-green-100 text-green-700" : row.overallGrade === "B" ? "bg-blue-100 text-blue-700" : row.overallGrade === "C" ? "bg-orange-100 text-orange-700" : row.overallGrade === "D" ? "bg-red-100 text-red-700" : row.overallGrade === "E" ? "bg-red-200 text-red-800" : "bg-gray-100")}>{row.overallGrade}</span></TableCell>
                        <TableCell className="text-center font-black text-black text-[12px] bg-[#ffffff] p-1"><div className="flex items-center justify-center gap-1">{row.rank <= 3 && <Trophy className={cn("h-3.5 w-3.5", row.rank === 1 ? "text-yellow-500" : row.rank === 2 ? "text-gray-400" : "text-amber-600")} />}{row.rank}</div></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="py-32 text-center space-y-4"><div className="bg-primary/5 w-20 h-20 rounded-[2.5rem] flex items-center justify-center mx-auto border-4 border-dashed border-primary/20"><TrendingUp className="h-10 w-10 text-primary/20" /></div><div className="space-y-1"><h3 className="text-primary font-black uppercase text-sm">Hakuna Matokeo Yaliyopakiwa</h3><p className="text-[10px] font-bold text-primary/40 uppercase tracking-widest max-w-xs mx-auto">Tafadhali chagua vigezo kuona rekodi.</p></div></div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <img src={APP_LOGO} className="watermark hidden print:block" alt="Watermark" referrerPolicy="no-referrer" crossOrigin="anonymous" />
    </div>
  );
}

function StatCard({ label, value, icon, color, bg }: { label: string, value: string, icon: React.ReactNode, color: string, bg: string }) {
  return (
    <Card className={cn("border-4 border-primary/10 rounded-3xl overflow-hidden shadow-lg", bg)}>
      <CardContent className="p-6 flex items-center gap-4">
        <div className={cn("p-4 rounded-2xl bg-white shadow-sm", color)}>{icon}</div>
        <div>
          <p className="text-[10px] font-black text-primary/60 uppercase tracking-widest">{label}</p>
          <p className={cn("text-2xl font-black", color)}>{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function FilterBox({ label, value, onChange, options }: any) {
  const iconMap: any = {
    "DARASA": <GraduationCap className="h-3 w-3" />,
    "MKONDO": <Layers className="h-3 w-3" />,
    "MWAKA": <CalendarDays className="h-3 w-3" />,
    "MTIHANI": <FileText className="h-3 w-3" />
  };
  return (
    <div className="space-y-1">
      <label className="text-[10px] font-black uppercase text-black ml-2 tracking-widest flex items-center gap-1.5">{iconMap[label]} {label}</label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-10 bg-white border-primary/30 font-bold text-black text-[13px] rounded-xl shadow-sm">
          <SelectValue placeholder={label} />
        </SelectTrigger>
        <SelectContent className="bg-white border-2 border-primary/20 rounded-xl">
          {options.map((o: any) => <SelectItem key={o.id} value={o.id} className="text-[13px] font-bold uppercase text-black">{o.name || o.year}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}
