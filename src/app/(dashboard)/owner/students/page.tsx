
"use client";

import { useState, useRef, useEffect } from "react";
import { useTracker, getValidityDays } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  Camera, 
  User, 
  CheckCircle2, 
  Image as ImageIcon, 
  Loader2,
  X,
  CreditCard,
  MessageSquare,
  ClipboardCheck,
  CalendarDays,
  Check,
  Clock
} from "lucide-react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const MONTHS = [
  "Januari", "Februari", "Machi", "Aprili", "Mei", "Juni", 
  "Julai", "Agosti", "Septemba", "Oktoba", "Novemba", "Desemba"
];

export default function OwnerFinanceRegistration() {
  const { classes, streams, academicYears, addFinanceStudent, addFinancePayment } = useTracker();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "M" as "M" | "F",
    guardianName: "",
    guardianPhone: "",
    healthStatus: "MZIMA",
    address: "",
    registrationDate: new Date().toISOString().split('T')[0],
    classId: "",
    streamId: "",
    yearId: "",
    totalUniformDue: "85000",
    adaRate: "30000", 
    foodRate: "30000",
  });

  const [selectedAdaMonths, setSelectedAdaMonths] = useState<string[]>([]);
  const [selectedFoodMonths, setSelectedFoodMonths] = useState<string[]>([]);
  const [studentPhoto, setStudentPhoto] = useState<string | null>(null);
  const [guardianPhoto, setGuardianPhoto] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [registeredData, setRegisteredData] = useState<any>(null);
  const [smsMessage, setSmsMessage] = useState("");
  
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraTarget, setCameraTarget] = useState<"student" | "guardian" | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let activeStream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        activeStream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: "environment" } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = activeStream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        toast({ variant: "destructive", title: "Kamera", description: "Imeshindwa kufungua kamera." });
        setIsCameraOpen(false);
      }
    };

    if (isCameraOpen) {
      startCamera();
    }

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isCameraOpen, toast]);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const maxWidth = 400; 
      const scale = maxWidth / video.videoWidth;
      canvas.width = maxWidth;
      canvas.height = video.videoHeight * scale;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        if (cameraTarget === "student") setStudentPhoto(dataUrl);
        else if (cameraTarget === "guardian") setGuardianPhoto(dataUrl);
        setIsCameraOpen(false);
        setCameraTarget(null);
      }
    }
  };

  const toggleMonth = (month: string, type: 'ada' | 'food') => {
    if (type === 'ada') {
      setSelectedAdaMonths(prev => 
        prev.includes(month) ? prev.filter(m => m !== month) : [...prev, month]
      );
    } else {
      setSelectedFoodMonths(prev => 
        prev.includes(month) ? prev.filter(m => m !== month) : [...prev, month]
      );
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.classId || !formData.name || !formData.guardianPhone) {
      toast({ variant: "destructive", title: "HITILAFU", description: "TAFADHALI JAZA JINA, SIMU NA DARASA." });
      return;
    }
    setIsSubmitting(true);
    try {
      const studentPayload = {
        ...formData,
        age: parseInt(formData.age) || 0,
        totalUniformDue: parseInt(formData.totalUniformDue) || 0,
        studentPhoto: studentPhoto || "",
        guardianPhoto: guardianPhoto || "",
      };
      
      const studentId = await addFinanceStudent(studentPayload as any);

      const adaRate = parseInt(formData.adaRate) || 0;
      const foodRate = parseInt(formData.foodRate) || 0;
      const uniformAmt = parseInt(formData.totalUniformDue) || 0;
      
      const adaVDays = getValidityDays(adaRate, 'Ada');
      const foodVDays = getValidityDays(foodRate, 'Chakula');

      if (uniformAmt > 0) {
        await addFinancePayment({
          studentId,
          amount: uniformAmt,
          category: 'Uniform',
          month: 'Initial',
          year: academicYears.find(y => y.id === formData.yearId)?.year || new Date().getFullYear().toString(),
          date: new Date().toISOString()
        });
      }

      for (const m of selectedAdaMonths) {
        await addFinancePayment({
          studentId: studentId,
          amount: adaRate,
          category: 'Ada',
          month: m,
          year: academicYears.find(y => y.id === formData.yearId)?.year || new Date().getFullYear().toString(),
          date: new Date().toISOString(),
          validityDays: adaVDays
        });
      }

      for (const m of selectedFoodMonths) {
        await addFinancePayment({
          studentId: studentId,
          amount: foodRate,
          category: 'Chakula',
          month: m,
          year: academicYears.find(y => y.id === formData.yearId)?.year || new Date().getFullYear().toString(),
          date: new Date().toISOString(),
          validityDays: foodVDays
        });
      }

      const totalAda = selectedAdaMonths.length * adaRate;
      const totalFood = selectedFoodMonths.length * foodRate;
      const grandTotal = totalAda + totalFood + uniformAmt;

      const adaPart = selectedAdaMonths.length > 0 ? `Ada (${selectedAdaMonths.join(', ')}) TZS ${totalAda.toLocaleString()}, ` : "";
      const foodPart = selectedFoodMonths.length > 0 ? `Chakula (${selectedFoodMonths.join(', ')} - Siku ${foodVDays}) TZS ${totalFood.toLocaleString()}, ` : "";
      const uniPart = uniformAmt > 0 ? `Uniform TZS ${uniformAmt.toLocaleString()}. ` : "";

      const msg = `USAJILI UMEKAMILIKA. NDUGU MZAZI WA ${formData.name.toUpperCase()}, mwanafunzi amesajiliwa kikamilifu. Tumepokea malipo ya: ${adaPart}${foodPart}${uniPart}Jumla kuu: TZS ${grandTotal.toLocaleString()}. Karibu sana. - THE HITLERS KIDSZONE DAYCARE CENTER (HKDC).`;
      
      setRegisteredData({ ...studentPayload, id: studentId });
      setSmsMessage(msg);
      setShowSuccessDialog(true);
      
      setFormData({
        ...formData,
        name: "", age: "", guardianName: "", guardianPhone: "", address: "",
      });
      setSelectedAdaMonths([]);
      setSelectedFoodMonths([]);
      setStudentPhoto(null);
      setGuardianPhoto(null);
    } catch (error) {
      console.error("Failed to register finance student:", error);
      toast({ variant: "destructive", title: "KOSA", description: "JARIBU TENA BAADAE." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const sendConfirmationSMS = () => {
    if (!registeredData || !smsMessage) return;
    const url = `sms:${registeredData.guardianPhone}?body=${encodeURIComponent(smsMessage)}`;
    window.location.href = url;
    setShowSuccessDialog(false);
  };

  const calculatedFoodDays = getValidityDays(parseInt(formData.foodRate) || 0, 'Chakula');

  return (
    <div className="min-h-screen bg-[#bae6fd] pb-20 font-mono text-black">
      <div className="p-6 text-center">
        <h1 className="text-[#0369a1] font-black text-2xl uppercase tracking-tighter">USIMAMIZI WA ADA (FINANCE)</h1>
        <p className="text-[10px] font-bold text-[#0369a1]/70 uppercase tracking-widest mt-1">Sajili mwanafunzi na chagua miezi ya malipo</p>
      </div>

      <form onSubmit={handleRegister} className="p-2 md:p-4 space-y-4 max-w-2xl mx-auto">
        <div className="border-2 border-[#38bdf8] bg-white rounded-sm overflow-hidden shadow-sm">
          <div className="bg-[#bae6fd] border-b-2 border-[#38bdf8] p-2">
            <h4 className="text-[10px] font-bold uppercase text-[#0369a1]">MAZINGIRA YA USAJILI / CONTEXT</h4>
          </div>
          <div className="grid grid-cols-3 divide-x-2 divide-[#38bdf8]">
            <div className="p-2 space-y-1 bg-[#f0f9ff]">
              <label className="text-[8px] font-bold text-[#0369a1] uppercase">DARASA</label>
              <Select onValueChange={(v) => setFormData({...formData, classId: v})} value={formData.classId}>
                <SelectTrigger className="h-8 border-none bg-transparent font-bold text-[11px] p-0 shadow-none focus:ring-0">
                  <SelectValue placeholder="SELECT" />
                </SelectTrigger>
                <SelectContent className="bg-white border-2 border-[#38bdf8]">
                  {classes.map(c => <SelectItem key={c.id} value={c.id} className="text-[11px] uppercase">{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="p-2 space-y-1 bg-[#f0f9ff]">
              <label className="text-[8px] font-bold text-[#0369a1] uppercase">MKONDO</label>
              <Select onValueChange={(v) => setFormData({...formData, streamId: v})} value={formData.streamId}>
                <SelectTrigger className="h-8 border-none bg-transparent font-bold text-[11px] p-0 shadow-none focus:ring-0">
                  <SelectValue placeholder="SELECT" />
                </SelectTrigger>
                <SelectContent className="bg-white border-2 border-[#38bdf8]">
                  {streams.map(s => <SelectItem key={s.id} value={s.id} className="text-[11px] uppercase">{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="p-2 space-y-1 bg-[#f0f9ff]">
              <label className="text-[8px] font-bold text-[#0369a1] uppercase">MWAKA</label>
              <Select onValueChange={(v) => setFormData({...formData, yearId: v})} value={formData.yearId}>
                <SelectTrigger className="h-8 border-none bg-transparent font-bold text-[11px] p-0 shadow-none focus:ring-0">
                  <SelectValue placeholder="SELECT" />
                </SelectTrigger>
                <SelectContent className="bg-white border-2 border-[#38bdf8]">
                  {academicYears.map(y => <SelectItem key={y.id} value={y.id} className="text-[11px] uppercase">{y.year}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="border-2 border-[#38bdf8] bg-white rounded-sm overflow-hidden shadow-sm">
          <div className="bg-[#bae6fd] border-b-2 border-[#38bdf8] p-2">
            <h4 className="text-[10px] font-bold uppercase text-[#0369a1]">TAARIFA ZA MWANAFUNZI & BIOMETRICS</h4>
          </div>

          <div className="flex justify-around p-6 border-b-2 border-[#38bdf8] bg-[#f0f9ff]">
            <div className="text-center space-y-2">
              <div className="w-28 h-28 border-4 border-[#38bdf8] bg-white rounded-full flex items-center justify-center overflow-hidden relative shadow-xl">
                {studentPhoto ? <img src={studentPhoto} className="w-full h-full object-cover" alt="Student" /> : <User className="h-12 w-12 text-[#38bdf8]/30" />}
                <Button type="button" size="icon" className="absolute bottom-1 right-1 h-8 w-8 bg-[#0369a1] text-white rounded-full border-2 border-white shadow-lg" onClick={() => { setCameraTarget("student"); setIsCameraOpen(true); }}>
                  <Camera className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-[8px] font-black text-[#0369a1] uppercase tracking-widest">PICHA YA MTOTO</p>
            </div>
            <div className="text-center space-y-2">
              <div className="w-28 h-28 border-4 border-[#38bdf8] bg-white rounded-full flex items-center justify-center overflow-hidden relative shadow-xl">
                {guardianPhoto ? <img src={guardianPhoto} className="w-full h-full object-cover" alt="Guardian" /> : <ImageIcon className="h-12 w-12 text-[#38bdf8]/30" />}
                <Button type="button" size="icon" className="absolute bottom-1 right-1 h-8 w-8 bg-[#0369a1] text-white rounded-full border-2 border-white shadow-lg" onClick={() => { setCameraTarget("guardian"); setIsCameraOpen(true); }}>
                  <Camera className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-[8px] font-black text-[#0369a1] uppercase tracking-widest">PICHA YA MZAZI</p>
            </div>
          </div>

          <div className="grid grid-cols-1 divide-y-2 divide-[#38bdf8]">
            <div className="grid grid-cols-4 h-10 items-center">
              <div className="col-span-1 bg-[#bae6fd] h-full flex items-center px-2 text-[9px] font-bold border-r-2 border-[#38bdf8]">JINA KAMILI</div>
              <Input value={formData.name || ""} onChange={(e) => setFormData({...formData, name: e.target.value})} className="col-span-3 h-full border-none font-bold text-[11px] uppercase bg-white" placeholder="JINA LA MWANAFUNZI" />
            </div>
            <div className="grid grid-cols-4 h-10 items-center">
              <div className="col-span-1 bg-[#bae6fd] h-full flex items-center px-2 text-[9px] font-bold border-r-2 border-[#38bdf8]">SEX / AGE</div>
              <div className="col-span-3 h-full grid grid-cols-2 divide-x-2 divide-[#38bdf8]">
                <Select onValueChange={(v) => setFormData({...formData, gender: v as any})} value={formData.gender}>
                  <SelectTrigger className="h-full border-none bg-white font-bold text-[11px]"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-white"><SelectItem value="M">ME (MALE)</SelectItem><SelectItem value="F">KE (FEMALE)</SelectItem></SelectContent>
                </Select>
                <Input type="number" value={formData.age || ""} onChange={(e) => setFormData({...formData, age: e.target.value})} className="h-full border-none bg-white font-bold text-[11px]" placeholder="UMRI" />
              </div>
            </div>
            <div className="grid grid-cols-4 h-10 items-center">
              <div className="col-span-1 bg-[#bae6fd] h-full flex items-center px-2 text-[9px] font-bold border-r-2 border-[#38bdf8]">MZAZI / TEL</div>
              <div className="col-span-3 h-full grid grid-cols-2 divide-x-2 divide-[#38bdf8]">
                <Input value={formData.guardianName || ""} onChange={(e) => setFormData({...formData, guardianName: e.target.value})} className="h-full border-none bg-white font-bold text-[11px] uppercase" placeholder="JINA LA MZAZI" />
                <Input value={formData.guardianPhone || ""} onChange={(e) => setFormData({...formData, guardianPhone: e.target.value})} className="h-full border-none bg-white font-bold text-[11px]" placeholder="07XXXXXXXX" />
              </div>
            </div>
            <div className="grid grid-cols-4 h-10 items-center">
              <div className="col-span-1 bg-[#bae6fd] h-full flex items-center px-2 text-[9px] font-bold border-r-2 border-[#38bdf8]">AFYA / MAKAZI</div>
              <div className="col-span-3 h-full grid grid-cols-2 divide-x-2 divide-[#38bdf8]">
                <Input value={formData.healthStatus || ""} onChange={(e) => setFormData({...formData, healthStatus: e.target.value})} className="h-full border-none bg-white font-bold text-[11px] uppercase" placeholder="HALI YA AFYA" />
                <Input value={formData.address || ""} onChange={(e) => setFormData({...formData, address: e.target.value})} className="h-full border-none bg-white font-bold text-[11px] uppercase" placeholder="MAHALI ANAPOISHI" />
              </div>
            </div>
          </div>
        </div>

        <div className="border-2 border-[#38bdf8] bg-white rounded-sm overflow-hidden shadow-sm">
          <div className="bg-[#bae6fd] border-b-2 border-[#38bdf8] p-2 flex items-center justify-between">
            <h4 className="text-[10px] font-bold uppercase text-[#0369a1]">MCHANGANUO WA MIEZI YA MALIPO</h4>
            <div className="flex gap-2">
              <div className="flex items-center gap-1"><div className="w-2 h-2 bg-blue-600"></div><span className="text-[7px] font-bold">ADA</span></div>
              <div className="flex items-center gap-1"><div className="w-2 h-2 bg-green-600"></div><span className="text-[7px] font-bold">CHAKULA</span></div>
            </div>
          </div>
          
          <div className="p-2 grid grid-cols-3 gap-2 bg-[#f0f9ff]">
            {MONTHS.map(m => (
              <div key={m} className="border border-[#38bdf8]/40 bg-white rounded-md p-1.5 space-y-1.5">
                <p className="text-[8px] font-black text-[#0369a1] uppercase border-b border-[#38bdf8]/20 pb-0.5">{m}</p>
                <div className="flex justify-between items-center px-1">
                  <button 
                    type="button"
                    onClick={() => toggleMonth(m, 'ada')}
                    className={cn(
                      "w-6 h-6 rounded flex items-center justify-center transition-all border",
                      selectedAdaMonths.includes(m) ? "bg-blue-600 border-blue-700 text-white" : "bg-white border-blue-200 text-blue-100"
                    )}
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button 
                    type="button"
                    onClick={() => toggleMonth(m, 'food')}
                    className={cn(
                      "w-6 h-6 rounded flex items-center justify-center transition-all border",
                      selectedFoodMonths.includes(m) ? "bg-green-600 border-green-700 text-white" : "bg-white border-green-200 text-green-100"
                    )}
                  >
                    <Check className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-2 border-[#38bdf8] bg-white rounded-sm overflow-hidden shadow-sm">
          <div className="bg-[#bae6fd] border-b-2 border-[#38bdf8] p-2">
            <h4 className="text-[10px] font-bold uppercase text-[#0369a1]">VIWANGO VYA MALIPO (UNIT RATE)</h4>
          </div>
          <div className="grid grid-cols-1 divide-y-2 divide-[#38bdf8]">
            <div className="grid grid-cols-4 h-12 items-center">
              <div className="col-span-1 bg-[#bae6fd] h-full flex flex-col justify-center px-2 border-r-2 border-[#38bdf8]">
                <span className="text-[9px] font-bold text-[#0369a1] uppercase">ADA</span>
                <span className="text-[7px] text-[#0369a1]/70 uppercase">PER MONTH</span>
              </div>
              <Input type="number" value={formData.adaRate || ""} onChange={(e) => setFormData({...formData, adaRate: e.target.value})} className="col-span-3 h-full border-none font-black text-[#0369a1] text-[13px] bg-white" placeholder="30000" />
            </div>
            <div className="grid grid-cols-4 min-h-[48px] items-center">
              <div className="col-span-1 bg-[#bae6fd] h-full flex flex-col justify-center px-2 border-r-2 border-[#38bdf8] py-2">
                <span className="text-[9px] font-bold text-[#0369a1] uppercase">CHAKULA</span>
                <span className="text-[7px] text-[#0369a1]/70 uppercase">PER MONTH</span>
              </div>
              <div className="col-span-3 h-full relative flex items-center bg-white">
                <Input 
                  type="number" 
                  value={formData.foodRate || ""} 
                  onChange={(e) => setFormData({...formData, foodRate: e.target.value})} 
                  className="w-full h-full border-none font-black text-blue-700 text-[13px] bg-white pr-20" 
                  placeholder="30000" 
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 bg-blue-50 px-2 py-1 rounded border border-blue-200">
                  <Clock className="h-3 w-3 text-blue-600" />
                  <span className="text-[9px] font-black text-blue-700">SIKU {calculatedFoodDays}</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-4 h-12 items-center">
              <div className="col-span-1 bg-[#bae6fd] h-full flex flex-col justify-center px-2 border-r-2 border-[#38bdf8]">
                <span className="text-[9px] font-bold text-[#0369a1] uppercase">UNIFORM</span>
                <span className="text-[7px] text-[#0369a1]/70 uppercase">FIXED</span>
              </div>
              <Input type="number" value={formData.totalUniformDue || ""} onChange={(e) => setFormData({...formData, totalUniformDue: e.target.value})} className="col-span-3 h-full border-none font-black text-green-700 text-[13px] bg-white" placeholder="85000" />
            </div>
          </div>
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full h-14 bg-[#0369a1] hover:bg-[#075985] text-white font-bold uppercase text-xs tracking-widest border-2 border-white shadow-lg rounded-sm">
          {isSubmitting ? <Loader2 className="h-6 w-6 animate-spin" /> : "THIBITISHA USAJILI RASMI"}
        </Button>
      </form>

      {isCameraOpen && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-4">
          <div className="relative w-full max-sm max-w-sm aspect-[3/4] bg-neutral-900 border-4 border-[#38bdf8] overflow-hidden">
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
          </div>
          <div className="flex gap-6 mt-10">
            <Button onClick={() => setIsCameraOpen(false)} variant="outline" className="h-12 px-6 border-white text-white bg-red-600 font-bold">CANCEL</Button>
            <Button onClick={capturePhoto} className="h-16 w-16 rounded-full bg-white text-black p-0 flex items-center justify-center ring-4 ring-white/20"><div className="h-12 w-12 rounded-full border-4 border-black" /></Button>
          </div>
        </div>
      )}

      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="bg-white border-8 border-[#38bdf8] rounded-[3rem] p-8 max-w-md">
          <DialogHeader>
            <div className="mx-auto bg-green-100 p-4 rounded-full mb-4"><ClipboardCheck className="h-12 w-12 text-green-600" /></div>
            <DialogTitle className="text-[#0369a1] font-black uppercase text-center text-xl">USAJILI UMEKAMILIKA!</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="text-center">
              <p className="font-bold text-[#0369a1] uppercase text-sm">{registeredData?.name}</p>
              <p className="text-[11px] font-bold text-muted-foreground uppercase leading-relaxed mt-1">Hariri ujumbe rasmi hapa chini kabla ya kutuma kwa mzazi.</p>
            </div>
            <Textarea value={smsMessage} onChange={(e) => setSmsMessage(e.target.value)} className="min-h-[150px] bg-[#f0f9ff] border-2 border-[#38bdf8]/30 rounded-2xl font-bold text-[#0369a1] p-4 text-[11px] leading-relaxed resize-none" />
          </div>
          <DialogFooter className="flex flex-col gap-3">
            <Button onClick={sendConfirmationSMS} className="w-full h-16 bg-green-600 hover:bg-green-700 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl flex items-center justify-center gap-3">
              <MessageSquare className="h-5 w-5" /> TUMA SMS RASMI
            </Button>
            <Button variant="ghost" onClick={() => setShowSuccessDialog(false)} className="w-full h-12 text-[#0369a1]/60 font-black uppercase text-[10px]">FUNGA</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
