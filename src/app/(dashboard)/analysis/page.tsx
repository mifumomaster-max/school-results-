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
  TrendingUp, 
  Users, 
  Activity,
  Trophy,
  User,
  PieChart,
  BarChart3,
  Printer,
  GraduationCap,
  Layers,
  CalendarDays,
  FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const GRADES_LIST = ["A", "B", "C", "D", "E"];
const APP_LOGO = "https://i.imgur.com/WVxJtuq.jpeg";

export default function AnalysisPage() {
  const { 
    students, 
    subjects, 
    classes, 
    streams, 
    academicYears, 
    examTypes, 
    grades, 
    globalGrading 
  } = useTracker();

  const [filters, setFilters] = useState({
    classId: "",
    streamId: "",
    yearId: "",
    examTypeId: ""
  });

  const getStudentGrade = (avg: number) => {
    if (avg >= globalGrading.A.min) return "A";
    if (avg >= globalGrading.B.min) return "B";
    if (avg >= globalGrading.C.min) return "C";
    if (avg >= globalGrading.D.min) return "D";
    return "E";
  };

  const analysis = useMemo(() => {
    if (!filters.classId || !filters.examTypeId) return null;

    const contextStudents = students.filter(s => 
      s.classId === filters.classId &&
      (!filters.streamId || s.streamId === filters.streamId) &&
      (!filters.yearId || s.academicYearId === filters.yearId)
    );

    if (contextStudents.length === 0) return null;

    const examGrades = grades.filter(g => g.assignment === filters.examTypeId);

    const studentRecords = contextStudents.map(student => {
      const studentMarks = examGrades.filter(g => g.studentId === student.id);
      const total = studentMarks.reduce((acc, curr) => acc + curr.score, 0);
      const tookExam = studentMarks.length > 0;
      const average = tookExam ? parseFloat((total / subjects.length).toFixed(1)) : 0;
      const studentGrade = getStudentGrade(average);
      
      return {
        ...student,
        total,
        average,
        studentGrade,
        tookExam,
        isAbsent: studentMarks.every(m => m.isAbsent) && tookExam
      };
    });

    const sortedStudents = [...studentRecords].sort((a, b) => b.average - a.average);
    const topStudent = sortedStudents[0];
    const bottomStudent = sortedStudents[sortedStudents.length - 1];
    
    const overallTotalAvg = studentRecords.reduce((acc, s) => acc + s.average, 0) / studentRecords.length;

    const genderStats: Record<string, any> = {
      Female: { A: 0, B: 0, C: 0, D: 0, E: 0, ABS: 0, total: 0 },
      Male: { A: 0, B: 0, C: 0, D: 0, E: 0, ABS: 0, total: 0 }
    };

    studentRecords.forEach(s => {
      const g = s.gender === 'F' ? 'Female' : 'Male';
      genderStats[g].total++;
      if (!s.tookExam) genderStats[g].ABS++;
      else genderStats[g][s.studentGrade as keyof typeof genderStats['Female']]++;
    });

    const subjectStats = subjects.map(subj => {
      const subjGrades = examGrades.filter(g => g.subjectId === subj.id && contextStudents.some(s => s.id === g.studentId));
      const avg = subjGrades.length > 0 ? (subjGrades.reduce((acc, g) => acc + g.score, 0) / subjGrades.length) : 0;
      
      const counts = { A: 0, B: 0, C: 0, D: 0, F: 0 };
      subjGrades.forEach(g => {
        if (g.score >= globalGrading.A.min) counts.A++;
        else if (g.score >= globalGrading.B.min) counts.B++;
        else if (g.score >= globalGrading.C.min) counts.C++;
        else if (g.score >= globalGrading.D.min) counts.D++;
        else counts.F++;
      });

      const passed = counts.A + counts.B + counts.C + counts.D;
      const failed = counts.F;

      return {
        name: subj.name,
        average: parseFloat(avg.toFixed(1)),
        ...counts,
        passed,
        failed
      };
    }).sort((a, b) => b.average - a.average);

    const bestSubj = subjectStats[subjectStats.length - 1];
    const needsAttentionSubj = subjectStats[0];

    const top10 = sortedStudents.slice(0, 10);
    const bottom10 = [...sortedStudents].reverse().slice(0, 10);
    const top5Female = sortedStudents.filter(s => s.gender === 'F').slice(0, 5);
    const top5Male = sortedStudents.filter(s => s.gender === 'M').slice(0, 5);

    return {
      totalStudents: contextStudents.length,
      tookExam: studentRecords.filter(s => s.tookExam).length,
      absentCount: studentRecords.filter(s => !s.tookExam).length,
      classAverage: overallTotalAvg.toFixed(1),
      topStudent,
      bottomStudent,
      genderStats,
      subjectStats,
      bestSubj,
      needsAttentionSubj,
      top10,
      bottom10,
      top5Female,
      top5Male
    };
  }, [students, subjects, grades, filters, globalGrading]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500 max-w-6xl mx-auto px-2 relative">
      <style jsx global>{`
        @media print {
          header, nav, [data-sidebar="trigger"], aside, .sidebar-trigger, .no-print, .print-hidden, footer, button, .filters-container {
            display: none !important;
          }
          body, html { background: white !important; color: black !important; margin: 0 !important; padding: 0 !important; }
          .main-content, .SidebarProvider, main { display: block !important; width: 100% !important; margin: 0 !important; padding: 0 !important; position: static !important; }
          
          .analysis-header {
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            justify-content: center !important;
            text-align: center !important;
            width: 100% !important;
            margin-bottom: 20px !important;
          }
          
          .print-logo { width: 80px !important; height: 80px !important; margin-bottom: 10px !important; display: block !important; border-radius: 9999px !important; }

          .Card { border: 1.5px solid #000 !important; box-shadow: none !important; border-radius: 0 !important; margin-bottom: 15px !important; page-break-inside: avoid; }
          table { width: 100% !important; border-collapse: collapse !important; }
          th { background-color: #f3f4f6 !important; color: #000 !important; border: 1.5px solid #000 !important; font-size: 8pt !important; padding: 4px !important; -webkit-print-color-adjust: exact; text-align: center !important; }
          td { border: 1.5px solid #000 !important; font-size: 8pt !important; padding: 4px !important; color: #000 !important; text-align: center !important; }
          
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

      <div className="text-center space-y-1 no-print">
        <h1 className="text-2xl font-black text-primary font-headline uppercase tracking-tighter">Academic Performance Analytics</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 bg-white/50 p-2 rounded-xl border border-primary/20 shadow-sm no-print filters-container">
        <FilterBox label="DARASA" value={filters.classId} onChange={(v) => setFilters({...filters, classId: v})} options={classes} />
        <FilterBox label="MKONDO" value={filters.streamId} onChange={(v) => setFilters({...filters, streamId: v})} options={streams} />
        <FilterBox label="MWAKA" value={filters.yearId} onChange={(v) => setFilters({...filters, yearId: v})} options={academicYears} />
        <FilterBox label="MTIHANI" value={filters.examTypeId} onChange={(v) => setFilters({...filters, examTypeId: v})} options={examTypes} />
      </div>
      
      {analysis && (
        <div className="flex justify-end px-2 no-print">
          <Button 
            type="button"
            onClick={handlePrint}
            className="h-12 bg-primary text-white font-black uppercase text-[10px] tracking-widest px-6 rounded-xl shadow-lg hover:bg-primary/90 transition-all active:scale-95 flex items-center gap-2"
          >
            <Printer className="h-4 w-4" /> Print Analysis Report
          </Button>
        </div>
      )}

      <img src={APP_LOGO} className="watermark hidden print:block" alt="Watermark" referrerPolicy="no-referrer" />

      <div className="hidden print:block analysis-header border-b-4 border-black pb-6">
        <img src={APP_LOGO} className="print-logo object-cover border-4 border-black mx-auto" alt="Logo" referrerPolicy="no-referrer" />
        <h1 className="text-2xl font-black text-black uppercase tracking-tight mb-1 text-center">THE HITLERS KIDSZONE DAYCARE CENTER (HKDC)</h1>
        <h2 className="text-sm font-bold text-black uppercase tracking-[0.3em] border-y border-black py-1.5 inline-block px-12 mb-6 text-center">Academic Analysis Report</h2>
        <div className="flex flex-wrap justify-center gap-x-10 gap-y-3 max-w-4xl mx-auto font-black text-[11px] uppercase pt-2 text-black">
          <div className="flex items-center gap-2"><span className="opacity-60 italic">CLASS:</span> <span className="border-b-2 border-black min-w-[80px] text-center">{classes.find(c => c.id === filters.classId)?.name || "__________"}</span></div>
          <div className="flex items-center gap-2"><span className="opacity-60 italic">MKONDO:</span> <span className="border-b-2 border-black min-w-[80px] text-center">{streams.find(s => s.id === filters.streamId)?.name || "__________"}</span></div>
          <div className="flex items-center gap-2"><span className="opacity-60 italic">MWAKA:</span> <span className="border-b-2 border-black min-w-[80px] text-center">{academicYears.find(y => y.id === filters.yearId)?.year || "__________"}</span></div>
          <div className="flex items-center gap-2"><span className="opacity-60 italic">MTIHANI:</span> <span className="border-b-2 border-black min-w-[120px] text-center">{examTypes.find(e => e.id === filters.examTypeId)?.name || "__________"}</span></div>
        </div>
      </div>

      {!analysis ? (
        <div className="py-32 text-center space-y-4 bg-white/30 rounded-[3rem] border-4 border-dashed border-primary/10 no-print">
          <PieChart className="h-16 w-16 text-primary/20 mx-auto animate-pulse" />
          <div className="space-y-1">
            <h3 className="text-primary font-black uppercase text-sm">Waiting for Analysis Data</h3>
            <p className="text-[10px] font-bold text-primary/40 uppercase tracking-widest max-w-xs mx-auto">Please select a class and exam type to generate the report dashboard.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-bottom-4 duration-700">
          <AnalysisTableCard title="PERFORMANCE SUMMARY" icon={<Activity className="h-4 w-4" />}>
            <table className="w-full border-collapse">
              <tbody className="divide-y divide-primary/10">
                <SummaryRow label="Total Students" value={analysis.totalStudents} />
                <SummaryRow label="Took Exam" value={analysis.tookExam} />
                <SummaryRow label="Absent" value={analysis.absentCount} />
                <SummaryRow label="Class Average" value={`${analysis.classAverage}%`} />
                <SummaryRow label="Top Student" value={analysis.topStudent?.name} highlight />
                <SummaryRow label="Bottom Student" value={analysis.bottomStudent?.name} />
              </tbody>
            </table>
          </AnalysisTableCard>

          <AnalysisTableCard title="GRADES BY GENDER" icon={<Users className="h-4 w-4" />}>
            <table className="w-full border-collapse text-[10px] text-center">
              <thead className="bg-[#f3f4f6] font-black text-black"><tr className="divide-x divide-black/10"><th className="p-2 text-left">Gender</th>{GRADES_LIST.map(g => <th key={g} className="p-2">{g}</th>)}<th className="p-2">ABS</th><th className="p-2">Total</th></tr></thead>
              <tbody className="divide-y divide-black/10">
                <GenderRow label="Female" data={analysis.genderStats.Female} />
                <GenderRow label="Male" data={analysis.genderStats.Male} />
                <tr className="font-black bg-[#f3f4f6] text-black divide-x divide-black/10"><td className="p-2 text-left">Total</td>{GRADES_LIST.map(g => <td key={g} className="p-2">{analysis.genderStats.Female[g] + analysis.genderStats.Male[g]}</td>)}<td className="p-2">{analysis.genderStats.Female.ABS + analysis.genderStats.Male.ABS}</td><td className="p-2">{analysis.totalStudents}</td></tr>
              </tbody>
            </table>
          </AnalysisTableCard>

          <div className="md:col-span-2">
            <AnalysisTableCard title="SUBJECT PERFORMANCE SUCCESS" icon={<Trophy className="h-4 w-4" />}>
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-primary/10">
                <div className="p-4 flex items-center justify-between"><span className="text-[10px] font-black text-green-700 uppercase">Best Performing Subject</span><span className="text-sm font-black text-primary uppercase">{analysis.bestSubj.name} ({analysis.bestSubj.average}%)</span></div>
                <div className="p-4 flex items-center justify-between"><span className="text-[10px] font-black text-red-600 uppercase">Subject Needs Attention</span><span className="text-sm font-black text-primary uppercase">{analysis.needsAttentionSubj.name} ({analysis.needsAttentionSubj.average}%)</span></div>
              </div>
            </AnalysisTableCard>
          </div>

          <div className="md:col-span-2">
            <AnalysisTableCard title="SUBJECT PERFORMANCE EVALUATION" icon={<BarChart3 className="h-4 w-4" />}>
              <table className="w-full border-collapse text-[10px] text-center">
                <thead className="bg-[#f3f4f6] font-black text-black"><tr className="divide-x divide-black/10"><th className="p-2 w-12">Rank</th><th className="p-2 text-left">Subject</th><th className="p-2">Average</th><th className="p-2">A</th><th className="p-2">B</th><th className="p-2">C</th><th className="p-2">D</th><th className="p-2">F</th><th className="p-2">Passed</th><th className="p-2">Failed</th></tr></thead>
                <tbody className="divide-y divide-black/10">
                  {analysis.subjectStats.map((s, idx) => (
                    <tr key={s.name} className={cn("divide-x divide-black/10", idx % 2 === 0 ? "bg-white" : "bg-primary/5")}>
                      <td className="p-2 font-black">{idx + 1}</td><td className="p-2 text-left font-bold uppercase">{s.name}</td><td className="p-2 font-black text-primary">{s.average}</td><td className="p-2">{s.A}</td><td className="p-2">{s.B}</td><td className="p-2">{s.C}</td><td className="p-2">{s.D}</td><td className="p-2">{s.F}</td><td className="p-2 font-black text-green-700">{s.passed}</td><td className="p-2 font-black text-red-600">{s.failed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </AnalysisTableCard>
          </div>

          <AnalysisTableCard title="TOP 10 STUDENTS" icon={<Trophy className="h-4 w-4 text-yellow-600" />}><RankedList students={analysis.top10} /></AnalysisTableCard>
          <AnalysisTableCard title="BOTTOM 10 STUDENTS" icon={<Activity className="h-4 w-4 text-red-600" />}><RankedList students={analysis.bottom10} /></AnalysisTableCard>
          <AnalysisTableCard title="TOP 5 FEMALE STUDENTS" icon={<User className="h-4 w-4 text-pink-600" />}><RankedList students={analysis.top5Female} /></AnalysisTableCard>
          <AnalysisTableCard title="TOP 5 MALE STUDENTS" icon={<User className="h-4 w-4 text-blue-600" />}><RankedList students={analysis.top5Male} /></AnalysisTableCard>
        </div>
      )}
    </div>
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
        <SelectTrigger className="h-10 bg-white border-primary/30 font-bold text-black text-[13px] rounded-xl shadow-sm"><SelectValue placeholder={label} /></SelectTrigger>
        <SelectContent className="bg-white border-2 border-primary/20 rounded-xl">
          {options.map((o: any) => <SelectItem key={o.id} value={o.id} className="text-[13px] font-bold uppercase text-black">{o.name || o.year}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}

function AnalysisTableCard({ title, icon, children }: { title: string, icon: React.ReactNode, children: React.ReactNode }) {
  return (
    <Card className="border-4 border-primary/20 bg-white rounded-3xl overflow-hidden shadow-xl Card">
      <div className="bg-[#bae6fd] px-6 py-3 border-b border-primary/20 flex items-center gap-3 no-print">
        <div className="p-1.5 bg-white rounded-lg text-[#0369a1] shadow-sm">{icon}</div>
        <h3 className="text-[11px] font-black text-[#0369a1] tracking-widest uppercase">{title}</h3>
      </div>
      <div className="hidden print:block bg-gray-50 px-4 py-2 border-b border-black"><h3 className="text-[10px] font-black text-black uppercase">{title}</h3></div>
      <CardContent className="p-0">{children}</CardContent>
    </Card>
  );
}

function SummaryRow({ label, value, highlight }: { label: string, value: any, highlight?: boolean }) {
  return (
    <tr className={cn(highlight && "bg-primary/5")}>
      <td className="p-3 text-[10px] font-bold text-primary/60 uppercase">{label}</td>
      <td className="p-3 text-[11px] font-black text-primary text-right uppercase">{value}</td>
    </tr>
  );
}

function GenderRow({ label, data }: { label: string, data: any }) {
  return (
    <tr className="divide-x divide-black/10">
      <td className="p-2 text-left font-bold">{label}</td>
      {GRADES_LIST.map(g => <td key={g} className="p-2">{data[g]}</td>)}
      <td className="p-2">{data.ABS}</td>
      <td className="p-2 font-black">{data.total}</td>
    </tr>
  );
}

function RankedList({ students }: { students: any[] }) {
  return (
    <table className="w-full border-collapse text-[10px]">
      <thead className="bg-[#f3f4f6] font-black uppercase text-[9px] tracking-widest text-black text-left"><tr className="divide-x divide-black/10"><th className="p-2 w-10 text-center">#</th><th className="p-2">Student Name</th><th className="p-2 text-right">Avg %</th></tr></thead>
      <tbody className="divide-y divide-black/10">
        {students.map((s, idx) => (
          <tr key={s.id} className="divide-x divide-black/10 hover:bg-primary/5 transition-colors">
            <td className="p-2 font-black text-center text-primary/40">{idx + 1}</td>
            <td className="p-2 font-bold uppercase truncate">{s.name}</td>
            <td className="p-2 text-right font-black text-primary">{s.average}%</td>
          </tr>
        ))}
        {students.length === 0 && (<tr><td colSpan={3} className="p-10 text-center text-primary/20 font-black uppercase">No records</td></tr>)}
      </tbody>
    </table>
  );
}
