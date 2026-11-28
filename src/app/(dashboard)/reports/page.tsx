"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useTracker, ReportMetadata } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Printer, 
  FileText, 
  CheckCircle2, 
  GraduationCap, 
  Layers, 
  CalendarDays, 
  Loader2, 
  Edit3, 
  Save,
  Check
} from "lucide-react";
import { cn } from "@/lib/utils";

const APP_LOGO = "https://i.imgur.com/WVxJtuq.jpeg";

export default function ReportsPage() {
  const { 
    students, 
    subjects, 
    classes, 
    streams, 
    academicYears, 
    examTypes, 
    grades, 
    reportMetadata, 
    saveReportMetadata, 
    globalGrading,
    systemSettings
  } = useTracker();

  const [filters, setFilters] = useState({ classId: "", streamId: "", yearId: "", examTypeId: "" });
  const [activePrintId, setActivePrintId] = useState<string | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const getGrade = (score: number | null) => {
    if (score === null) return "-";
    if (score >= globalGrading.A.min) return "A";
    if (score >= globalGrading.B.min) return "B";
    if (score >= globalGrading.C.min) return "C";
    if (score >= globalGrading.D.min) return "D";
    return "F";
  };

  const getNextGrade = (current: string) => {
    const gradesList = ['A', 'B', 'C', 'D', 'E', 'F'];
    const index = gradesList.indexOf(current?.toUpperCase() || 'B');
    const nextIndex = (index + 1) % gradesList.length;
    return gradesList[nextIndex];
  };

  const contextStudents = useMemo(() => {
    if (!filters.classId) return [];
    return students.filter(s => 
      s.classId === filters.classId && 
      (!filters.streamId || s.streamId === filters.streamId) && 
      (!filters.yearId || s.academicYearId === filters.yearId)
    );
  }, [students, filters.classId, filters.streamId, filters.yearId]);

  const classRanking = useMemo(() => {
    if (!filters.classId || !filters.examTypeId) return [];
    const examGrades = grades.filter(g => 
      g.assignment === filters.examTypeId && 
      g.classId === filters.classId
    );
    
    const records = contextStudents.map(student => {
      const studentMarks = examGrades.filter(g => g.studentId === student.id);
      const total = studentMarks.reduce((acc, curr) => acc + curr.score, 0);
      const divisor = subjects.length || 1;
      const average = parseFloat((total / divisor).toFixed(1));
      return { id: student.id, average, total };
    }).sort((a, b) => b.average - a.average);

    let currentRank = 1;
    return records.map((r, idx) => {
      if (idx > 0 && r.average < records[idx - 1].average) {
        currentRank = idx + 1;
      }
      return { ...r, rank: currentRank };
    });
  }, [contextStudents, grades, filters.examTypeId, filters.classId, subjects.length]);

  const allReportsData = useMemo(() => {
    if (!filters.examTypeId || contextStudents.length === 0) return [];
    
    const data = contextStudents.map(student => {
      const studentGrades = grades.filter(g => g.studentId === student.id && g.assignment === filters.examTypeId);
      const subjectResults = subjects.map(subj => {
        const g = studentGrades.find(gr => gr.subjectId === subj.id);
        const score = g ? g.score : null;
        const grade = getGrade(score);
        return { id: subj.id, name: subj.name, score, grade };
      });

      const totalMarks = subjectResults.reduce((acc, curr) => acc + (curr.score || 0), 0);
      const divisor = subjects.length || 1;
      const avg = parseFloat((totalMarks / divisor).toFixed(1));
      const overallGrade = getGrade(avg);

      const rankData = classRanking.find(r => r.id === student.id);
      const metadata = reportMetadata[`${student.id}_${filters.examTypeId}`] || {};
      
      return {
        student,
        subjectResults,
        totalMarks,
        average: avg,
        overallGrade,
        rank: rankData?.rank || "-",
        totalStudentsInClass: classRanking.length,
        year: academicYears.find(y => y.id === filters.yearId)?.year || new Date().getFullYear().toString(),
        className: classes.find(c => c.id === filters.classId)?.name || "",
        examName: examTypes.find(e => e.id === filters.examTypeId)?.name || "",
        metadata
      };
    });

    return data.sort((a, b) => {
      if (a.rank === "-" || b.rank === "-") return 0;
      return (a.rank as number) - (b.rank as number);
    });
  }, [contextStudents, filters, grades, subjects, globalGrading, academicYears, classes, examTypes, classRanking, reportMetadata]);

  const handlePrint = (id: string | null = null) => {
    setActivePrintId(id);
    setIsPrinting(true);
    
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
      setActivePrintId(null);
    }, 1500);
  };

  const updateMetadata = (studentId: string, examTypeId: string, field: keyof ReportMetadata, subfield: string, value: string) => {
    saveReportMetadata(studentId, examTypeId, { [field]: { ...(reportMetadata[`${studentId}_${examTypeId}`]?.[field] as any), [subfield]: value } })
      .catch((error) => {
        console.error("Failed to save report metadata:", error);
      });
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500 max-w-6xl mx-auto px-2">
      <style jsx global>{`
        @media print {
          header, nav, aside, .sidebar-trigger, .no-print, [data-sidebar="trigger"], .filters-area, footer, .print-btn, .action-header {
            display: none !important;
          }

          @page { size: A4 portrait; margin: 0; }

          body, html { 
            background: white !important; 
            color: black !important; 
            margin: 0 !important; 
            padding: 0 !important; 
            height: 297mm !important;
            overflow: hidden !important;
          }

          main, .SidebarProvider, div { 
            display: block !important; 
            width: 100% !important; 
            margin: 0 !important; 
            padding: 0 !important; 
          }
          
          .report-container-wrapper {
            display: block !important;
            page-break-after: always !important;
            page-break-inside: avoid !important;
            width: 210mm !important;
            height: 297mm !important;
            margin: 0 !important;
            padding: 0 !important;
            position: relative !important;
            box-sizing: border-box !important;
            overflow: hidden !important;
          }

          .single-print-active .report-container-wrapper { display: none !important; }
          .single-print-active .active-to-print { display: block !important; }

          .report-page { 
            width: 210mm !important;
            height: 297mm !important;
            margin: 0 auto !important;
            padding: 10mm !important;
            box-sizing: border-box !important;
            background: white !important;
            display: flex !important;
            flex-direction: column !important;
            position: relative !important;
          }
          
          .outer-border { 
            border: 3px solid black !important; 
            padding: 5mm !important; 
            height: 100% !important;
            display: flex !important; 
            flex-direction: column !important;
            justify-content: space-between !important;
            position: relative !important;
            z-index: 1 !important;
            box-sizing: border-box !important;
          }

          table { border-collapse: collapse !important; width: 100% !important; }
          th, td { border: 2.5px solid black !important; padding: 5px 8px !important; font-size: 10.5pt !important; line-height: 1.2 !important; }
          
          .section-title {
            background-color: #f3f4f6 !important;
            font-weight: 900 !important;
            text-transform: uppercase !important;
            font-size: 10pt !important;
            border: 2.5px solid black !important;
            padding: 6px 10px !important;
            margin-bottom: 2mm !important;
            text-align: left !important;
            -webkit-print-color-adjust: exact;
          }

          .signatures-dates { display: flex !important; justify-content: space-between !important; align-items: flex-end !important; margin-top: auto !important; }
          .dates-box { border: 2.5px solid black !important; padding: 10px !important; font-size: 10pt !important; min-width: 60mm !important; text-align: center !important; background: #f9fafb !important; }

          .watermark { position: absolute !important; top: 50% !important; left: 50% !important; transform: translate(-50%, -50%) !important; width: 480px !important; height: 480px !important; opacity: 0.05 !important; z-index: 0 !important; display: block !important; border-radius: 9999px !important; }
          
          .tables-flex-container { display: flex !important; flex-direction: row !important; gap: 20px !important; align-items: start !important; }
          .academic-table-wrap { flex: 3 !important; }
          .conduct-table-wrap { flex: 2 !important; }

          .signature-name { 
            font-family: 'cursive', serif !important; 
            font-style: italic !important; 
            font-size: 14pt !important; 
            color: black !important;
            display: inline-block !important;
            border-bottom: 1.5px solid black !important;
            min-width: 120px !important;
            padding: 0 10px !important;
            line-height: 1 !important;
            text-transform: none !important;
          }

          .report-logo-print {
            width: 65px !important;
            height: 65px !important;
            border: 2px solid black !important;
            border-radius: 9999px !important;
          }
        }

        .report-preview {
          background: white; color: black; border: 4px solid black; margin: 20px auto; padding: 20px;
          max-width: 850px; width: 95%; min-height: 1100px; border-radius: 16px; box-shadow: 0 20px 50px rgba(0,0,0,0.15);
          position: relative; box-sizing: border-box; display: flex; flex-direction: column;
        }

        .report-logo-screen { width: 65px; height: 65px; border-radius: 9999px; margin: 0 auto 15px; object-fit: cover; border: 4px solid black; display: block; }
        .watermark-screen { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 400px; height: 400px; opacity: 0.04; pointer-events: none; border-radius: 9999px; }

        .section-title { background: #f3f4f6; font-weight: 900; text-transform: uppercase; font-size: 14px; border: 2px solid black; padding: 8px 12px; margin-bottom: 12px; }
        
        .tables-flex-container { display: flex flex-direction: column; gap: 20px; }
        @media (min-width: 1024px) {
          .tables-flex-container { flex-direction: row; align-items: start; gap: 25px; }
          .academic-table-wrap { flex: 3; }
          .conduct-table-wrap { flex: 2; }
        }

        .grade-cycle { cursor: pointer; transition: all 0.2s; user-select: none; }
        .grade-cycle:hover { background-color: rgba(59, 130, 246, 0.1); transform: scale(1.05); }

        .signature-name-screen { 
          font-family: 'cursive', serif; 
          font-style: italic; 
          font-size: 18px; 
          color: black;
          border-bottom: 2px solid black;
          display: inline-block;
          min-width: 150px;
          padding: 0 15px;
          text-transform: none;
        }
      `}</style>

      <div className="text-center space-y-1 no-print">
        <h1 className="text-2xl font-black text-primary font-headline uppercase tracking-tighter">Student Progress Reports</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 bg-white/50 p-2 rounded-xl border border-primary/20 shadow-sm no-print filters-container">
        <FilterBox label="DARASA" value={filters.classId} onChange={(v) => setFilters({...filters, classId: v, examTypeId: ""})}>
          {classes.map(c => <SelectItem key={c.id} value={c.id} className="text-[13px] font-bold uppercase text-black">{c.name}</SelectItem>)}
        </FilterBox>
        <FilterBox label="MKONDO" value={filters.streamId} onChange={(v) => setFilters({...filters, streamId: v})}>
          {streams.map(s => <SelectItem key={s.id} value={s.id} className="text-[13px] font-bold uppercase text-black">{s.name}</SelectItem>)}
        </FilterBox>
        <FilterBox label="MWAKA" value={filters.yearId} onChange={(v) => setFilters({...filters, yearId: v})}>
          {academicYears.map(y => <SelectItem key={y.id} value={y.id} className="text-[13px] font-bold uppercase text-black">{y.year}</SelectItem>)}
        </FilterBox>
        <FilterBox label="MTIHANI" value={filters.examTypeId} onChange={(v) => setFilters({...filters, examTypeId: v})}>
          {examTypes.map(e => <SelectItem key={e.id} value={e.id} className="text-[13px] font-bold uppercase text-black">{e.name}</SelectItem>)}
        </FilterBox>
      </div>

      <div className={cn("space-y-12 py-4", activePrintId && "single-print-active")}>
        {allReportsData.length > 0 && (
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-2xl border-4 border-primary/20 no-print max-w-4xl mx-auto shadow-xl action-header">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Switch checked={isEditMode} onCheckedChange={setIsEditMode} id="edit-mode" />
                <label htmlFor="edit-mode" className="text-[10px] font-black uppercase text-primary tracking-widest cursor-pointer">Modi ya Hariri</label>
              </div>
              <div className="flex items-center gap-3 border-l border-primary/10 pl-6">
                <div className="p-2 bg-green-100 rounded-full"><CheckCircle2 className="h-5 w-5 text-green-600" /></div>
                <span className="text-sm font-black text-primary uppercase">Reports Ready: {allReportsData.length}</span>
              </div>
            </div>
            <Button 
              type="button" 
              onClick={() => handlePrint(null)} 
              disabled={isPrinting}
              className="w-full md:w-auto h-12 bg-primary text-white font-black uppercase text-[11px] tracking-widest px-8 rounded-xl shadow-lg hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
            >
              {isPrinting && !activePrintId ? <Loader2 className="h-4 w-4 animate-spin" /> : <Printer className="h-4 w-4" />}
              Print All Reports Now
            </Button>
          </div>
        )}

        {allReportsData.length === 0 ? (
          <Card className="border-4 border-dashed border-primary/10 bg-white/30 rounded-[3rem] p-32 text-center space-y-4 no-print">
            <FileText className="h-16 w-16 text-primary/10 mx-auto animate-pulse" />
            <div className="space-y-1"><h3 className="text-primary font-black uppercase text-sm">Waiting for Selection</h3><p className="text-[10px] font-bold text-primary/40 uppercase tracking-widest">Please select Class and Exam to generate reports.</p></div>
          </Card>
        ) : (
          allReportsData.map((data) => (
            <StudentReportItem 
              key={data.student.id}
              data={data}
              isEditMode={isEditMode}
              isPrinting={isPrinting}
              activePrintId={activePrintId}
              handlePrint={handlePrint}
              updateMetadata={updateMetadata}
              getNextGrade={getNextGrade}
              examTypeId={filters.examTypeId}
              systemSettings={systemSettings}
            />
          ))
        )}
      </div>
    </div>
  );
}

function StudentReportItem({ data, isEditMode, isPrinting, activePrintId, handlePrint, updateMetadata, getNextGrade, examTypeId, systemSettings }: any) {
  const studentId = data.student.id;
  const examId = examTypeId;
  
  const conduct = data.metadata.conduct || {
    smartness: 'B', obedience: 'B', timeManagement: 'B', participation: 'B', cooperation: 'B', propertyCare: 'B'
  };
  const remarks = data.metadata.remarks || {
    teacher: data.average >= 80 ? "Excellent progress! Keep it up." : data.average >= 50 ? "Satisfactory performance, strive for more next term." : "Weak performance. Massive improvement needed.",
    head: data.average >= 60 ? "Congratulations on your hard work. We are proud of you." : "Work closer with your teachers to improve next term."
  };
  
  // Use system settings for dates if metadata is empty
  const dates = data.metadata.dates || { 
    closing: systemSettings.closingDate || "15 / 06 / 2024", 
    opening: systemSettings.openingDate || "10 / 07 / 2024" 
  };

  const handleConductCycle = (trait: keyof typeof conduct) => {
    if (!isEditMode) return;
    const current = conduct[trait];
    const next = getNextGrade(current);
    updateMetadata(studentId, examId, 'conduct', trait, next);
  };

  return (
    <div className={cn("report-container-wrapper", activePrintId === studentId && "active-to-print")}>
      <div className="report-preview report-page">
        <img src={APP_LOGO} className="watermark watermark-screen" alt="Watermark" referrerPolicy="no-referrer" crossOrigin="anonymous" />
        <div className="outer-border">
          <div className="report-header">
            <img src={APP_LOGO} className="report-logo-screen report-logo-print" alt="Logo" referrerPolicy="no-referrer" crossOrigin="anonymous" loading="eager" />
            <div className="space-y-1">
              <h1 className="text-[11pt] font-black uppercase tracking-[0.1em] text-black">THE UNITED REPUBLIC OF TANZANIA</h1>
              <h2 className="text-[16pt] font-black uppercase tracking-tight text-black leading-tight">THE HITLERS KIDSZONE DAYCARE CENTER</h2>
              <p className="text-[11pt] font-black uppercase border-y-2 border-black inline-block px-10 py-1 text-black bg-gray-50 mt-1.5">OFFICIAL STUDENT PROGRESS REPORT</p>
            </div>
          </div>

          <div className="mb-3">
            <div className="border-2 border-black py-1 px-6 mb-1.5 text-center bg-gray-50">
              <h3 className="text-[11pt] font-black uppercase text-black">EXAM: {data.examName} - {data.year}</h3>
            </div>
            <table className="w-full">
              <tbody className="text-[10.5pt] font-black uppercase text-black">
                <tr>
                  <td className="bg-gray-100 w-[20%]">NAME:</td>
                  <td className="w-[45%]">{data.student.name}</td>
                  <td className="bg-gray-100 w-[15%]">CLASS:</td>
                  <td className="w-[20%] text-center">{data.className}</td>
                </tr>
                <tr>
                  <td className="bg-gray-100">YEAR:</td>
                  <td>{data.year}</td>
                  <td className="bg-gray-100">RANK:</td>
                  <td className="text-center font-black">{data.rank} / {data.totalStudentsInClass}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="tables-flex-container mb-3">
            <div className="academic-table-wrap">
              <div className="section-title">A. ACADEMIC PERFORMANCE</div>
              <table className="w-full text-center">
                <thead>
                  <tr className="bg-gray-100 font-black uppercase text-[9pt] text-black">
                    <th className="p-1.5 text-left">SUBJECT</th>
                    <th className="p-1.5 w-[20%]">SCORE</th>
                    <th className="p-1.5 w-[20%]">GRADE</th>
                  </tr>
                </thead>
                <tbody className="text-black font-bold text-[10.5pt]">
                  {data.subjectResults.map((res: any) => (
                    <tr key={res.id}>
                      <td className="text-left uppercase font-black">{res.name}</td>
                      <td className="font-black text-center">{res.score !== null ? res.score : "ABS"}</td>
                      <td className="font-black text-center">{res.grade}</td>
                    </tr>
                  ))}
                  <tr className="bg-gray-100 font-black text-black">
                    <td className="text-left uppercase py-1.5">AVERAGE</td>
                    <td className="text-center text-[11pt] bg-gray-50">{data.average}%</td>
                    <td className="text-center text-[11pt] bg-gray-50">{data.overallGrade}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="conduct-table-wrap">
              <div className="section-title">B. CHARACTER & CONDUCT</div>
              <table className="w-full text-center">
                <thead>
                  <tr className="bg-gray-100 font-black uppercase text-[9pt] text-black">
                    <th className="p-1.5 text-left">TRAIT / QUALITY</th>
                    <th className="p-1.5 w-[30%] text-center">GRADE</th>
                  </tr>
                </thead>
                <tbody className="text-[10.5pt] font-black text-black">
                  {[
                    { label: 'Smartness', key: 'smartness' },
                    { label: 'Obedience', key: 'obedience' },
                    { label: 'Time Mgt', key: 'timeManagement' },
                    { label: 'Participation', key: 'participation' },
                    { label: 'Cooperation', key: 'cooperation' },
                    { label: 'Property Care', key: 'propertyCare' }
                  ].map((trait) => (
                    <tr key={trait.key}>
                      <td className="text-left uppercase">{trait.label}</td>
                      <td 
                        onClick={() => handleConductCycle(trait.key as any)} 
                        className={cn("font-black text-center", isEditMode && "bg-blue-100 grade-cycle")}
                      >
                        {conduct[trait.key as keyof typeof conduct]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="section-title">C. TEACHER & HEAD REMARKS</div>
            <div className="remarks-box bg-white border-2 border-black p-2 min-h-[15mm]">
              <span className="text-[9pt] font-black border-b border-black mb-1 w-fit block">CLASS TEACHER:</span>
              <EditableRemark studentId={studentId} examId={examId} field="remarks" subfield="teacher" value={remarks.teacher} isEditMode={isEditMode} updateMetadata={updateMetadata} />
            </div>
            <div className="remarks-box bg-white border-2 border-black p-2 min-h-[15mm]">
              <span className="text-[9pt] font-black border-b border-black mb-1 w-fit block">HEAD OF SCHOOL:</span>
              <EditableRemark studentId={studentId} examId={examId} field="remarks" subfield="head" value={remarks.head} isEditMode={isEditMode} updateMetadata={updateMetadata} />
            </div>
          </div>

          <div className="signatures-dates">
            <div className={cn("space-y-3 text-black text-[10.5pt] flex-1", !systemSettings.showSignatures && "opacity-0")}>
              <div className="flex items-center gap-2">
                <span className="font-black uppercase shrink-0">Teacher Sign:</span>
                <span className="signature-name signature-name-screen">
                  {systemSettings.teacherSignature || "........................"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-black uppercase shrink-0">Head Sign:</span>
                <span className="signature-name signature-name-screen">
                  {systemSettings.headSignature || "........................"}
                </span>
              </div>
              <p className="font-black uppercase">School Stamp: ..................................</p>
            </div>
            <div className="dates-box shadow-sm flex-none">
              {isEditMode ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[8pt] font-black text-primary/60">CLOSING:</span>
                    <Input className="h-8 p-1 text-[10pt] font-black border-black bg-blue-50" value={dates.closing} onChange={(e) => updateMetadata(studentId, examId, 'dates', 'closing', e.target.value)} />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[8pt] font-black text-primary/60">OPENING:</span>
                    <Input className="h-8 p-1 text-[10pt] font-black border-black bg-blue-50" value={dates.opening} onChange={(e) => updateMetadata(studentId, examId, 'dates', 'opening', e.target.value)} />
                  </div>
                </div>
              ) : (
                <>
                  <p className="border-b border-black/20 mb-1 pb-1 uppercase font-black text-center">Closing Date: {dates.closing}</p>
                  <p className="uppercase font-black text-center">Opening Date: {dates.opening}</p>
                </>
              )}
            </div>
          </div>

          <div className="produced-by border-t border-dashed border-black pt-2 mt-2 text-center text-[8pt] font-black uppercase text-black">
            OFFICIAL SYSTEM REPORT &bull; THE HITLERS KIDSZONE DAYCARE CENTER
          </div>
        </div>
        
        <div className="no-print absolute top-4 right-4 print-btn flex gap-2">
          <Button 
            variant="outline" size="sm" onClick={() => handlePrint(studentId)} disabled={isPrinting}
            className="bg-primary text-white font-black uppercase text-[11px] rounded-lg shadow-lg border-2 border-white h-11 px-8 hover:bg-primary/90 transition-all"
          >
            {isPrinting && activePrintId === studentId ? <Loader2 className="h-4 w-4 animate-spin" /> : <Printer className="h-4 w-4" />}
            Print
          </Button>
        </div>
      </div>
    </div>
  );
}

function EditableRemark({ studentId, examId, field, subfield, value, isEditMode, updateMetadata }: any) {
  const [localValue, setLocalValue] = useState(value);
  const typingTimeoutRef = useRef<any>(null);

  useEffect(() => {
    if (!isEditMode) setLocalValue(value);
  }, [value, isEditMode]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newVal = e.target.value;
    setLocalValue(newVal);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      updateMetadata(studentId, examId, field, subfield, newVal);
    }, 1000); 
  };

  if (isEditMode) {
    return <Textarea className="flex-1 min-h-[50px] p-1 text-[10.5pt] font-black border-none bg-blue-50 focus:ring-0 leading-tight resize-none" value={localValue} onChange={handleChange} placeholder="Type remarks here..." />;
  }
  return <p className="italic font-black text-black text-[10.5pt] leading-tight">{value}</p>;
}

function FilterBox({ label, value, onChange, children }: { label: string, value: string, onChange: (v: string) => void, children: React.ReactNode }) {
  const iconMap: any = { "DARASA": <GraduationCap className="h-3 w-3" />, "MKONDO": <Layers className="h-3 w-3" />, "MWAKA": <CalendarDays className="h-3 w-3" />, "MTIHANI": <FileText className="h-3 w-3" /> };
  return (
    <div className="space-y-1">
      <label className="text-[10px] font-black uppercase text-black ml-2 tracking-widest flex items-center gap-1.5">{iconMap[label] || <Layers className="h-3 w-3" />} {label}</label>
      <Select value={value} onValueChange={onChange}><SelectTrigger className="h-10 bg-white border-primary/30 font-bold text-black text-[13px] rounded-xl shadow-sm"><SelectValue placeholder={label} /></SelectTrigger><SelectContent className="bg-white border-2 border-primary/20 rounded-xl">{children}</SelectContent></Select>
    </div>
  );
}
