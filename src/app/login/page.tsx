
"use client";

import { useState, useEffect } from "react";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, Auth } from "firebase/auth";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { LogIn, UserPlus, Loader2, Eye, EyeOff, Home, AlertCircle } from "lucide-react";
import { initializeApp, getApps, FirebaseApp } from "firebase/app";
import { firebaseConfig } from "@/firebase/config";
import Link from "next/link";
import { cn } from "@/lib/utils";

const APP_LOGO = "https://placehold.co/400x400/826105/ffffff?text=HKDC";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  
  const [services, setServices] = useState<{ auth: Auth } | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    try {
      const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
      setServices({ auth: getAuth(app) });
    } catch (err) {
      console.error("Failed to initialize Firebase Auth on login page:", err);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!services) return;
    setLoading(true);
    setError("");
    try {
      await signInWithEmailAndPassword(services.auth, email.trim(), password);
      toast({ title: "Ingizo Limefanikiwa", description: "Karibu tena kwenye mfumo." });
      router.push("/");
    } catch (error: any) {
      console.error("Login failed:", error);
      setError("Barua pepe au neno la siri siyo sahihi.");
      toast({ variant: "destructive", title: "Kosa", description: "Login failed." });
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!services) return;
    setLoading(true);
    setError("");
    try {
      await createUserWithEmailAndPassword(services.auth, email.trim(), password);
      toast({ title: "Usajili Umefanikiwa", description: "Sasa unaweza kuingia kama mwalimu." });
      // Clear fields to let them login
      setError("");
    } catch (error: any) {
      console.error("Registration failed:", error);
      setError(error.message || "Imeshindwa kusajili. Jaribu email nyingine.");
      toast({ variant: "destructive", title: "Hitilafu ya Usajili", description: "Imeshindwa kukusajili." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background animate-in fade-in duration-700">
      <Link href="/" className="mb-6">
        <Button variant="ghost" className="text-primary font-black uppercase tracking-widest gap-2 rounded-xl border-2 border-primary/20">
          <Home className="h-4 w-4" /> Home
        </Button>
      </Link>
      
      <Card className="w-full max-w-md border-4 border-primary/30 bg-card shadow-2xl rounded-[2.5rem] overflow-hidden">
        <div className="bg-primary p-8 text-center space-y-4">
          <img 
            src={APP_LOGO} 
            className="h-24 w-24 object-cover rounded-full mx-auto border-4 border-white shadow-xl" 
            alt="HKDC Logo" 
          />
          <div className="space-y-1">
            <h1 className="text-xl font-black text-white uppercase tracking-tighter">HKDC PORTAL</h1>
            <p className="text-white/60 text-[9px] font-bold uppercase tracking-widest">Management Access</p>
          </div>
        </div>

        <CardContent className="p-8">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 bg-primary/10 p-1 rounded-xl">
              <TabsTrigger value="login" className="font-black uppercase text-[10px] tracking-widest">Ingia</TabsTrigger>
              <TabsTrigger value="register" className="font-black uppercase text-[10px] tracking-widest">Jisajili (Mwl)</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-1">
                  <Label className="text-[10px] font-black uppercase text-primary/70 ml-1">Email</Label>
                  <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@shule.edu" className="h-12 bg-primary/5 border-primary/20 rounded-xl font-bold" required />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] font-black uppercase text-primary/70 ml-1">Password</Label>
                  <div className="relative">
                    <Input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 bg-primary/5 border-primary/20 rounded-xl font-bold pr-12" required />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-primary/50">
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                {error && <div className="p-3 bg-red-50 text-red-600 rounded-xl text-[10px] font-black uppercase border border-red-100 flex items-center gap-2"><AlertCircle className="h-4 w-4" /> {error}</div>}
                <Button disabled={loading} className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest rounded-xl shadow-lg mt-2">
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <><LogIn className="h-4 w-4 mr-2" /> Ingia Sasa</>}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="space-y-1">
                  <Label className="text-[10px] font-black uppercase text-primary/70 ml-1">Email ya Mwalimu</Label>
                  <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="mwalimu@email.com" className="h-12 bg-primary/5 border-primary/20 rounded-xl font-bold" required />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] font-black uppercase text-primary/70 ml-1">Neno la Siri (Password)</Label>
                  <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="h-12 bg-primary/5 border-primary/20 rounded-xl font-bold" required />
                </div>
                <p className="text-[9px] font-bold text-primary/50 uppercase tracking-tight italic">* Akaunti hii ni kwa ajili ya walimu wa HKDC tu.</p>
                {error && <div className="p-3 bg-red-50 text-red-600 rounded-xl text-[10px] font-black uppercase border border-red-100 flex items-center gap-2"><AlertCircle className="h-4 w-4" /> {error}</div>}
                <Button disabled={loading} className="w-full h-14 bg-blue-700 hover:bg-blue-800 text-white font-black uppercase tracking-widest rounded-xl shadow-lg">
                  {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <><UserPlus className="h-4 w-4 mr-2" /> Kamilisha Usajili</>}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
