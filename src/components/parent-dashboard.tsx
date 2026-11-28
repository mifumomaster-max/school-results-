
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { useTracker } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  User, 
  GraduationCap, 
  CreditCard, 
  BarChart3, 
  BookOpen, 
  History, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft,
  Calendar,
  LogOut,
  Trophy,
  Wallet,
  Clock,
  Printer,
  Phone,
  FileText,
  Search,
  Check,
  CalendarDays,
  Sparkles,
  XCircle,
  TrendingDown,
  ArrowUpRight,
  Target
} from "lucide-react";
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
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const APP_LOGO = "https://placehold.co/400x400/826105/ffffff?text=HKDC";

export function ParentDashboard({ studentId, onLogout }: { studentId: string, onLogout: () => void }) {
  const { 
    students, 
    subjects, 
    grades, 
    financePayments, 
    globalGrading, 
    classes, 
    financeStudents,
    examTypes,
    academicYears,
    reportMetadata,
    systemSettings
  } = useTracker();

  const [selectedExamId, setSelectedExamId] = useState<string>("");
  const [selectedYearId, setSelectedYearId] = useState<string>("");

  useEffect(() => {
    if (!selectedExamId && examTypes.length > 0) {
      setSelectedExamId(examTypes[0].id);
    }
    if (!selectedYearId && academicYears.length > 0) {
      const activeYear = academicYears.find(y => y.status === 'active');
      setSelectedYearId(activeYear ? activeYear.id : academicYears[0].id);
    }
  }, [examTypes, academicYears, selectedExamId, selectedYearId]);

  const student = students.find(s => s.id === studentId);
  const finStudent = financeStudents.find(s => s.name.toLowerCase().trim() === student?.name?.toLowerCase().trim());

  const getGrade = (score: number | null, isAbsent?: boolean) => {
    if (isAbsent || score === null) return "ABS";
    if (score >= globalGrading.A.min) return "A";
    if (score >= globalGrading.B.min) return "B";
    if (score >= globalGrading.C.min) return "C";
    if (score >= globalGrading.D.min) return "D";
    return "E";
  };

  const reportData = useMemo(() => {
    if (!selectedExamId || !selectedYearId || !student) return null;

    const examGrades = grades.filter(g => 
      g.assignment === selectedExamId && 
      g.studentId === studentId &&
      g.academicYearId === selectedYearId
    );
    
    const subjectResults = subjects.map(subj => {
      const g = examGrades.find(gr => gr.subjectId === subj.id);
      return {
        name: subj.name,
        score: g ? g.score : null,
        grade: getGrade(g ? g.score : null, g?.isAbsent),
        isAbsent: g?.isAbsent
      };
    });

    const totalMarks = subjectResults.reduce((acc, curr) => acc + (curr.score || 0), 0);
    const divisor = subjects.length || 1;
    const average = parseFloat((totalMarks / divisor).toFixed(1));
    const overallGrade = getGrade(average);

    const allStudentsInClass = students.filter(s => s.classId === student.classId && s.academicYearId === selectedYearId);
    const classRanks = allStudentsInClass.map(s => {
      const sGrades = grades.filter(g => 
        g.assignment === selectedExamId && 
        g.studentId === s.id &&
        g.academicYearId === selectedYearId
      );
      const sTotal = sGrades.reduce((acc, curr) => acc + curr.score, 0);
      return { id: s.id, total: sTotal };
    }).sort((a, b) => b.total - a.total);

    const rank = classRanks.findIndex(r => r.id === studentId) + 1;
    const metadata = reportMetadata[`${studentId}_${selectedExamId}`] || {};

    return {
      subjectResults,
      totalMarks,
      average,
      overallGrade,
      rank: rank > 0 ? rank : "-",
      totalInClass: allStudentsInClass.length,
      metadata
    };
  }, [studentId, selectedExamId, selectedYearId, grades, subjects, students, student, reportMetadata, globalGrading]);

  const paymentsHistory = useMemo(() => {
    return finStudent ? financePayments.filter(p => p.studentId === finStudent.id) : [];
  }, [finStudent, financePayments]);

  const financeStatus = useMemo(() => {
    if (!finStudent) return null;

    const adaMonthly = finStudent.adaRate || 30000;
    const foodMonthly = finStudent.foodRate || 30000;
    const uniformTarget = finStudent.totalUniformDue || 85000;

    const adaYearlyTarget = adaMonthly * 12;
    const foodYearlyTarget = foodMonthly * 12;

    const adaPaidTotal = paymentsHistory.filter(p => p.category === 'Fees').reduce((acc, p) => acc + p.amount, 0);
    const foodPaidTotal = paymentsHistory.filter(p => p.category === 'Food').reduce((acc, p) => acc + p.amount, 0);
    const uniformPaidTotal = paymentsHistory.filter(p => p.category === 'Uniform').reduce((acc, p) => acc + p.amount, 0);

    const totalPaidSum = adaPaidTotal + foodPaidTotal + uniformPaidTotal;
    const totalTargetSum = adaYearlyTarget + foodYearlyTarget + uniformTarget;
    const totalDebtSum = Math.max(0, totalTargetSum - totalPaidSum);

    return {
      ada: { paid: adaPaidTotal, target: adaYearlyTarget, debt: Math.max(0, adaYearlyTarget - adaPaidTotal) },
      food: { paid: foodPaidTotal, target: foodYearlyTarget, debt: Math.max(0, foodYearlyTarget - foodPaidTotal) },
      uniform: { paid: uniformPaidTotal, target: uniformTarget, debt: Math.max(0, uniformTarget - uniformPaidTotal) },
      totalPaid: totalPaidSum,
      totalTarget: totalTargetSum,
      totalDebt: totalDebtSum,
      hasAnyDebt: totalDebtSum > 0
    };
  }, [finStudent, paymentsHistory]);

  if (!student) {
    return (
      <div className="min-h-screen bg-[#bae6fd] flex items-center justify-center p-10">
        <Card className="border-4 border-primary rounded-3xl p-10 text-center space-y-4 max-w-md">
          <AlertCircle className="h-16 w-16 text-primary mx-auto animate-pulse" />
          <h2 className="text-xl font-black text-primary uppercase">Mwanafunzi hajapatikana</h2>
          <p className="text-sm font-bold text-primary/60 uppercase">Tafadhali kagua Serial No yako au wasiliana na shule.</p>
          <Button onClick={onLogout} className="w-full bg-primary text-white font-black uppercase rounded-xl">Rudi Kwenye Ingizo</Button>
        </Card>
      </div>
    );
  }

  const handlePrint = () => window.print();

  return (
    <div className="min-h-screen bg-[#bae6fd] pb-20 animate-in fade-in duration-700 font-mono">
      <header className="bg-gold-gradient p-6 md:p-10 text-white shadow-2xl border-b-4 border-primary/20 sticky top-0 z-50 no-print">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-white p-1 rounded-full shadow-2xl overflow-hidden border-4 border-white/20">
              <img src={APP_LOGO} className="w-full h-full object-cover rounded-full" alt="Logo" referrerPolicy="no-referrer" crossOrigin="anonymous" />
            </div>
            <div className="space-y-1 text-center md:text-left">
              <h1 className="text-xl md:text-3xl font-black uppercase tracking-tighter">PORTAL YA MZAZI</h1>
              <p className="text-[10px] md:text-xs font-bold opacity-80 uppercase tracking-widest leading-none">The Hitlers Kidszone Daycare Center (HKDC)</p>
            </div>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <Button onClick={handlePrint} variant="outline" className="flex-1 md:flex-none h-12 bg-white/10 hover:bg-white/20 border-2 border-white/30 text-white font-black uppercase text-[10px] tracking-widest rounded-xl">
              <Printer className="h-4 w-4 mr-2" /> Print Ripoti
            </Button>
            <Button onClick={onLogout} variant="destructive" className="flex-1 md:flex-none h-12 bg-red-600 hover:bg-red-700 text-white font-black uppercase text-[10px] tracking-widest rounded-xl shadow-lg">
              <LogOut className="h-4 w-4 mr-2" /> Ondoka
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 md:p-8 space-y-8 print-container">
        
        <div className="bg-white border-4 border-primary rounded-[2.5rem] p-6 md:p-10 shadow-xl no-print welcome-banner animate-in zoom-in-95 duration-500">
          <div className="flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
            <div className="w-28 h-28 md:w-40 md:h-32 bg-primary/10 rounded-full border-4 border-primary flex items-center justify-center overflow-hidden shrink-0 shadow-lg">
              {finStudent?.studentPhoto ? (
                <img src={finStudent.studentPhoto} className="w-full h-full object-cover" alt="Student" />
              ) : (
                <User className="h-16 w-16 text-primary/40" />
              )}
            </div>
            <div className="space-y-4 flex-1">
              <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-1.5 rounded-full border border-primary/20">
                <Sparkles className="h-4 w-4 text-primary animate-pulse" />
                <span className="text-[10px] font-black uppercase text-primary tracking-widest">Mfumo Rasmi wa HKDC</span>
              </div>
              <div className="space-y-1">
                <h3 className="text-primary/60 font-bold uppercase text-[10px] md:text-sm tracking-[0.2em]">HABARI MZAZI, KARIBU KWENYE PORTAL YA:</h3>
                <h2 className="text-3xl md:text-5xl font-black text-primary uppercase tracking-tighter leading-none">
                  {student.name}
                </h2>
              </div>
              <p className="text-[11px] md:text-sm font-bold text-primary/60 uppercase tracking-widest leading-relaxed max-w-2xl">
                Hapa unaweza kukagua rekodi zote za taaluma na malipo ya mwanao {student.name.split(' ')[0]} kwa urahisi na uhakika.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 no-print">
          <StatBox icon={<GraduationCap className="text-blue-600" />} label="Darasa" value={classes.find(c => c.id === student.classId)?.name || "---"} />
          <StatBox icon={<Wallet className="text-green-600" />} label="Total Paid" value={financeStatus ? `TZS ${financeStatus.totalPaid.toLocaleString()}` : "---"} />
          <StatBox icon={<Trophy className="text-yellow-600" />} label="GPA / Wastani" value={reportData ? `${reportData.average}%` : "---"} />
          <StatBox icon={<Target className="text-red-600" />} label="Total Debt" value={financeStatus ? `TZS ${financeStatus.totalDebt.toLocaleString()}` : "---"} />
        </div>

        <div className="space-y-6">
          <div className="bg-white/50 p-4 rounded-2xl border-2 border-primary/20 grid grid-cols-1 md:grid-cols-3 items-center gap-4 no-print selectors-area">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-xl text-primary"><FileText className="h-6 w-6" /></div>
              <h2 className="text-lg font-black text-primary uppercase tracking-tighter">Chagua Ripoti ya Mtihani</h2>
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black text-primary/60 uppercase ml-2">Mwaka wa Masomo</label>
              <Select value={selectedYearId} onValueChange={setSelectedYearId}>
                <SelectTrigger className="h-12 bg-white border-2 border-primary/30 rounded-xl font-bold text-primary"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-white border-2 border-primary/20 rounded-xl">
                  {academicYears.map(y => <SelectItem key={y.id} value={y.id} className="font-black uppercase text-[11px]">{y.year}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black text-primary/60 uppercase ml-2">Aina ya Mtihani</label>
              <Select value={selectedExamId} onValueChange={setSelectedExamId}>
                <SelectTrigger className="h-12 bg-white border-2 border-primary/30 rounded-xl font-bold text-primary"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-white border-2 border-primary/20 rounded-xl">
                  {examTypes.map(e => <SelectItem key={e.id} value={e.id} className="font-black uppercase text-[11px]">{e.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          {reportData ? (
            <div className="report-card-container animate-in slide-in-from-bottom-4 duration-700">
              <Card className="border-8 border-primary bg-white shadow-2xl rounded-[3rem] overflow-hidden p-6 md:p-12 relative">
                <div className="text-center space-y-4 mb-10 pb-6 border-b-4 border-black">
                  <img src={APP_LOGO} className="mx-auto mb-4 border-4 border-black p-1 bg-white w-[65px] h-[65px] object-cover" alt="Logo" referrerPolicy="no-referrer" crossOrigin="anonymous" loading="eager" />
                  <div className="space-y-1">
                    <h3 className="text-sm font-black uppercase tracking-widest text-black">The United Republic of Tanzania</h3>
                    <h1 className="text-2xl md:text-4xl font-black uppercase tracking-tight text-black leading-tight">THE HITLERS KIDSZONE DAYCARE CENTER</h1>
                    <p className="text-xs md:text-sm font-bold uppercase tracking-[0.3em] border-y-2 border-black inline-block px-12 py-2 mt-4 bg-gray-50 text-black">Official Academic Progress Report</p>
                  </div>
                </div>

                <div className="mb-8">
                  <table className="w-full">
                    <tbody>
                      <tr>
                        <td className="bg-gray-100 w-1/4 uppercase font-black text-[10px]">Student Name:</td>
                        <td className="w-1/2 uppercase font-black text-sm">{student.name}</td>
                        <td className="bg-gray-100 w-1/8 uppercase font-black text-[10px]">Class:</td>
                        <td className="text-center font-black uppercase text-sm">{classes.find(c => c.id === student.classId)?.name}</td>
                      </tr>
                      <tr>
                        <td className="bg-gray-100 uppercase font-black text-[10px]">Academic Year:</td>
                        <td className="font-black uppercase text-sm">{academicYears.find(y => y.id === selectedYearId)?.year}</td>
                        <td className="bg-gray-100 uppercase font-black text-[10px]">Rank:</td>
                        <td className="text-center font-black uppercase text-sm">{reportData.rank} / {reportData.totalInClass}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                  <div className="lg:col-span-2">
                    <div className="section-title text-[11px] font-black uppercase mb-2">A. Academic Performance Breakdown</div>
                    <table className="w-full text-center">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="text-left uppercase text-[10px]">Subject</th>
                          <th className="w-20 uppercase text-[10px]">Score</th>
                          <th className="w-20 uppercase text-[10px]">Grade</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.subjectResults.map((res, i) => (
                          <tr key={i}>
                            <td className="text-left uppercase font-black text-xs">{res.name}</td>
                            <td className="font-black text-center text-sm">{res.isAbsent ? "ABS" : (res.score ?? "---")}</td>
                            <td className="font-black text-center text-sm">{res.grade}</td>
                          </tr>
                        ))}
                        <tr className="bg-gray-100 font-black">
                          <td className="text-left uppercase py-2">Grand Total & Average Performance</td>
                          <td className="text-center text-primary text-sm">{reportData.totalMarks}</td>
                          <td className="text-center bg-primary/10 text-primary text-sm">{reportData.average}% ({reportData.overallGrade})</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="lg:col-span-1">
                    <div className="section-title text-[11px] font-black uppercase mb-2">B. Character & Discipline</div>
                    <table className="w-full text-center">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="text-left uppercase text-[10px]">Trait / Quality</th>
                          <th className="w-20 uppercase text-[10px]">Grade</th>
                        </tr>
                      </thead>
                      <tbody className="font-black text-xs">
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
                            <td>{reportData.metadata.conduct?.[trait.key] || "B"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="space-y-4 mb-10">
                  <div className="section-title text-[11px] font-black uppercase">C. Official Professional Remarks</div>
                  <div className="border-2 border-black p-4 bg-gray-50/50">
                    <span className="text-[9px] font-black border-b border-black mb-2 inline-block">Class Teacher's Remarks:</span>
                    <p className="italic font-black text-sm text-black leading-relaxed">
                      "{reportData.metadata.remarks?.teacher || (reportData.average >= 50 ? "Satisfactory progress. Keep up the good work." : "More effort is needed in all subjects.")}"
                    </p>
                  </div>
                  <div className="border-2 border-black p-4 bg-gray-50/50">
                    <span className="text-[9px] font-black border-b border-black mb-2 inline-block">Head of School's Remarks:</span>
                    <p className="italic font-black text-sm text-black leading-relaxed">
                      "{reportData.metadata.remarks?.head || (reportData.average >= 60 ? "Congratulations on your good performance." : "Work harder next term to improve your results.")}"
                    </p>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row justify-between items-end gap-8 mt-auto">
                  <div className="space-y-4 flex-1 text-black text-xs font-black text-left">
                    <div className="flex items-center gap-3">
                      <span className="uppercase">Teacher Sign:</span>
                      <span className="signature-font">{systemSettings.teacherSignature || "........................"}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="uppercase">Head Sign:</span>
                      <span className="signature-font">{systemSettings.headSignature || "........................"}</span>
                    </div>
                    <p className="uppercase mt-4">Official School Stamp: ..................................</p>
                  </div>
                  <div className="border-4 border-black p-4 min-w-[200px] text-center bg-gray-50">
                    <p className="border-b border-black/20 pb-1 mb-1 font-black uppercase text-[10px]">Closing: {reportData.metadata.dates?.closing || systemSettings.closingDate || "---"}</p>
                    <p className="font-black uppercase text-[10px]">Opening: {reportData.metadata.dates?.opening || systemSettings.openingDate || "---"}</p>
                  </div>
                </div>
              </Card>
            </div>
          ) : (
            <div className="py-32 text-center space-y-4 bg-white/30 rounded-[3rem] border-4 border-dashed border-primary/10">
              <FileText className="h-16 w-16 text-primary/10 mx-auto animate-pulse" />
              <div className="space-y-1">
                <h3 className="text-primary font-black uppercase text-sm">Hakuna Data ya Ripoti</h3>
                <p className="text-[10px] font-bold text-primary/40 uppercase tracking-widest max-w-xs mx-auto">Alama zako bado hazijahifadhiwa kikamilifu kwa mtihani huu na mwaka huu.</p>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6 no-print">
          <div className="flex items-center gap-3 border-l-8 border-primary pl-4">
            <h2 className="text-2xl md:text-3xl font-black text-primary uppercase tracking-tighter">HALI YA MALIPO NA ADA (YEARLY)</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-1 border-4 border-primary rounded-[2.5rem] bg-white shadow-xl overflow-hidden flex flex-col">
              <CardHeader className="bg-primary/10 py-5 px-8 border-b-2 border-primary/20">
                <CardTitle className="text-primary font-black uppercase text-xs flex items-center gap-3 tracking-widest">
                  <Wallet className="h-5 w-5" /> MCHANGANUO WA MWAKA
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-8 flex-1">
                <div className="space-y-6">
                  <PaymentYearlyRow label="Ada ya Shule (Yearly)" paid={financeStatus?.ada.paid || 0} target={financeStatus?.ada.target || 360000} debt={financeStatus?.ada.debt || 0} color="bg-blue-600" />
                  <PaymentYearlyRow label="Chakula (Yearly)" paid={financeStatus?.food.paid || 0} target={financeStatus?.food.target || 360000} debt={financeStatus?.food.debt || 0} color="bg-green-600" />
                  <PaymentYearlyRow label="Uniform (Fixed)" paid={financeStatus?.uniform.paid || 0} target={financeStatus?.uniform.target || 85000} debt={financeStatus?.uniform.debt || 0} color="bg-purple-600" />
                </div>

                <div className={cn("p-6 rounded-[2rem] border-4 text-center space-y-2", financeStatus?.hasAnyDebt ? "bg-red-50 border-red-200 text-red-700" : "bg-green-50 border-green-200 text-green-700")}>
                  <p className="text-[10px] font-black uppercase opacity-60">JUMLA YA DENI LILILOBAKI</p>
                  <p className="text-2xl font-black tracking-tighter">TZS {financeStatus?.totalDebt.toLocaleString()}/=</p>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2 border-4 border-primary/20 bg-white rounded-[2.5rem] shadow-xl overflow-hidden flex flex-col">
              <CardHeader className="bg-[#f0f9ff] py-5 px-8 border-b-2 border-primary/20">
                <CardTitle className="text-primary font-black uppercase text-xs flex items-center gap-3 tracking-widest">
                  <History className="h-5 w-5" /> REKODI ZOTE ZA MALIPO YAKO
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-auto max-h-[500px]">
                  <Table>
                    <TableHeader className="bg-[#f0f9ff]/50 sticky top-0 z-10">
                      <TableRow className="h-14">
                        <TableHead className="font-black text-primary uppercase text-[9px] py-4 pl-8">Tarehe</TableHead>
                        <TableHead className="font-black text-primary uppercase text-[9px] text-center">Aina</TableHead>
                        <TableHead className="font-black text-primary uppercase text-[9px] text-center">Kipindi</TableHead>
                        <TableHead className="font-black text-primary uppercase text-[9px] text-right pr-8">Kiasi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paymentsHistory.length > 0 ? [...paymentsHistory].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((p, idx) => (
                        <TableRow key={idx} className="border-b border-primary/5 hover:bg-[#f8fafc] h-16">
                          <TableCell className="text-[10px] font-bold text-muted-foreground pl-8">{new Date(p.date).toLocaleDateString()}</TableCell>
                          <TableCell className="text-center">
                            <Badge className={cn("font-black text-[8px] uppercase px-3 py-1 rounded-full border", p.category === 'Fees' ? "bg-blue-50 text-blue-700 border-blue-100" : p.category === 'Food' ? "bg-green-50 text-green-700 border-green-100" : "bg-purple-50 text-purple-700 border-purple-100")}>{p.category}</Badge>
                          </TableCell>
                          <TableCell className="text-center font-black text-primary uppercase text-[10px]">{p.month}</TableCell>
                          <TableCell className="text-right pr-8 font-black text-sm">{p.amount.toLocaleString()}/=</TableCell>
                        </TableRow>
                      )) : (
                        <TableRow><TableCell colSpan={4} className="py-24 text-center font-bold text-primary/20 uppercase text-[11px]">Hakuna rekodi.</TableCell></TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

function StatBox({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <Card className="border-4 border-primary/10 bg-white rounded-3xl p-5 shadow-lg flex items-center gap-5 hover:border-primary/30 transition-all group">
      <div className="p-4 bg-primary/5 rounded-2xl border border-primary/5 shadow-inner group-hover:bg-primary group-hover:text-white transition-colors">{icon}</div>
      <div className="text-left">
        <p className="text-[10px] font-black text-primary/40 uppercase leading-tight mb-1">{label}</p>
        <p className="text-lg font-black text-primary uppercase tracking-tighter">{value}</p>
      </div>
    </Card>
  );
}

function PaymentYearlyRow({ label, paid, target, debt, color }: { label: string, paid: number, target: number, debt: number, color: string }) {
  const percentage = Math.min((paid / (target || 1)) * 100, 100);
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center"><span className="text-[11px] font-black text-primary uppercase tracking-tight">{label}</span><Badge className={cn("font-black text-[8px] uppercase px-2 py-0.5", debt === 0 ? "bg-green-100 text-green-700 border-green-200" : "bg-red-100 text-red-700 border-red-200")}>{debt === 0 ? "Kamilifu" : "Deni"}</Badge></div>
      <div className="flex justify-between items-baseline"><div className="flex items-baseline gap-1"><span className="text-sm font-black text-primary">{paid.toLocaleString()}</span><span className="text-[8px] font-bold text-primary/40 uppercase">TZS</span></div><span className="text-[9px] font-bold text-muted-foreground uppercase">Target: {target.toLocaleString()}</span></div>
      <div className="w-full h-2.5 bg-primary/10 rounded-full overflow-hidden border border-primary/5 shadow-inner"><div className={cn("h-full transition-all duration-1000", color)} style={{ width: `${percentage}%` }} /></div>
    </div>
  );
}
