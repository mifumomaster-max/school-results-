
"use client";

import { useState } from "react";
import { useTracker, FinanceStudent, FinancePayment } from "@/lib/store";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  User, 
  Download, 
  Image as ImageIcon,
  Check,
  X,
  CircleCheck,
  Search,
  TrendingUp,
  Wallet,
  UtensilsCrossed,
  Shirt
} from "lucide-react";
import { cn } from "@/lib/utils";

const MONTHS = [
  "Januari", "Februari", "Machi", "Aprili", "Mei", "Juni", 
  "Julai", "Agosti", "Septemba", "Oktoba", "Novemba", "Desemba"
];

export default function OwnerChildRecords() {
  const { classes, streams, academicYears, financeStudents, financePayments } = useTracker();
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState({ classId: "", streamId: "", yearId: "" });
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const filteredStudents = financeStudents.filter(s => {
    const matchesSearch = !searchTerm || s.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = !filter.classId || s.classId === filter.classId;
    const matchesStream = !filter.streamId || s.streamId === filter.streamId;
    const matchesYear = !filter.yearId || s.yearId === filter.yearId;
    return matchesSearch && matchesClass && matchesStream && matchesYear;
  });

  const handleDownloadImage = async (studentId: string, studentName: string) => {
    const element = document.getElementById(`form-${studentId}`);
    if (!element) return;
    
    setDownloadingId(studentId);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
      });
      const link = document.createElement("a");
      link.download = `RIPOTI_KAMILI_${studentName.replace(/\s+/g, '_')}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (error) {
      console.error("Error generating image:", error);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#bae6fd] pb-20 font-mono text-black">
      <div className="p-6 text-center space-y-2">
        <h1 className="text-[#0369a1] font-black text-2xl uppercase tracking-tighter">WASIFU NA UKAGUZI WA FEDHA</h1>
        <p className="text-[10px] font-bold text-[#0369a1]/70 uppercase tracking-widest">Tafuta kwa jina au chuja darasa kuona fomu kamili</p>
      </div>

      <div className="px-2 md:px-4 space-y-4 max-w-4xl mx-auto mb-6">
        <div className="border-4 border-[#38bdf8] bg-white rounded-2xl overflow-hidden shadow-md">
          <div className="bg-[#bae6fd] border-b-2 border-[#38bdf8] p-2">
            <h4 className="text-[10px] font-bold uppercase text-[#0369a1] text-center">CHUJA ORODHA / FILTERS</h4>
          </div>
          <div className="grid grid-cols-3 divide-x-2 divide-[#38bdf8]">
            <FilterSelect label="DARASA" value={filter.classId} options={classes} onValueChange={(v) => setFilter({...filter, classId: v})} />
            <FilterSelect label="MKONDO" value={filter.streamId} options={streams} onValueChange={(v) => setFilter({...filter, streamId: v})} />
            <FilterSelect label="MWAKA" value={filter.yearId} options={academicYears} onValueChange={(v) => setFilter({...filter, yearId: v})} />
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#0369a1]/40" />
          <Input 
            placeholder="Tafuta jina la mtoto..." 
            className="pl-12 h-14 bg-white border-4 border-[#38bdf8] rounded-2xl font-bold text-[#0369a1] shadow-xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <Accordion type="single" collapsible className="space-y-4">
          {filteredStudents.length > 0 ? filteredStudents.map((student) => {
            const studentClass = classes.find(c => c.id === student.classId)?.name;
            const studentStream = streams.find(s => s.id === student.streamId)?.name;
            
            const studentPayments = financePayments.filter(p => p.studentId === student.id);
            
            const adaRate = student.adaRate || 30000;
            const foodRate = student.foodRate || 30000;
            const uniformDue = student.totalUniformDue || 85000;
            
            const totalAdaExpected = adaRate * 12;
            const totalFoodExpected = foodRate * 12;
            const grandExpected = totalAdaExpected + totalFoodExpected + uniformDue;

            const totalAdaPaid = studentPayments.filter(p => p.category === 'Ada').reduce((acc, p) => acc + p.amount, 0);
            const totalFoodPaid = studentPayments.filter(p => p.category === 'Chakula').reduce((acc, p) => acc + p.amount, 0);
            const totalUniformPaid = studentPayments.filter(p => p.category === 'Uniform').reduce((acc, p) => acc + p.amount, 0);
            const totalPaidOverall = totalAdaPaid + totalFoodPaid + totalUniformPaid;
            const overallEfficiency = (totalPaidOverall / grandExpected) * 100;

            return (
              <AccordionItem key={student.id} value={student.id} className="border-4 border-[#38bdf8] bg-white rounded-2xl overflow-hidden shadow-2xl transition-all">
                <AccordionTrigger className="px-4 py-6 hover:no-underline hover:bg-[#f0f9ff]">
                  <div className="flex items-center gap-6 text-left">
                    <div className="w-20 h-20 border-4 border-[#38bdf8] rounded-full overflow-hidden bg-white flex items-center justify-center shadow-lg">
                      {student.studentPhoto ? <img src={student.studentPhoto} className="w-full h-full object-cover" alt="Student" /> : <User className="h-8 w-8 text-[#38bdf8]/30" />}
                    </div>
                    <div className="space-y-1">
                      <p className="font-black text-[#0369a1] text-lg uppercase tracking-tight">{student.name}</p>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">{studentClass} - {studentStream}</p>
                      <div className="flex gap-2">
                        <span className="text-[9px] font-black bg-green-100 text-green-700 px-2 py-0.5 rounded-full border border-green-200">MALIPO: {totalPaidOverall.toLocaleString()}</span>
                        <span className="text-[9px] font-black bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full border border-blue-200">{overallEfficiency.toFixed(1)}% DONE</span>
                      </div>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="bg-[#f8fafc] p-0 border-t-4 border-[#38bdf8]/20">
                  <div className="p-4 space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-white p-4 rounded-2xl border-2 border-[#38bdf8]/20 shadow-inner">
                      <SummaryCard 
                        label="ADA (YEARLY)" 
                        paid={totalAdaPaid} 
                        total={totalAdaExpected} 
                        icon={<Wallet className="text-blue-600 h-4 w-4" />} 
                        color="text-blue-700"
                        bg="bg-blue-50"
                      />
                      <SummaryCard 
                        label="CHAKULA" 
                        paid={totalFoodPaid} 
                        total={totalFoodExpected} 
                        icon={<UtensilsCrossed className="text-green-600 h-4 w-4" />} 
                        color="text-green-700"
                        bg="bg-green-50"
                      />
                      <SummaryCard 
                        label="UNIFORM" 
                        paid={totalUniformPaid} 
                        total={uniformDue} 
                        icon={<Shirt className="text-purple-600 h-4 w-4" />} 
                        color="text-purple-700"
                        bg="bg-purple-50"
                      />
                      <div className="bg-primary/10 p-3 rounded-xl flex flex-col items-center justify-center border-2 border-primary/20 shadow-sm">
                        <p className="text-[8px] font-black text-primary uppercase mb-1">UFANISI MKUU</p>
                        <p className="text-xl font-black text-primary">{overallEfficiency.toFixed(1)}%</p>
                        <div className="w-full h-1 bg-white/50 rounded-full mt-2 overflow-hidden">
                          <div className="h-full bg-primary" style={{ width: `${Math.min(overallEfficiency, 100)}%` }} />
                        </div>
                      </div>
                    </div>

                    <div id={`form-${student.id}`} className="bg-white border-2 border-[#38bdf8] rounded-sm p-3">
                      <div className="bg-[#bae6fd] border-b-2 border-[#38bdf8] p-2 text-center">
                        <h4 className="text-[10px] font-black uppercase text-[#0369a1]">FOMU YA WASIFU NA UKAGUZI WA FEDHA</h4>
                        <p className="text-[8px] font-bold text-[#0369a1]/60 uppercase tracking-widest">THE HITLERS KIDSZONE DAYCARE CENTER (HKDC)</p>
                      </div>
                      <div className="flex justify-around p-4 border-b-2 border-[#38bdf8] bg-[#f0f9ff]">
                        <PhotoCell label="MTOTO" photo={student.studentPhoto} />
                        <PhotoCell label="MZAZI / MLEZI" photo={student.guardianPhoto} fallback={<ImageIcon className="h-10 w-10 text-[#38bdf8]/30" />} />
                      </div>
                      <div className="grid grid-cols-1 divide-y-2 divide-[#38bdf8] mb-4 border-2 border-[#38bdf8] rounded-md overflow-hidden">
                        <DataRow label="JINA LA MTOTO" value={student.name} />
                        <div className="grid grid-cols-2 divide-x-2 divide-[#38bdf8]">
                          <DataRow label="UMRI" value={`${student.age || 'N/A'} MIAKA`} />
                          <DataRow label="JINSIA" value={student.gender === 'M' ? 'ME' : 'KE'} />
                        </div>
                        <DataRow label="JINA LA MZAZI" value={student.guardianName || 'N/A'} />
                        <DataRow label="SIMU YA MZAZI" value={student.guardianPhone || 'N/A'} />
                      </div>
                      <div className="border-2 border-[#38bdf8] rounded-md overflow-hidden">
                        <div className="grid grid-cols-4 bg-[#bae6fd] border-b-2 border-[#38bdf8] text-[8px] font-black text-[#0369a1] text-center py-1">
                          <div className="col-span-1 border-r-2 border-[#38bdf8]">MWEZI</div>
                          <div className="col-span-1 border-r-2 border-[#38bdf8]">ADA</div>
                          <div className="col-span-1 border-r-2 border-[#38bdf8]">CHAKULA</div>
                          <div className="col-span-1">HALI / PATA</div>
                        </div>
                        {MONTHS.map((m) => {
                          const adaPaidForMonth = studentPayments.filter(p => p.category === 'Ada' && p.month === m).reduce((acc, p) => acc + p.amount, 0);
                          const foodPaidForMonth = studentPayments.filter(p => p.category === 'Chakula' && p.month === m).reduce((acc, p) => acc + p.amount, 0);
                          const totalPaidMonth = adaPaidForMonth + foodPaidForMonth;
                          const isFullyPaid = totalPaidMonth >= (adaRate + foodRate);
                          return (
                            <div key={m} className="grid grid-cols-4 border-b border-[#38bdf8]/20 text-[9px] font-bold text-center items-center min-h-[40px] bg-white last:border-0">
                              <div className="col-span-1 border-r-2 border-[#38bdf8] bg-[#f0f9ff] h-full flex items-center justify-center text-[8px] uppercase">{m}</div>
                              <div className="col-span-1 border-r-2 border-[#38bdf8] h-full flex flex-col items-center justify-center py-1">
                                <span className={cn("text-[7px] font-black", adaPaidForMonth > 0 ? "text-blue-700" : "text-gray-300")}>
                                  {adaPaidForMonth > 0 ? adaPaidForMonth.toLocaleString() : "-"}
                                </span>
                                {adaPaidForMonth >= adaRate && <Check className="h-2.5 w-2.5 text-green-600 mt-0.5" />}
                              </div>
                              <div className="col-span-1 border-r-2 border-[#38bdf8] h-full flex flex-col items-center justify-center py-1">
                                <span className={cn("text-[7px] font-black", foodPaidForMonth > 0 ? "text-blue-700" : "text-gray-300")}>
                                  {foodPaidForMonth > 0 ? foodPaidForMonth.toLocaleString() : "-"}
                                </span>
                                {foodPaidForMonth >= foodRate && <Check className="h-2.5 w-2.5 text-green-600 mt-0.5" />}
                              </div>
                              <div className={cn("col-span-1 h-full flex items-center justify-center font-black", isFullyPaid ? "text-green-600" : totalPaidMonth > 0 ? "text-red-500" : "text-gray-300")}>
                                {totalPaidMonth > 0 ? totalPaidMonth.toLocaleString() : "-"}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="mt-4 border-2 border-[#38bdf8] bg-[#f0f9ff] p-3 rounded-md">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-black uppercase text-[#0369a1]">UNIFORM (TZS {uniformDue.toLocaleString()})</span>
                          <span className={cn("text-[10px] font-black", totalUniformPaid >= uniformDue ? "text-green-600" : "text-red-500")}>
                            {totalUniformPaid >= uniformDue ? "IMELIPWA" : `DENI: ${(uniformDue - totalUniformPaid).toLocaleString()}`}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button onClick={() => handleDownloadImage(student.id, student.name)} disabled={downloadingId === student.id} className="w-full h-16 bg-[#0369a1] text-white font-black uppercase rounded-2xl shadow-xl active:scale-95 transition-all">
                      {downloadingId === student.id ? "Inapakia..." : "PAKUA RIPOTI KAMILI (PNG)"}
                    </Button>
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          }) : (
            <div className="text-center py-20 bg-white/50 border-4 border-dashed border-[#38bdf8]/20 rounded-3xl">
              <p className="text-[10px] font-black text-[#0369a1]/40 uppercase tracking-widest">Hakuna data inayolingana na utafutaji wako.</p>
            </div>
          )}
        </Accordion>
      </div>
    </div>
  );
}

function FilterSelect({ label, value, options, onValueChange }: { label: string, value: string, options: any[], onValueChange: (v: string) => void }) {
  return (
    <div className="p-2 space-y-1 bg-[#f0f9ff]">
      <label className="text-[8px] font-bold text-[#0369a1] uppercase">{label}</label>
      <Select onValueChange={(v) => onValueChange(v === 'all' ? '' : v)} value={value || 'all'}>
        <SelectTrigger className="h-8 border-none bg-transparent font-bold text-[11px] p-0 shadow-none focus:ring-0">
          <SelectValue placeholder="WOTE" />
        </SelectTrigger>
        <SelectContent className="bg-white border-4 border-[#38bdf8] rounded-2xl">
          <SelectItem value="all" className="text-[11px] uppercase">WOTE</SelectItem>
          {options.map(o => <SelectItem key={o.id} value={o.id} className="text-[11px] uppercase">{o.name || o.year}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}

function PhotoCell({ label, photo, fallback }: { label: string, photo?: string, fallback?: React.ReactNode }) {
  return (
    <div className="text-center space-y-2">
      <div className="w-24 h-24 border-4 border-[#38bdf8] bg-white rounded-full flex items-center justify-center overflow-hidden shadow-xl">
        {photo ? <img src={photo} className="w-full h-full object-cover" alt={label} /> : (fallback || <User className="h-10 w-10 text-[#38bdf8]/30" />)}
      </div>
      <p className="text-[7px] font-black text-[#0369a1] uppercase tracking-widest">{label}</p>
    </div>
  );
}

function DataRow({ label, value }: { label: string, value: string }) {
  return (
    <div className="grid grid-cols-4 min-h-[32px] items-center border-b border-[#38bdf8]/10 last:border-0">
      <div className="col-span-1 bg-[#bae6fd] h-full flex items-center px-2 text-[8px] font-bold border-r-2 border-[#38bdf8] uppercase">{label}</div>
      <div className="col-span-3 h-full flex items-center px-2 font-black text-[#0369a1] text-[10px] uppercase bg-white">{value}</div>
    </div>
  );
}

function SummaryCard({ label, paid, total, icon, color, bg }: { label: string, paid: number, total: number, icon: React.ReactNode, color: string, bg: string }) {
  const percent = total > 0 ? (paid / total) * 100 : 0;
  return (
    <div className={cn("p-3 rounded-xl flex flex-col space-y-1 border-2 border-black/5 shadow-sm", bg)}>
      <div className="flex items-center gap-1.5">
        {icon}
        <span className="text-[8px] font-black uppercase text-black/60 tracking-tighter">{label}</span>
      </div>
      <div className="flex justify-between items-baseline">
        <p className={cn("text-[11px] font-black", color)}>{paid.toLocaleString()}</p>
        <span className="text-[7px] font-bold text-black/40">OF {total.toLocaleString()}</span>
      </div>
      <div className="w-full h-1.5 bg-black/5 rounded-full mt-1 overflow-hidden">
        <div 
          className={cn("h-full transition-all duration-1000", color.replace('text', 'bg'))} 
          style={{ width: `${Math.min(percent, 100)}%` }} 
        />
      </div>
      <p className={cn("text-[7px] font-black mt-0.5", color)}>{percent.toFixed(0)}% COMPLETED</p>
    </div>
  );
}
