
"use client";

import { useState, useEffect, Suspense } from "react";
import { useTracker, FinanceStudent, FinancePayment, getValidityDays } from "@/lib/store";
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
import { Textarea } from "@/components/ui/textarea";
import { 
  PlusCircle, 
  Search, 
  Clock, 
  MessageSquare,
  User,
  History,
  ArrowLeft,
  ClipboardCheck,
  CheckCircle2,
  BellRing,
  Check
} from "lucide-react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useSearchParams, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const MONTHS = [
  "January", "February", "March", "April", "May", "June", 
  "July", "August", "September", "October", "November", "December"
];

function PaymentsContent() {
  const { classes, streams, academicYears, financeStudents, financePayments, addFinancePayment } = useTracker();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState({ classId: "", streamId: "", yearId: "" });
  const [paymentForms, setPaymentForms] = useState<Record<string, any>>({});
  const [openStudentId, setOpenStudentId] = useState<string | undefined>(undefined);
  
  const directStudentId = searchParams.get('studentId');

  // SMS Success Dialog States
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [smsMessage, setSmsMessage] = useState("");
  const [registeredData, setRegisteredData] = useState<any>(null);

  useEffect(() => {
    if (directStudentId) {
      setOpenStudentId(directStudentId);
    }
  }, [directStudentId]);

  const filteredStudents = financeStudents.filter(s => {
    if (directStudentId) return s.id === directStudentId;
    const matchesSearch = !searchTerm || s.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = !filter.classId || s.classId === filter.classId;
    const matchesStream = !filter.streamId || s.streamId === filter.streamId;
    const matchesYear = !filter.yearId || s.yearId === filter.yearId;
    return matchesSearch && matchesClass && matchesStream && matchesYear;
  });

  const getAvailableMonths = (student: FinanceStudent) => {
    const studentPayments = financePayments.filter(p => p.studentId === student.id);
    const adaRate = student.adaRate || 30000;
    const foodRate = student.foodRate || 30000;

    return MONTHS.filter(month => {
      const feesPaid = studentPayments
        .filter(p => p.category === 'Fees' && p.month === month)
        .reduce((acc, p) => acc + p.amount, 0);
      
      const foodPaid = studentPayments
        .filter(p => p.category === 'Food' && p.month === month)
        .reduce((acc, p) => acc + p.amount, 0);
      
      return feesPaid < adaRate || foodPaid < foodRate;
    });
  };

  const handleInputChange = (studentId: string, field: string, value: any) => {
    setPaymentForms(prev => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || {
          adaAmount: "",
          foodAmount: "",
          uniformAmount: "",
          month: getAvailableMonths(financeStudents.find(s => s.id === studentId)!)[0] || MONTHS[new Date().getMonth()],
          year: new Date().getFullYear().toString()
        }),
        [field]: value
      }
    }));
  };

  const handleRecordAllPayments = async (student: FinanceStudent) => {
    const available = getAvailableMonths(student);
    const form = paymentForms[student.id] || {
      adaAmount: "",
      foodAmount: "",
      uniformAmount: "",
      month: available[0] || MONTHS[new Date().getMonth()],
      year: new Date().getFullYear().toString()
    };

    const fees = parseInt(form.adaAmount) || 0;
    const food = parseInt(form.foodAmount) || 0;
    const uniform = parseInt(form.uniformAmount) || 0;

    if (fees === 0 && food === 0 && uniform === 0) {
      toast({ variant: "destructive", title: "Error", description: "Please enter a payment amount." });
      return;
    }

    const currentYearStr = academicYears.find(y => y.id === student.yearId)?.year || new Date().getFullYear().toString();
    const dateStr = new Date().toISOString();
    let parts: string[] = [];
    let total = 0;

    const paymentMonth = form.month;

    try {
      if (fees > 0) {
        const vDays = getValidityDays(fees, 'Fees');
        await addFinancePayment({
          studentId: student.id,
          amount: fees,
          category: 'Fees',
          month: paymentMonth,
          year: form.year,
          date: dateStr,
          validityDays: vDays
        });
        parts.push(`Fees (${paymentMonth} - ${vDays} Days) TZS ${fees.toLocaleString()}`);
        total += fees;
      }

      if (food > 0) {
        const vDays = getValidityDays(food, 'Food');
        await addFinancePayment({
          studentId: student.id,
          amount: food,
          category: 'Food',
          month: paymentMonth,
          year: form.year,
          date: dateStr,
          validityDays: vDays
        });
        parts.push(`Food (${paymentMonth} - ${vDays} Days) TZS ${food.toLocaleString()}`);
        total += food;
      }

      if (uniform > 0) {
        await addFinancePayment({
          studentId: student.id,
          amount: uniform,
          category: 'Uniform',
          month: 'Initial',
          year: currentYearStr,
          date: dateStr
        });
        parts.push(`Uniform TZS ${uniform.toLocaleString()}`);
        total += uniform;
      }

      const msg = `CONFIRMED. Dear parent of ${student.name.toUpperCase()}, we have received payment for: ${parts.join(', ')}. Total: TZS ${total.toLocaleString()}. Thank you. - THE HITLERS KIDSZONE DAYCARE CENTER.`;
      
      setRegisteredData({ ...student, id: student.id });
      setSmsMessage(msg);
      setShowSuccessDialog(true);

      handleInputChange(student.id, "adaAmount", "");
      handleInputChange(student.id, "foodAmount", "");
      handleInputChange(student.id, "uniformAmount", "");
    } catch (error) {
      console.error("Failed to record payments:", error);
      toast({ variant: "destructive", title: "Error", description: "Failed to record payment. Please try again." });
    }
  };

  const sendConfirmationSMS = () => {
    if (!registeredData || !smsMessage) return;
    const url = `sms:${registeredData.guardianPhone}?body=${encodeURIComponent(smsMessage)}`;
    window.location.href = url;
    setShowSuccessDialog(false);
  };

  return (
    <div className="min-h-screen bg-[#bae6fd] pb-20 font-mono text-black">
      <div className="p-6 text-center space-y-2">
        <h1 className="text-[#0369a1] font-black text-2xl uppercase tracking-tighter">CONTRIBUTION PAYMENTS</h1>
        <p className="text-[10px] font-bold text-[#0369a1]/70 uppercase tracking-widest">Fees: 30k (30d) | Food: 30k (30d) | Uniform: 85k</p>
      </div>

      <div className="px-2 md:px-4 space-y-4 max-w-4xl mx-auto mb-6">
        {directStudentId ? (
          <div className="flex flex-col gap-4 mb-2">
            <Button 
              onClick={() => router.push('/owner/reminders')} 
              className="w-full h-14 bg-[#0369a1] text-white font-black uppercase text-xs rounded-2xl shadow-xl flex items-center justify-center gap-3 hover:bg-[#075985] transition-all"
            >
              <ArrowLeft className="h-6 w-6" /> BACK TO REMINDERS
            </Button>
            <div className="bg-white p-4 border-4 border-[#38bdf8] rounded-2xl shadow-md flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-xl"><BellRing className="h-6 w-6 text-blue-600" /></div>
              <div>
                <p className="text-[10px] font-black text-[#0369a1] uppercase tracking-widest">PAYMENT FOR REMINDER</p>
                <p className="text-sm font-black text-[#0369a1] uppercase">{filteredStudents[0]?.name}</p>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="border-2 border-[#38bdf8] bg-white rounded-xl overflow-hidden shadow-sm">
              <div className="bg-[#bae6fd] border-b-2 border-[#38bdf8] p-2 text-center">
                <h4 className="text-[10px] font-black uppercase text-[#0369a1]">FILTER LIST</h4>
              </div>
              <div className="grid grid-cols-3 divide-x-2 divide-[#38bdf8]">
                <FilterSelect label="CLASS" value={filter.classId} options={classes} onValueChange={(v) => setFilter({...filter, classId: v})} />
                <FilterSelect label="STREAM" value={filter.streamId} options={streams} onValueChange={(v) => setFilter({...filter, streamId: v})} />
                <FilterSelect label="YEAR" value={filter.yearId} options={academicYears} onValueChange={(v) => setFilter({...filter, yearId: v})} />
              </div>
            </div>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#0369a1]/40" />
              <input 
                placeholder="Search student..." 
                className="w-full pl-12 h-14 bg-white border-2 border-[#38bdf8] rounded-2xl font-bold text-[#0369a1] shadow-sm outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </>
        )}

        <Accordion type="single" collapsible className="space-y-4" value={openStudentId} onValueChange={setOpenStudentId}>
          {filteredStudents.map((student) => {
            const availableMonths = getAvailableMonths(student);
            const studentForm = paymentForms[student.id] || {
              adaAmount: "",
              foodAmount: "",
              uniformAmount: "",
              month: availableMonths[0] || MONTHS[new Date().getMonth()],
              year: new Date().getFullYear().toString()
            };

            const studentPayments = financePayments.filter(p => p.studentId === student.id);
            const totalUniform = studentPayments.filter(p => p.category === 'Uniform').reduce((acc, p) => acc + p.amount, 0);
            
            const adaRate = student.adaRate || 30000;
            const foodRate = student.foodRate || 30000;
            const uniformRate = student.totalUniformDue || 85000;
            
            const feesPaidForMonth = studentPayments.filter(p => p.category === 'Fees' && p.month === studentForm.month).reduce((acc, p) => acc + p.amount, 0);
            const foodPaidForMonth = studentPayments.filter(p => p.category === 'Food' && p.month === studentForm.month).reduce((acc, p) => acc + p.amount, 0);
            
            const feesDebt = Math.max(0, adaRate - feesPaidForMonth);
            const foodDebt = Math.max(0, foodRate - foodPaidForMonth);
            const uniformDebt = Math.max(0, uniformRate - totalUniform);

            const isUniformPaid = totalUniform >= uniformRate;
            
            const vDaysFees = getValidityDays(parseInt(studentForm.adaAmount) || 0, 'Fees');
            const vDaysFood = getValidityDays(parseInt(studentForm.foodAmount) || 0, 'Food');
            
            return (
              <AccordionItem key={student.id} value={student.id} className="border-2 border-[#38bdf8] bg-white rounded-xl overflow-hidden shadow-lg">
                <AccordionTrigger className="px-4 py-4 hover:no-underline hover:bg-[#f0f9ff]">
                  <div className="flex items-center gap-4 text-left">
                    <div className="w-14 h-14 border-2 border-[#38bdf8] rounded-full overflow-hidden bg-white flex items-center justify-center shadow-md">
                      {student.studentPhoto ? <img src={student.studentPhoto} className="w-full h-full object-cover" alt="Student" /> : <User className="h-6 w-6 text-[#38bdf8]/30" />}
                    </div>
                    <div>
                      <p className="font-black text-[#0369a1] text-sm uppercase">{student.name}</p>
                      <span className="text-[8px] font-black bg-green-100 text-green-700 px-1 rounded uppercase">REG DATE: {new Date(student.registrationDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="bg-[#f8fafc] p-6 border-t-2 border-[#38bdf8]/20">
                  <div className="space-y-6">
                    {availableMonths.length > 0 || !isUniformPaid ? (
                      <div className="space-y-4">
                        <div className="bg-[#f0f9ff] border-2 border-dashed border-[#38bdf8]/40 p-4 rounded-xl flex flex-col md:flex-row gap-4 justify-between items-center">
                          <div className="space-y-1">
                            <p className="text-[9px] font-black uppercase text-[#0369a1]">STATUS FOR {studentForm.month.toUpperCase()}</p>
                            <div className="flex gap-3">
                              <div className="flex items-center gap-1.5">
                                <div className={cn("w-2 h-2 rounded-full", feesDebt > 0 ? "bg-red-500" : "bg-green-500")} />
                                <span className={cn("text-[10px] font-black", feesDebt > 0 ? "text-red-600" : "text-green-600")}>
                                  FEES: {feesPaidForMonth.toLocaleString()} / {adaRate.toLocaleString()}
                                </span>
                                {feesDebt === 0 && <Check className="h-3 w-3 text-green-600" />}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <div className={cn("w-2 h-2 rounded-full", foodDebt > 0 ? "bg-red-500" : "bg-green-500")} />
                                <span className={cn("text-[10px] font-black", foodDebt > 0 ? "text-red-600" : "text-green-600")}>
                                  FOOD: {foodPaidForMonth.toLocaleString()} / {foodRate.toLocaleString()}
                                </span>
                                {foodDebt === 0 && <Check className="h-3 w-3 text-green-600" />}
                              </div>
                            </div>
                          </div>
                          <div className="text-center md:text-right">
                            <p className="text-[8px] font-bold text-[#0369a1]/60 uppercase">MONTHLY DEBT TOTAL</p>
                            <p className="text-lg font-black text-[#0369a1]">TZS {(feesDebt + foodDebt).toLocaleString()}</p>
                          </div>
                        </div>

                        <div className="bg-white p-4 rounded-xl border-2 border-[#38bdf8]/20 space-y-4 shadow-sm">
                          <div className="flex items-center gap-2 border-b border-[#38bdf8]/20 pb-2">
                            <PlusCircle className="h-4 w-4 text-[#0369a1]" />
                            <h4 className="text-[10px] font-black uppercase text-[#0369a1]">ENTER NEW PAYMENT</h4>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                              <label className="text-[9px] font-black uppercase text-[#0369a1] ml-1">Payment Month</label>
                              <Select value={studentForm.month} onValueChange={(v) => handleInputChange(student.id, "month", v)}>
                                <SelectTrigger className="h-10 border-2 border-[#38bdf8]/30 rounded-lg font-bold bg-[#f0f9ff]">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-2 border-[#38bdf8]">
                                  {availableMonths.map(m => <SelectItem key={m} value={m} className="font-bold">{m}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-1">
                              <label className="text-[9px] font-black uppercase text-blue-700 ml-1">FEES (TZS)</label>
                              <div className="relative">
                                <Input 
                                  type="number" 
                                  value={studentForm.adaAmount} 
                                  onChange={(e) => handleInputChange(student.id, "adaAmount", e.target.value)} 
                                  placeholder={feesDebt > 0 ? `Debt: ${feesDebt}` : "Paid"} 
                                  disabled={feesDebt === 0}
                                  className={cn("h-12 border-2", feesDebt > 0 ? "border-blue-200" : "border-green-200 bg-green-50 opacity-50")} 
                                />
                                {vDaysFees > 0 && (
                                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                                    <span className="text-[8px] font-black text-blue-700">D:{vDaysFees}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] font-black uppercase text-green-700 ml-1">FOOD (TZS)</label>
                              <div className="relative">
                                <Input 
                                  type="number" 
                                  value={studentForm.foodAmount} 
                                  onChange={(e) => handleInputChange(student.id, "foodAmount", e.target.value)} 
                                  placeholder={foodDebt > 0 ? `Debt: ${foodDebt}` : "Paid"}
                                  disabled={foodDebt === 0}
                                  className={cn("h-12 border-2", foodDebt > 0 ? "border-green-200" : "border-green-200 bg-green-50 opacity-50")} 
                                />
                                {vDaysFood > 0 && (
                                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 bg-green-50 px-1.5 py-0.5 rounded border border-green-200">
                                    <span className="text-[8px] font-black text-green-700">D:{vDaysFood}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="space-y-1">
                              <label className="text-[9px] font-black uppercase text-purple-700 ml-1">UNIFORM (TZS)</label>
                              {isUniformPaid ? (
                                <div className="h-12 border-2 border-green-300 bg-green-50 rounded-lg flex items-center justify-center gap-2">
                                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                                  <span className="text-[10px] font-black text-green-700 uppercase">ALREADY PAID</span>
                                </div>
                              ) : (
                                <Input 
                                  type="number" 
                                  value={studentForm.uniformAmount} 
                                  onChange={(e) => handleInputChange(student.id, "uniformAmount", e.target.value)} 
                                  placeholder={`Debt: ${uniformDebt}`} 
                                  className="h-12 border-2 border-purple-200" 
                                />
                              )}
                            </div>
                          </div>
                          <Button onClick={() => handleRecordAllPayments(student)} className="w-full h-14 bg-[#0369a1] hover:bg-[#075985] text-white font-black uppercase tracking-widest rounded-xl shadow-lg">
                            <PlusCircle className="h-5 w-5 mr-2" /> RECORD PAYMENT NOW
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-green-50 p-8 rounded-xl border-2 border-green-200 text-center space-y-3">
                        <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto" />
                        <h4 className="font-black text-green-800 uppercase text-sm">ALL PAYMENTS COMPLETE FOR THIS YEAR</h4>
                        <p className="text-[10px] font-bold text-green-700 uppercase">This student has cleared all Fees, Food, and Uniform contributions.</p>
                      </div>
                    )}

                    <div className="bg-white p-4 rounded-xl border-2 border-[#38bdf8]/20 space-y-3">
                      <div className="flex items-center justify-between w-full border-b border-[#38bdf8]/20 pb-2">
                        <div className="flex items-center gap-2">
                          <History className="h-4 w-4 text-[#0369a1]" />
                          <h4 className="text-[10px] font-black uppercase text-[#0369a1]">RECENT PAYMENT HISTORY</h4>
                        </div>
                      </div>
                      <div className="space-y-2 pt-2">
                        <div className="max-h-[200px] overflow-auto space-y-2">
                          {studentPayments.length > 0 ? studentPayments.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10).map((p, idx) => (
                            <div key={idx} className="flex justify-between items-center bg-[#f0f9ff] p-2 rounded-lg border border-[#38bdf8]/10">
                              <div>
                                <p className="text-[10px] font-black text-[#0369a1] uppercase">{p.category} ({p.month})</p>
                                <p className="text-[8px] font-bold text-muted-foreground uppercase">{new Date(p.date).toLocaleDateString()}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-[10px] font-black text-green-700">TZS {p.amount.toLocaleString()}</p>
                                {p.validityDays && <p className="text-[8px] font-bold text-blue-600">+{p.validityDays} Days</p>}
                              </div>
                            </div>
                          )) : (
                            <p className="text-[9px] font-bold text-center text-muted-foreground py-4 uppercase">No records found.</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </div>

      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="bg-white border-8 border-[#38bdf8] rounded-[3rem] p-8 max-w-md">
          <DialogHeader>
            <div className="mx-auto bg-green-100 p-4 rounded-full mb-4"><ClipboardCheck className="h-12 w-12 text-green-600" /></div>
            <DialogTitle className="text-[#0369a1] font-black uppercase text-center text-xl">PAYMENT RECORDED!</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <Textarea value={smsMessage} onChange={(e) => setSmsMessage(e.target.value)} className="min-h-[150px] bg-[#f0f9ff] border-2 border-[#38bdf8]/30 rounded-2xl font-bold text-[#0369a1] p-4 text-[11px] leading-relaxed resize-none" />
          </div>
          <DialogFooter className="flex flex-col gap-3">
            <Button onClick={sendConfirmationSMS} className="w-full h-16 bg-green-600 hover:bg-green-700 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl flex items-center justify-center gap-3">
              <MessageSquare className="h-5 w-5" /> SEND OFFICIAL SMS
            </Button>
            <Button variant="ghost" onClick={() => setShowSuccessDialog(false)} className="w-full h-12 text-[#0369a1]/60 font-black uppercase text-[10px]">CLOSE</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FilterSelect({ label, value, options, onValueChange }: { label: string, value: string, options: any[], onValueChange: (v: string) => void }) {
  return (
    <div className="p-2 space-y-1 bg-[#f0f9ff]">
      <label className="text-[8px] font-bold text-[#0369a1] uppercase">{label}</label>
      <Select onValueChange={(v) => onValueChange(v === 'all' ? '' : v)} value={value || 'all'}>
        <SelectTrigger className="h-8 border-none bg-transparent font-bold text-[11px] p-0 shadow-none focus:ring-0">
          <SelectValue placeholder="ALL" />
        </SelectTrigger>
        <SelectContent className="bg-white border-2 border-[#38bdf8]">
          <SelectItem value="all" className="text-[11px] uppercase">ALL</SelectItem>
          {options.map(o => <SelectItem key={o.id} value={o.id} className="text-[11px] uppercase">{o.name || o.year}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}

export default function OwnerPaymentsPage() {
  return (
    <Suspense fallback={<div className="p-20 text-center uppercase font-black text-primary">Inapakia Malipo...</div>}>
      <PaymentsContent />
    </Suspense>
  );
}
