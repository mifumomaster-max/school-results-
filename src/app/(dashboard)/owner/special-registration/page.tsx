"use client";

import { useState, useEffect } from "react";
import { useTracker } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ShieldCheck, 
  User, 
  Phone, 
  Mail, 
  Key, 
  Loader2, 
  Copy,
  CheckCircle2,
  Lock,
  ArrowRight,
  ClipboardList,
  Unlock,
  History,
  PlusCircle,
  LogOut
} from "lucide-react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from "@/components/ui/dialog";
import { useRouter } from "next/navigation";

export default function SpecialRegistrationPage() {
  const { addSuperAdmin, superAdmins } = useTracker();
  const { toast } = useToast();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [generatedSerial, setGeneratedSerial] = useState("");
  const [loginSerial, setLoginSerial] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: ""
  });

  useEffect(() => {
    const status = localStorage.getItem("super_admin_authenticated");
    setIsUnlocked(status === "true");
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.email) {
      toast({ variant: "destructive", title: "Hitilafu", description: "Tafadhali jaza taarifa zote." });
      return;
    }

    setIsSubmitting(true);
    try {
      const serial = await addSuperAdmin(formData);
      setGeneratedSerial(serial);
      setShowResult(true);
      toast({ title: "Usajili Umefanikiwa", description: "Serial Number yako imetengenezwa." });
      setFormData({ name: "", phone: "", email: "" });
    } catch (error) {
      console.error("Failed to register super admin:", error);
      toast({ variant: "destructive", title: "Kosa", description: "Imeshindwa kukamilisha usajili." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSuperLogin = () => {
    const admin = superAdmins.find(a => a.serialNumber === loginSerial.trim());
    if (admin) {
      localStorage.setItem("super_admin_authenticated", "true");
      setIsUnlocked(true);
      toast({ title: "Ufikiaji Umekubaliwa", description: `Karibu Msimamizi Mkuu: ${admin.name}` });
      router.push("/subjects"); // Redirect directly to results entry
    } else {
      toast({ variant: "destructive", title: "Namba Batili", description: "Serial Number uliyoingiza haitambuliki." });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("super_admin_authenticated");
    setIsUnlocked(false);
    toast({ title: "Umetoka", description: "Ufikiaji wa kitaaluma umefungwa." });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Imenakiliwa!", description: "Namba imehifadhiwa." });
  };

  return (
    <div className="min-h-screen bg-background pb-20 font-mono text-black p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <div className="bg-primary p-5 rounded-3xl w-20 h-20 flex items-center justify-center mx-auto border-4 border-white/20 shadow-lg mb-4">
            <ShieldCheck className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-primary font-black text-2xl md:text-4xl uppercase tracking-tighter">USAJILI MAALUM & UFIKIAJI</h1>
          <p className="text-[10px] font-bold text-primary/70 uppercase tracking-widest">Dhibiti Serial Numbers na ingia sehemu za kitaaluma (Walimu)</p>
        </div>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-primary/10 border-4 border-primary/20 h-16 p-1 rounded-3xl mb-8 shadow-xl">
            <TabsTrigger value="login" className="rounded-2xl data-[state=active]:bg-primary data-[state=active]:text-white font-black uppercase text-[10px] tracking-widest transition-all gap-2">
              <Unlock className="h-4 w-4" /> UFIKIAJI
            </TabsTrigger>
            <TabsTrigger value="register" className="rounded-2xl data-[state=active]:bg-primary data-[state=active]:text-white font-black uppercase text-[10px] tracking-widest transition-all gap-2">
              <PlusCircle className="h-4 w-4" /> USAJILI
            </TabsTrigger>
            <TabsTrigger value="list" className="rounded-2xl data-[state=active]:bg-primary data-[state=active]:text-white font-black uppercase text-[10px] tracking-widest transition-all gap-2">
              <History className="h-4 w-4" /> SERIAL ZANGU
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <Card className="border-4 border-primary/20 bg-card rounded-[2.5rem] shadow-2xl overflow-hidden">
              <CardHeader className="bg-primary/10 border-b-2 border-primary/20 py-6 text-center">
                <CardTitle className="text-primary font-black uppercase text-sm flex items-center justify-center gap-2">
                  <Lock className="h-4 w-4" /> IDHINI YA MSIMAMIZI MKUU
                </CardTitle>
              </CardHeader>
              <CardContent className="p-10 space-y-8">
                {isUnlocked ? (
                  <div className="text-center space-y-6">
                    <div className="bg-green-100 p-6 rounded-3xl border-2 border-green-500/30">
                      <Unlock className="h-12 w-12 text-green-600 mx-auto mb-4" />
                      <h3 className="text-lg font-black text-green-800 uppercase">UFIKIAJI UMEFUNGULIWA</h3>
                      <p className="text-xs font-bold text-green-700/70 uppercase mt-2">Sasa unaweza kuona kurasa zote za kitaaluma kwenye Sidebar yako.</p>
                    </div>
                    <div className="flex flex-col gap-4">
                      <Button 
                        onClick={() => router.push("/subjects")}
                        className="w-full h-16 bg-primary text-white font-black uppercase tracking-widest rounded-2xl shadow-xl flex items-center justify-center gap-3"
                      >
                        NENDA KWENYE MATOKEO <ArrowRight className="h-6 w-6" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        onClick={handleLogout}
                        className="text-red-600 font-black uppercase text-xs"
                      >
                        <LogOut className="h-4 w-4 mr-2" /> Funga Ufikiaji Sasa
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 text-center">
                    <p className="text-xs font-bold text-primary/70 uppercase tracking-widest leading-relaxed">
                      Ingiza Serial Number yako hapa chini ili kufungua sehemu za walimu (Matokeo, Reports, n.k) kwenye Sidebar yako ya Mmiliki.
                    </p>
                    <div className="relative max-w-md mx-auto">
                      <Key className="absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 text-primary/40" />
                      <Input 
                        value={loginSerial}
                        onChange={(e) => setLoginSerial(e.target.value.toUpperCase())}
                        placeholder="mf. HKDC-ADMIN-XXXX"
                        className="h-20 pl-14 text-center text-2xl font-black bg-primary/5 border-4 border-primary/20 rounded-3xl tracking-[0.1em] text-primary"
                      />
                    </div>
                    <Button 
                      onClick={handleSuperLogin}
                      className="w-full h-16 bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl flex items-center justify-center gap-3 mt-6"
                    >
                      FUNGUA MILANGO YA TAALUMA <ArrowRight className="h-6 w-6" />
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="register">
            <Card className="border-4 border-primary/20 bg-card rounded-[2.5rem] shadow-2xl overflow-hidden">
              <CardHeader className="bg-primary/10 border-b-2 border-primary/20 py-6">
                <CardTitle className="text-primary font-black uppercase text-center text-sm flex items-center justify-center gap-2">
                  <User className="h-4 w-4" /> FOMU YA USAJILI WA MMILIKI
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-primary/70 ml-2">Jina Kamili</Label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary/40" />
                      <Input 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="mf. LYDIA JOSHUA"
                        className="h-14 pl-12 bg-primary/5 border-2 border-primary/20 rounded-2xl font-bold text-primary"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-primary/70 ml-2">Simu</Label>
                      <Input 
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        placeholder="07XXXXXXXX"
                        className="h-14 bg-primary/5 border-2 border-primary/20 rounded-2xl font-bold text-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase text-primary/70 ml-2">Barua Pepe</Label>
                      <Input 
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        placeholder="jina@email.com"
                        className="h-14 bg-primary/5 border-2 border-primary/20 rounded-2xl font-bold text-primary"
                      />
                    </div>
                  </div>
                  <Button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="w-full h-16 bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest rounded-2xl shadow-xl transition-all"
                  >
                    {isSubmitting ? <Loader2 className="h-6 w-6 animate-spin" /> : "Tengeneza Serial Number Sasa"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="list">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {superAdmins.length > 0 ? superAdmins.map((admin) => (
                <Card key={admin.id} className="border-4 border-primary/20 bg-card rounded-3xl shadow-lg overflow-hidden group hover:scale-[1.02] transition-all">
                  <div className="bg-primary/10 p-3 border-b-2 border-primary/20 flex justify-between items-center">
                    <span className="text-[9px] font-black text-primary uppercase">MSIMAMIZI MKUU</span>
                    <span className="text-[8px] font-bold text-primary/60 uppercase">{new Date(admin.createdAt).toLocaleDateString()}</span>
                  </div>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white border-2 border-primary/20 rounded-full flex items-center justify-center shadow-inner">
                        <User className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-black text-primary text-sm uppercase">{admin.name}</p>
                        <p className="text-[10px] font-bold text-muted-foreground">{admin.phone}</p>
                      </div>
                    </div>
                    <div className="bg-primary/5 border-2 border-dashed border-primary/30 p-4 rounded-2xl relative">
                      <p className="text-[8px] font-black text-primary/40 uppercase mb-1">SERIAL NUMBER</p>
                      <p className="text-xl font-black text-primary tracking-widest">{admin.serialNumber}</p>
                      <Button 
                        size="icon" 
                        variant="ghost" 
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-primary"
                        onClick={() => copyToClipboard(admin.serialNumber)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )) : (
                <div className="col-span-2 text-center py-20 bg-primary/5 border-4 border-dashed border-primary/20 rounded-3xl">
                  <ClipboardList className="h-12 w-12 text-primary/20 mx-auto mb-4" />
                  <p className="text-[10px] font-black text-primary/40 uppercase tracking-widest">Hujatengeneza Serial Number yoyote bado.</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={showResult} onOpenChange={setShowResult}>
        <DialogContent className="bg-card border-8 border-primary rounded-[3rem] p-8 max-w-md">
          <DialogHeader>
            <div className="mx-auto bg-green-100 p-4 rounded-full mb-4 animate-bounce"><CheckCircle2 className="h-12 w-12 text-green-600" /></div>
            <DialogTitle className="text-primary font-black uppercase text-center text-xl">USAJILI UMEKAMILIKA!</DialogTitle>
          </DialogHeader>
          <div className="py-8 space-y-6 text-center">
            <p className="text-[10px] font-black text-primary/60 uppercase tracking-widest">SERIAL NUMBER YAKO NI:</p>
            <div className="bg-primary/10 border-4 border-dashed border-primary/30 p-6 rounded-2xl relative group">
              <h2 className="text-3xl font-black text-primary tracking-[0.2em]">{generatedSerial}</h2>
              <Button 
                onClick={() => copyToClipboard(generatedSerial)}
                variant="ghost" 
                size="icon" 
                className="absolute top-2 right-2 h-8 w-8 text-primary"
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowResult(false)} className="w-full h-14 bg-primary text-white font-black uppercase tracking-widest rounded-xl shadow-lg">FUNGA</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
