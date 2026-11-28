
"use client";

import { useTracker, FinanceStudent, FinancePayment } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  BellRing, 
  MessageSquare, 
  User, 
  Clock, 
  Search,
  AlertTriangle,
  CreditCard,
  CalendarDays
} from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";

export default function OwnerRemindersPage() {
  const { financeStudents, financePayments } = useTracker();
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const getStudentReminders = (student: FinanceStudent) => {
    const studentPayments = financePayments.filter(p => p.studentId === student.id);
    const reminders: any[] = [];
    let needsReminder = false;
    let consolidatedMsg = "";

    const checkCategory = (category: 'Fees' | 'Food') => {
      const latest = studentPayments
        .filter(p => p.category === category)
        .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
      
      if (latest) {
        const paymentDate = new Date(latest.date);
        const expiryDate = new Date(latest.date);
        expiryDate.setDate(expiryDate.getDate() + (latest.validityDays || 0));
        expiryDate.setHours(0, 0, 0, 0);

        if (today >= expiryDate) {
          const diffMs = today.getTime() - expiryDate.getTime();
          const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
          
          reminders.push({
            type: category,
            paidDate: paymentDate.toLocaleDateString(),
            expiryDate: expiryDate.toLocaleDateString(),
            overdueDays: diffDays,
            amount: latest.amount
          });
          return true;
        }
      } else {
        reminders.push({
          type: category,
          noPayment: true
        });
        return true;
      }
      return false;
    };

    const feesNeeds = checkCategory('Fees');
    const foodNeeds = checkCategory('Food');
    needsReminder = feesNeeds || foodNeeds;

    if (needsReminder) {
      const detailParts = reminders.map(r => {
        if (r.noPayment) return `${r.type} (Never paid)`;
        return `${r.type}: Last payment of TZS ${r.amount.toLocaleString()} was made on ${r.paidDate}, expired on ${r.expiryDate}, and is now overdue by ${r.overdueDays} days.`;
      });

      consolidatedMsg = `DEAR PARENT OF ${student.name.toUpperCase()}, this is an official payment reminder. Please be informed that: ${detailParts.join(' | ')}. We kindly request you to complete these payments early to avoid service disruption. Thank you. - THE HITLERS KIDSZONE DAYCARE CENTER (HKDC).`;
    }

    return { needsReminder, reminders, message: consolidatedMsg };
  };

  const studentsToRemind = financeStudents
    .map(s => ({ student: s, ...getStudentReminders(s) }))
    .filter(r => r.needsReminder && r.student.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const sendSMS = (phone: string, msg: string) => {
    if (!phone) return;
    const url = `sms:${phone}?body=${encodeURIComponent(msg)}`;
    window.location.href = url;
  };

  return (
    <div className="min-h-screen bg-[#bae6fd] pb-20 font-mono text-black p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <div className="bg-white/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto border-4 border-[#38bdf8] shadow-lg animate-bounce">
            <BellRing className="h-10 w-10 text-[#0369a1]" />
          </div>
          <h1 className="text-[#0369a1] font-black text-2xl md:text-4xl uppercase tracking-tighter">PAYMENT REMINDERS</h1>
          <p className="text-[10px] font-bold text-[#0369a1]/70 uppercase tracking-widest text-center">Tracking Fee and Food expiry accurately</p>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#0369a1]/40" />
          <Input 
            placeholder="Search student..." 
            className="pl-12 h-14 bg-white border-2 border-[#38bdf8] rounded-2xl font-bold text-[#0369a1] shadow-xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="space-y-4">
          {studentsToRemind.length > 0 ? studentsToRemind.map(({ student, reminders, message }) => (
            <Card key={student.id} className="border-4 border-[#38bdf8] bg-white rounded-3xl overflow-hidden shadow-2xl transition-all hover:scale-[1.01]">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row justify-between gap-6">
                  <div className="flex gap-4">
                    <div className="w-20 h-20 bg-[#f0f9ff] border-4 border-[#38bdf8]/30 rounded-full flex items-center justify-center overflow-hidden shrink-0 shadow-md">
                      {student.studentPhoto ? (
                        <img src={student.studentPhoto} className="w-full h-full object-cover" alt="Student" />
                      ) : (
                        <User className="h-8 w-8 text-[#38bdf8]/30" />
                      )}
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-black text-[#0369a1] uppercase">{student.name}</h3>
                      <div className="space-y-2">
                        {reminders.map((r, i) => (
                          <div key={i} className="bg-red-50 border-l-4 border-red-500 p-2 rounded-r-lg">
                            <p className="text-[10px] font-black text-red-700 uppercase flex items-center gap-2">
                              <AlertTriangle className="h-3 w-3" /> {r.type} {r.noPayment ? "- NEVER PAID" : "- EXPIRED"}
                            </p>
                            {!r.noPayment && (
                              <div className="grid grid-cols-2 gap-x-4 mt-1 text-[8px] font-bold text-red-600/70 uppercase">
                                <span>Paid: {r.paidDate}</span>
                                <span>Expired: {r.expiryDate}</span>
                                <span className="text-red-800 font-black">Overdue: {r.overdueDays} Days</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button 
                      onClick={() => router.push(`/owner/payments?studentId=${student.id}`)}
                      className="h-14 px-6 bg-[#0369a1] hover:bg-[#075985] text-white font-black uppercase text-[10px] tracking-widest rounded-2xl shadow-xl flex items-center gap-3 transition-all active:scale-95"
                    >
                      <CreditCard className="h-5 w-5" /> MAKE PAYMENT
                    </Button>
                    <Button 
                      onClick={() => sendSMS(student.guardianPhone!, message)}
                      className="h-14 px-6 bg-green-600 hover:bg-green-700 text-white font-black uppercase text-[10px] tracking-widest rounded-2xl shadow-xl flex items-center gap-3 transition-all active:scale-95"
                    >
                      <MessageSquare className="h-5 w-5" /> SEND SMS
                    </Button>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-[#f0f9ff] border-2 border-[#38bdf8]/20 rounded-2xl relative">
                  <div className="absolute -top-3 left-6 bg-white px-3 py-1 border-2 border-[#38bdf8]/20 rounded-full text-[8px] font-black text-[#0369a1] uppercase flex items-center gap-1">
                    <CalendarDays className="h-2 w-2" /> Message Template Preview
                  </div>
                  <p className="text-[11px] font-bold text-[#0369a1] leading-relaxed italic">
                    "{message}"
                  </p>
                </div>
              </CardContent>
            </Card>
          )) : (
            <div className="text-center py-20 bg-white/50 border-4 border-dashed border-[#38bdf8]/20 rounded-[3rem] space-y-4">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto border-2 border-green-200">
                <BellRing className="h-8 w-8 text-green-600 opacity-50" />
              </div>
              <p className="text-[10px] font-black text-[#0369a1]/40 uppercase tracking-widest leading-relaxed">No students have overdue payments.<br/>Everything is up to date!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
