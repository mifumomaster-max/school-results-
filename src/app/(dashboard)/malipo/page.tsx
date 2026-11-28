
"use client";

import { useState } from "react";
import { useTracker, FinanceStudent, FinancePayment, getValidityDays } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Wallet, 
  Users, 
  MessageSquare, 
  History, 
  PlusCircle, 
  Search,
  CheckCircle2,
  AlertCircle,
  Check,
  X,
  Clock,
  ClipboardCheck
} from "lucide-react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const MONTHS = [
  "Januari", "Februari", "Machi", "Aprili", "Mei", "Juni", 
  "Julai", "Agosti", "Septemba", "Oktoba", "Novemba", "Desemba"
];

export default function MalipoPage() {
  const { financeStudents, financePayments, addFinancePayment } = useTracker();
  const { toast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<FinanceStudent | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [smsMessage, setSmsMessage] = useState("");
  
  const [paymentForm, setPaymentForm] = useState({
    amount: "",
    category: "Ada" as FinancePayment['category'],
    month: MONTHS[new Date().getMonth()],
    year: new Date().getFullYear().toString()
  });

  const filteredStudents = financeStudents.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getAvailableMonths = (student: FinanceStudent) => {
    const studentPayments = financePayments.filter(p => p.studentId === student.id);
    const adaRate = student.adaRate || 30000;
    const foodRate = student.foodRate || 30000;

    return MONTHS.filter(month => {
      const adaPaid = studentPayments
        .filter(p => p.category === 'Ada' && p.month === month)
        .reduce((acc, p) => acc + p.amount, 0);
      
      const foodPaid = studentPayments
        .filter(p => p.category === 'Chakula' && p.month === month)
        .reduce((acc, p) => acc + p.amount, 0);
      
      return adaPaid < adaRate || foodPaid < foodRate;
    });
  };

  const getStudentCategoryPaid = (studentId: string, category: string, month?: string) => {
    return financePayments
      .filter(p => p.studentId === studentId && p.category === category && (month ? p.month === month : true))
      .reduce((acc, curr) => acc + curr.amount, 0);
  };

  const handleRecordPayment = async () => {
    if (selectedStudent && paymentForm.amount) {
      const amount = parseInt(paymentForm.amount);
      const vDays = getValidityDays(amount, paymentForm.category);
      
      try {
        await addFinancePayment({
          studentId: selectedStudent.id,
          amount,
          category: paymentForm.category,
          month: paymentForm.month,
          year: paymentForm.year,
          date: new Date().toISOString(),
          validityDays: vDays
        });
        
        const validityPart = vDays > 0 ? ` (Siku ${vDays})` : "";
        const msg = `IMETHIBITISHWA. NDUGU MZAZI WA ${selectedStudent.name.toUpperCase()}, tumepokea malipo ya TZS ${amount.toLocaleString()} kwa ajili ya ${paymentForm.category}${validityPart} (${paymentForm.month}). Asante. - THE HITLERS KIDSZONE DAYCARE CENTER (HKDC).`;
        
        setSmsMessage(msg);
        setIsRecording(false);
        setShowSuccessDialog(true);
        
        setPaymentForm({ ...paymentForm, amount: "" });
        toast({
          title: "Malipo Yamepokelewa",
          description: `TZS ${amount.toLocaleString()} imerekodiwa kwa ${selectedStudent.name}.`,
        });
      } catch (error) {
        console.error("Failed to record payment:", error);
        toast({
          variant: "destructive",
          title: "Kosa",
          description: "Imeshindwa kuhifadhi malipo. Tafadhali jaribu tena.",
        });
      }
    }
  };

  const sendConfirmationSMS = () => {
    if (!selectedStudent || !smsMessage) return;
    const url = `sms:${selectedStudent.guardianPhone}?body=${encodeURIComponent(smsMessage)}`;
    window.location.href = url;
    setShowSuccessDialog(false);
  };

  const currentValidityDays = getValidityDays(parseInt(paymentForm.amount) || 0, paymentForm.category);

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-500 bg-[#bae6fd] min-h-screen p-4 md:p-8">
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-[#0369a1] font-black uppercase text-2xl md:text-4xl tracking-tighter">UCHAMBUZI WA MAPATO NA ADA</h1>
        <p className="text-[#0369a1]/70 font-bold uppercase text-[10px] tracking-widest">Ada: 30k | Chakula: 30k (30d) | Uniform: 85k</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatCard label="Jumla ya Mapato" value={`TZS ${financePayments.reduce((acc, p) => acc + p.amount, 0).toLocaleString()}`} icon={<Wallet className="text-green-600" />} />
        <StatCard label="Wanafunzi wa Ada" value={financeStudents.length.toString()} icon={<Users className="text-blue-600" />} />
        <StatCard label="Malipo ya Leo" value={`TZS ${financePayments.filter(p => p.date.split('T')[0] === new Date().toISOString().split('T')[0]).reduce((acc, p) => acc + p.amount, 0).toLocaleString()}`} icon={<History className="text-purple-600" />} />
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#0369a1]/40" />
        <Input 
          placeholder="Tafuta mwanafunzi..." 
          className="pl-12 h-14 bg-white border-2 border-[#38bdf8] rounded-2xl font-bold text-[#0369a1]"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="border-4 border-[#38bdf8] rounded-[2rem] overflow-hidden bg-white shadow-2xl">
        <Table>
          <TableHeader className="bg-[#bae6fd]">
            <TableRow className="border-b-2 border-[#38bdf8]">
              <TableHead className="font-black text-[#0369a1] text-[11px] uppercase py-4">Mwanafunzi</TableHead>
              <TableHead className="font-black text-[#0369a1] text-[11px] uppercase text-center">Uniform (85k)</TableHead>
              <TableHead className="font-black text-[#0369a1] text-[11px] uppercase text-center">Ada ({paymentForm.month})</TableHead>
              <TableHead className="font-black text-[#0369a1] text-[11px] uppercase text-center">Chakula</TableHead>
              <TableHead className="font-black text-[#0369a1] text-[11px] uppercase text-right px-6">Hatua</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredStudents.map((student) => {
              const uniformPaid = getStudentCategoryPaid(student.id, "Uniform");
              const adaPaidMonth = getStudentCategoryPaid(student.id, "Ada", paymentForm.month);
              const foodPaidMonth = getStudentCategoryPaid(student.id, "Chakula", paymentForm.month);
              
              return (
                <TableRow key={student.id} className="border-b border-[#38bdf8]/20 hover:bg-[#f0f9ff] transition-colors">
                  <TableCell className="py-4">
                    <p className="font-black text-[#0369a1] text-sm uppercase">{student.name}</p>
                    <p className="text-[9px] font-bold text-muted-foreground uppercase">{student.guardianPhone}</p>
                  </TableCell>
                  <TableCell className="text-center">
                    {uniformPaid >= 85000 ? (
                      <Badge className="bg-green-100 text-green-700 border-green-200 flex items-center gap-1 justify-center">
                        <Check className="h-3 w-3" /> Kamilifu
                      </Badge>
                    ) : (
                      <Badge variant="destructive" className="bg-red-50 text-red-600 border-red-100 flex items-center gap-1 justify-center">
                        <X className="h-3 w-3" /> Deni: {(85000 - uniformPaid).toLocaleString()}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      <p className={cn("font-bold text-sm", adaPaidMonth >= 30000 ? "text-green-600" : "text-red-500")}>
                        {adaPaidMonth.toLocaleString()} / 30k
                      </p>
                      {adaPaidMonth >= 30000 && <Check className="h-4 w-4 text-green-600" />}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex flex-col items-center justify-center gap-1">
                      <div className="flex items-center gap-2">
                        <p className={cn("font-bold text-sm", foodPaidMonth >= 30000 ? "text-blue-600" : "text-red-500")}>
                          {foodPaidMonth.toLocaleString()} / 30k
                        </p>
                        {foodPaidMonth >= 30000 && <Check className="h-4 w-4 text-blue-600" />}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-right px-6">
                    <div className="flex justify-end gap-3">
                      <Button 
                        size="icon" 
                        variant="outline" 
                        className="h-10 w-10 rounded-xl border-2 border-[#38bdf8] text-[#0369a1] hover:bg-[#bae6fd]"
                        onClick={() => { 
                          const available = getAvailableMonths(student);
                          setSelectedStudent(student); 
                          setPaymentForm({
                            ...paymentForm,
                            month: available[0] || paymentForm.month
                          });
                          setIsRecording(true); 
                        }}
                      >
                        <PlusCircle className="h-5 w-5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isRecording} onOpenChange={setIsRecording}>
        <DialogContent className="bg-white border-8 border-[#38bdf8] rounded-[3rem] p-8 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[#0369a1] font-black uppercase text-center text-xl">REKODI MALIPO MPYA</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-[#0369a1] ml-2">Mwanafunzi</label>
              <div className="bg-[#f0f9ff] p-4 rounded-2xl border-2 border-[#38bdf8]/20 font-black text-[#0369a1] uppercase">
                {selectedStudent?.name}
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-[#0369a1] ml-2">Aina ya Malipo</label>
                <Select value={paymentForm.category} onValueChange={(v: any) => setPaymentForm({...paymentForm, category: v})}>
                  <SelectTrigger className="h-14 border-2 border-[#38bdf8]/30 rounded-2xl font-bold bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-2 border-[#38bdf8]">
                    <SelectItem value="Ada">Ada ya Shule</SelectItem>
                    <SelectItem value="Chakula">Chakula</SelectItem>
                    <SelectItem value="Uniform">Uniform</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-[#0369a1] ml-2">Mwezi</label>
                <Select value={paymentForm.month} onValueChange={(v) => setPaymentForm({...paymentForm, month: v})}>
                  <SelectTrigger className="h-14 border-2 border-[#38bdf8]/30 rounded-2xl font-bold bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-2 border-[#38bdf8]">
                    {selectedStudent ? getAvailableMonths(selectedStudent).map(m => (
                      <SelectItem key={m} value={m} className="font-bold">{m}</SelectItem>
                    )) : MONTHS.map(m => <SelectItem key={m} value={m} className="font-bold">{m}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-[#0369a1] ml-2">Kiasi (TZS)</label>
              <div className="relative">
                <Input 
                  type="number" 
                  value={paymentForm.amount || ""} 
                  onChange={(e) => setPaymentForm({...paymentForm, amount: e.target.value})}
                  placeholder="mf. 30000"
                  className="h-16 text-2xl font-black text-center text-[#0369a1] bg-[#f0f9ff] border-2 border-[#38bdf8] rounded-2xl shadow-inner"
                />
                {paymentForm.category !== 'Uniform' && (
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 bg-blue-100 px-3 py-1.5 rounded-xl border border-blue-300">
                    <Clock className="h-4 w-4 text-blue-700" />
                    <span className="text-[11px] font-black text-blue-800">SIKU {currentValidityDays}</span>
                  </div>
                )}
              </div>
              <p className="text-[9px] font-bold text-center text-[#0369a1]/60 uppercase mt-1">
                Kiwango: {paymentForm.category === 'Ada' ? '30k' : paymentForm.category === 'Chakula' ? '30k (30d)' : '85k'}
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button 
              onClick={handleRecordPayment} 
              className="w-full h-16 bg-[#0369a1] hover:bg-[#075985] text-white font-black uppercase tracking-widest rounded-2xl shadow-xl transition-all active:scale-95"
            >
              HIFADHI MALIPO SASA
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="bg-white border-8 border-[#38bdf8] rounded-[3rem] p-8 max-w-md">
          <DialogHeader>
            <div className="mx-auto bg-green-100 p-4 rounded-full mb-4"><ClipboardCheck className="h-12 w-12 text-green-600" /></div>
            <DialogTitle className="text-[#0369a1] font-black uppercase text-center text-xl">MALIPO YAMEHIFADHIWA!</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <Textarea 
              value={smsMessage} 
              onChange={(e) => setSmsMessage(e.target.value)} 
              className="min-h-[150px] bg-[#f0f9ff] border-2 border-[#38bdf8]/30 rounded-2xl font-bold text-[#0369a1] p-4 text-[11px] leading-relaxed resize-none" 
            />
          </div>
          <DialogFooter className="flex flex-col gap-3">
            <Button 
              onClick={sendConfirmationSMS} 
              className="w-full h-16 bg-green-600 hover:bg-green-700 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl flex items-center justify-center gap-3"
            >
              <MessageSquare className="h-5 w-5" /> TUMA SMS RASMI
            </Button>
            <Button variant="ghost" onClick={() => setShowSuccessDialog(false)} className="w-full h-12 text-[#0369a1]/60 font-black uppercase text-[10px]">FUNGA</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
  return (
    <Card className="border-4 border-[#38bdf8] bg-white rounded-3xl shadow-lg overflow-hidden">
      <CardContent className="p-6 flex items-center gap-4">
        <div className="p-4 rounded-2xl bg-[#f0f9ff] text-2xl">
          {icon}
        </div>
        <div>
          <p className="text-[10px] font-black uppercase text-[#0369a1]/60 tracking-widest">{label}</p>
          <p className="text-xl font-black text-[#0369a1]">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
