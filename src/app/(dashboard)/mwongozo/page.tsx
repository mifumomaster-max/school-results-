
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  BookOpen, 
  UserPlus, 
  PlusCircle, 
  FileSpreadsheet, 
  Archive, 
  ShieldCheck, 
  CreditCard,
  CheckCircle2,
  ChevronRight,
  Info,
  Printer,
  BellRing
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function MwongozoPage() {
  const manuals = [
    {
      title: "USAJILI WA WANAFUNZI",
      icon: <UserPlus className="h-6 w-6" />,
      color: "text-blue-600",
      bg: "bg-blue-50",
      steps: [
        "Nenda kwenye 'Sajili Wanafunzi' kwenye menu.",
        "Chagua Darasa, Mkondo, na Mwaka wa masomo.",
        "Nakili majina kutoka Excel au andika majina (jina moja kwa kila mstari).",
        "Bonyeza 'Complete Registration' kuhifadhi wanafunzi wote kwa mkupuo."
      ]
    },
    {
      title: "KUINGIZA MATOKEO",
      icon: <PlusCircle className="h-6 w-6" />,
      color: "text-green-600",
      bg: "bg-green-50",
      steps: [
        "Nenda kwenye 'Weka Alama (Results)'.",
        "Chagua Somo na aina ya Mtihani husika.",
        "Ingiza alama za wanafunzi (0-100). Tumia alama ya (-) kwa mwanafunzi aliyekosekana (ABS).",
        "Bonyeza 'Hifadhi Alama' kupeleka data kwenye mfumo.",
        "Kumbuka: Ikiwa 'Kalamu ya Kuhariri' imefungwa Academic Office, hutaweza kubadili alama zilizohifadhiwa."
      ]
    },
    {
      title: "KABATI LA MATOKEO",
      icon: <Archive className="h-6 w-6" />,
      color: "text-amber-600",
      bg: "bg-amber-50",
      steps: [
        "Hii ni sehemu salama ya kuhifadhi matokeo ya kudumu (Snapshots).",
        "Ingiza PIN ya Academic Office kufungua kabati.",
        "Chagua darasa na mtihani unaotaka kuhifadhi, kisha bonyeza 'WEKA KWENYE KABATI'.",
        "Data hapa inajitegemea; hata ukifuta wanafunzi kwenye mfumo mkuu, faili la kabati litabaki na data zake vilevile."
      ]
    },
    {
      title: "RIPOTI ZA WANAFUNZI",
      icon: <FileSpreadsheet className="h-6 w-6" />,
      color: "text-purple-600",
      bg: "bg-purple-50",
      steps: [
        "Nenda kwenye 'Ripoti za Wanafunzi'.",
        "Chagua darasa na mtihani ili ripoti zitengenezwe kiotomatiki.",
        "Washa 'Modi ya Hariri' (Edit Mode) ili kuandika maoni (Remarks) na Tabia (Conduct).",
        "Bonyeza 'Print' kuchapa ripoti moja au 'Print All' kwa darasa zima.",
        "Saini na Tarehe zinatokea kiotomatiki kulingana na mipangilio ya Academic Office."
      ]
    },
    {
      title: "ACADEMIC OFFICE (ADMIN)",
      icon: <ShieldCheck className="h-6 w-6" />,
      color: "text-red-600",
      bg: "bg-red-50",
      steps: [
        "Tumia PIN yako (Default: 1340) kuingia.",
        "Weka Tarehe za kufunga na kufungua shule ambazo zitatokea kwenye ripoti.",
        "Weka majina ya saini (Teacher & Head) yatakayotokea kama mwandiko wa mkono.",
        "Andika 'Tangazo la Dashboard' ili kutoa taarifa fupi kwa watumiaji wote.",
        "Dhibiti 'Kalamu ya Kuhariri' ili kuzuia walimu kubadilisha alama bila ruhusa."
      ]
    },
    {
      title: "FEDHA NA ADA (MMILIKI)",
      icon: <CreditCard className="h-6 w-6" />,
      color: "text-cyan-600",
      bg: "bg-cyan-50",
      steps: [
        "Sajili wanafunzi wa ada kupitia 'Sajili Mlipaji'. Unaweza kupiga picha ya mtoto na mzazi.",
        "Tumia 'Rekodi Malipo' kuingiza pesa za Ada, Chakula, au Uniform.",
        "Mfumo utatengeneza Ujumbe (SMS) wa shukrani kwa mzazi kiotomatiki baada ya kila malipo.",
        "Kagua 'Hali ya Malipo' kuona wenye madeni na 'Vikumbusho' kuona waliomaliza muda wao wa chakula/ada."
      ]
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-6xl mx-auto pb-20 px-2">
      <div className="text-center space-y-2">
        <div className="bg-primary p-4 rounded-3xl w-16 h-16 flex items-center justify-center mx-auto shadow-lg mb-4">
          <BookOpen className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-3xl font-black text-primary font-headline uppercase tracking-tighter">MWONGOZO WA MATUMIZI YA MFUMO</h1>
        <p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest">Jifunze namna ya kuendesha mfumo wa HKDC kwa ufanisi</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {manuals.map((item, idx) => (
          <Card key={idx} className="border-4 border-primary/10 bg-white rounded-[2rem] overflow-hidden shadow-xl hover:scale-[1.02] transition-all">
            <div className={cn("p-6 flex items-center gap-4 border-b-2 border-primary/5", item.bg)}>
              <div className={cn("p-3 bg-white rounded-2xl shadow-sm", item.color)}>
                {item.icon}
              </div>
              <h2 className={cn("text-lg font-black uppercase tracking-tighter", item.color)}>
                {item.title}
              </h2>
            </div>
            <CardContent className="p-6 space-y-4">
              {item.steps.map((step, sIdx) => (
                <div key={sIdx} className="flex gap-3 items-start">
                  <div className="mt-1 bg-primary/10 h-5 w-5 rounded-full flex items-center justify-center shrink-0 border border-primary/20">
                    <span className="text-[10px] font-black text-primary">{sIdx + 1}</span>
                  </div>
                  <p className="text-[11px] font-bold text-primary/80 uppercase leading-relaxed">
                    {step}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-4 border-dashed border-primary/30 bg-primary/5 rounded-[2.5rem] p-8 text-center space-y-4">
        <Info className="h-10 w-10 text-primary/40 mx-auto" />
        <h3 className="text-primary font-black uppercase text-sm">Kidokezo Muhimu</h3>
        <p className="text-[10px] font-bold text-primary/60 uppercase max-w-2xl mx-auto leading-relaxed">
          Kila kipengele kimeundwa kulinda usalama wa data zako. Hakikisha unahifadhi kazi yako (Save) kabla ya kuhama ukurasa ili usipoteze mabadiliko uliyoyafanya. Kwa usaidizi zaidi, wasiliana na msimamizi wa mfumo.
        </p>
      </Card>
    </div>
  );
}
