
"use client";

import { useState, useMemo } from "react";
import { useTracker, FinanceStudent, FinancePayment } from "@/lib/store";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Search, 
  CheckCircle2, 
  XCircle, 
  CreditCard, 
  Filter, 
  User, 
  ArrowRight,
  ClipboardList
} from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const MONTHS = [
  "Januari", "Februari", "Machi", "Aprili", "Mei", "Juni", 
  "Julai", "Agosti", "Septemba", "Oktoba", "Novemba", "Desemba"
];

export default function DetailedPaymentStatusPage() {
  const { financeStudents, financePayments, classes, streams, academicYears } = useTracker();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    yearId: academicYears.find(y => y.status === 'active')?.id || "",
    classId: "",
    streamId: "",
    category: "Ada" as "Ada" | "Chakula" | "Uniform",
    month: MONTHS[new Date().getMonth()]
  });

  const filteredData = useMemo(() => {
    // 1. Filter students by context
    const baseStudents = financeStudents.filter(s => {
      const matchesSearch = !searchTerm || s.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesYear = !filters.yearId || s.yearId === filters.yearId;
      const matchesClass = !filters.classId || s.classId === filters.classId;
      const matchesStream = !filters.streamId || s.streamId === filters.streamId;
      return matchesSearch && matchesYear && matchesClass && matchesStream;
    });

    const paid: any[] = [];
    const unpaid: any[] = [];

    baseStudents.forEach(student => {
      const payments = financePayments.filter(p => p.studentId === student.id);
      let target = 0;
      let actual = 0;

      if (filters.category === 'Uniform') {
        target = student.totalUniformDue || 85000;
        actual = payments.filter(p => p.category === 'Uniform').reduce((acc, p) => acc + p.amount, 0);
      } else {
        target = filters.category === 'Ada' ? (student.adaRate || 30000) : (student.foodRate || 30000);
        actual = payments
          .filter(p => p.category === filters.category && p.month === filters.month)
          .reduce((acc, p) => acc + p.amount, 0);
      }

      const isPaid = actual >= target;
      const item = { student, actual, target, debt: Math.max(0, target - actual) };

      if (isPaid) paid.push(item);
      else unpaid.push(item);
    });

    return { paid, unpaid };
  }, [financeStudents, financePayments, filters, searchTerm]);

  return (
    <div className="min-h-screen bg-[#bae6fd] pb-20 font-mono text-black p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="bg-white w-20 h-20 rounded-full flex items-center justify-center mx-auto border-4 border-[#38bdf8] shadow-lg mb-4">
            <ClipboardList className="h-10 w-10 text-[#0369a1]" />
          </div>
          <h1 className="text-[#0369a1] font-black text-2xl md:text-4xl uppercase tracking-tighter">HALI YA MALIPO KWA KINA</h1>
          <p className="text-[10px] font-bold text-[#0369a1]/70 uppercase tracking-widest">Kagua waliolipa na wasiolipa kulingana na machaguo yako</p>
        </div>

        {/* Filters */}
        <Card className="border-4 border-[#38bdf8] bg-white rounded-[2rem] shadow-xl overflow-hidden">
          <div className="bg-[#bae6fd] p-3 border-b-2 border-[#38bdf8] flex items-center gap-2">
            <Filter className="h-4 w-4 text-[#0369a1]" />
            <h2 className="text-[10px] font-black text-[#0369a1] uppercase">Chuja Taarifa Hapa</h2>
          </div>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <FilterBox label="MWAKA" value={filters.yearId} onChange={(v) => setFilters({...filters, yearId: v})} options={academicYears} />
              <FilterBox label="DARASA" value={filters.classId} onChange={(v) => setFilters({...filters, classId: v})} options={classes} />
              <FilterBox label="MKONDO" value={filters.streamId} onChange={(v) => setFilters({...filters, streamId: v})} options={streams} />
              <div className="space-y-1">
                <label className="text-[9px] font-black text-[#0369a1] uppercase ml-2">AINA</label>
                <Select value={filters.category} onValueChange={(v: any) => setFilters({...filters, category: v})}>
                  <SelectTrigger className="h-12 border-2 border-[#38bdf8]/30 rounded-xl font-bold bg-white"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-xl border-2 border-[#38bdf8]">
                    <SelectItem value="Ada">ADA YA SHULE</SelectItem>
                    <SelectItem value="Chakula">CHAKULA</SelectItem>
                    <SelectItem value="Uniform">UNIFORM</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-[#0369a1] uppercase ml-2">MWEZI</label>
                <Select 
                  disabled={filters.category === 'Uniform'} 
                  value={filters.month} 
                  onValueChange={(v) => setFilters({...filters, month: v})}
                >
                  <SelectTrigger className="h-12 border-2 border-[#38bdf8]/30 rounded-xl font-bold bg-white"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-xl border-2 border-[#38bdf8]">
                    {MONTHS.map(m => <SelectItem key={m} value={m}>{m.toUpperCase()}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="relative mt-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#0369a1]/40" />
              <input 
                placeholder="Tafuta mwanafunzi kwa jina..." 
                className="w-full h-14 pl-12 bg-[#f0f9ff] border-2 border-[#38bdf8]/30 rounded-2xl font-bold text-[#0369a1] outline-none focus:border-[#38bdf8] transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Results Tabs */}
        <Tabs defaultValue="unpaid" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-white/50 border-4 border-[#38bdf8] h-16 p-1 rounded-[1.5rem] mb-6 shadow-md">
            <TabsTrigger value="unpaid" className="rounded-xl data-[state=active]:bg-red-600 data-[state=active]:text-white font-black uppercase text-xs tracking-widest transition-all flex items-center gap-2">
              <XCircle className="h-4 w-4" /> WASIOLIPA ({filteredData.unpaid.length})
            </TabsTrigger>
            <TabsTrigger value="paid" className="rounded-xl data-[state=active]:bg-green-600 data-[state=active]:text-white font-black uppercase text-xs tracking-widest transition-all flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" /> WALIOLIPA ({filteredData.paid.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="unpaid">
            <Card className="border-4 border-red-500/30 bg-white rounded-[2.5rem] overflow-hidden shadow-2xl">
              <Table>
                <TableHeader className="bg-red-50">
                  <TableRow className="border-b-2 border-red-100">
                    <TableHead className="font-black text-red-700 text-[11px] uppercase py-5">Mwanafunzi</TableHead>
                    <TableHead className="font-black text-red-700 text-[11px] uppercase text-center">Darasa</TableHead>
                    <TableHead className="font-black text-red-700 text-[11px] uppercase text-center">Amelipa</TableHead>
                    <TableHead className="font-black text-red-700 text-[11px] uppercase text-center">Deni</TableHead>
                    <TableHead className="font-black text-red-700 text-[11px] uppercase text-right px-8">Hatua</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.unpaid.map(({ student, actual, target, debt }) => (
                    <TableRow key={student.id} className="border-b border-red-50 hover:bg-red-50/30 transition-colors">
                      <TableCell className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 border-2 border-red-200 rounded-full overflow-hidden bg-white flex items-center justify-center">
                            {student.studentPhoto ? <img src={student.studentPhoto} className="w-full h-full object-cover" /> : <User className="h-5 w-5 text-red-200" />}
                          </div>
                          <div>
                            <p className="font-black text-[#0369a1] text-sm uppercase">{student.name}</p>
                            <p className="text-[9px] font-bold text-muted-foreground uppercase">{student.guardianPhone}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-bold text-xs uppercase">
                        {classes.find(c => c.id === student.classId)?.name || "-"}
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="font-black text-xs text-orange-600">TZS {actual.toLocaleString()}</span>
                        <p className="text-[8px] font-bold text-muted-foreground uppercase">Target: {target.toLocaleString()}</p>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge className="bg-red-100 text-red-700 border-red-200 font-black text-[9px] uppercase tracking-wider">
                          DENI: {debt.toLocaleString()}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right px-8">
                        <Button 
                          onClick={() => router.push(`/owner/payments?studentId=${student.id}`)}
                          className="bg-[#0369a1] hover:bg-[#075985] text-white font-black uppercase text-[10px] rounded-xl h-10 px-4 shadow-lg flex items-center gap-2 group"
                        >
                          LIPA SASA <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredData.unpaid.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="py-20 text-center font-black text-muted-foreground uppercase text-[10px] tracking-widest">Hongera! Hakuna mwanafunzi anayedaiwa kwa machaguo haya.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="paid">
            <Card className="border-4 border-green-500/30 bg-white rounded-[2.5rem] overflow-hidden shadow-2xl">
              <Table>
                <TableHeader className="bg-green-50">
                  <TableRow className="border-b-2 border-green-100">
                    <TableHead className="font-black text-green-700 text-[11px] uppercase py-5">Mwanafunzi</TableHead>
                    <TableHead className="font-black text-green-700 text-[11px] uppercase text-center">Darasa</TableHead>
                    <TableHead className="font-black text-green-700 text-[11px] uppercase text-center">Kiasi Alicholipa</TableHead>
                    <TableHead className="font-black text-green-700 text-[11px] uppercase text-right px-8">Hali</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.paid.map(({ student, actual, target }) => (
                    <TableRow key={student.id} className="border-b border-green-50 hover:bg-green-50/30 transition-colors">
                      <TableCell className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 border-2 border-green-200 rounded-full overflow-hidden bg-white flex items-center justify-center">
                            {student.studentPhoto ? <img src={student.studentPhoto} className="w-full h-full object-cover" /> : <User className="h-5 w-5 text-green-200" />}
                          </div>
                          <div>
                            <p className="font-black text-[#0369a1] text-sm uppercase">{student.name}</p>
                            <p className="text-[9px] font-bold text-muted-foreground uppercase">{student.guardianPhone}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-bold text-xs uppercase">
                        {classes.find(c => c.id === student.classId)?.name || "-"}
                      </TableCell>
                      <TableCell className="text-center font-black text-xs text-green-700">
                        TZS {actual.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right px-8">
                        <div className="flex items-center justify-end gap-2 text-green-600 font-black uppercase text-[10px]">
                          <CheckCircle2 className="h-4 w-4" /> KAMILIFU
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredData.paid.length === 0 && (
                    <TableRow><TableCell colSpan={4} className="py-20 text-center font-black text-muted-foreground uppercase text-[10px] tracking-widest">Hakuna rekodi za waliolipa kulingana na machaguo yako.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function FilterBox({ label, value, onChange, options }: any) {
  return (
    <div className="space-y-1">
      <label className="text-[9px] font-black text-[#0369a1] uppercase ml-2">{label}</label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-12 border-2 border-[#38bdf8]/30 rounded-xl font-bold bg-white">
          <SelectValue placeholder="WOTE" />
        </SelectTrigger>
        <SelectContent className="rounded-xl border-2 border-[#38bdf8]">
          <SelectItem value="all">WOTE</SelectItem>
          {options.map((o: any) => <SelectItem key={o.id} value={o.id}>{o.name || o.year}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}
