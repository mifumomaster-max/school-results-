
"use client";

import { useState } from "react";
import { useTracker } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { UserPlus, Loader2, ClipboardList, GraduationCap, Layers, CalendarDays } from "lucide-react";

export default function StudentBulkRegister() {
  const { classes, streams, academicYears, addStudent } = useTracker();
  const { toast } = useToast();
  
  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedStreamId, setSelectedStreamId] = useState("");
  const [selectedYearId, setSelectedYearId] = useState("");
  const [namesText, setNamesText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleBulkRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedClassId || !selectedStreamId || !selectedYearId || !namesText.trim()) {
      toast({
        variant: "destructive",
        title: "Registration Error",
        description: "Please fill in all information before registering.",
      });
      return;
    }

    const names = namesText.split('\n').map(n => n.trim()).filter(n => n.length > 0);
    
    if (names.length === 0) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No names entered.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const classObj = classes.find(c => c.id === selectedClassId);
      const streamObj = streams.find(s => s.id === selectedStreamId);
      const yearObj = academicYears.find(y => y.id === selectedYearId);

      const gradeLevelString = `${classObj?.name || ""} - ${streamObj?.name || ""} (${yearObj?.year || ""})`;

      const promises = names.map(name => {
        return addStudent({
          name,
          age: 0,
          gradeLevel: gradeLevelString,
          email: `${name.toLowerCase().replace(/\s+/g, '.')}@school.edu`,
          classId: selectedClassId,
          streamId: selectedStreamId,
          academicYearId: selectedYearId
        });
      });

      await Promise.all(promises);
      
      setNamesText("");
      toast({
        title: "Registration Complete",
        description: `${names.length} students have been registered successfully.`,
      });
    } catch (error) {
      console.error("Failed to register students:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to register some students.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500 max-w-5xl mx-auto pb-20 px-2">
      <div className="space-y-1">
        <h1 className="text-xl font-black text-primary font-headline text-center md:text-left uppercase tracking-tighter">Student Registration</h1>
      </div>

      <form onSubmit={handleBulkRegister} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 bg-white/50 p-2 rounded-xl border border-primary/20 shadow-sm">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-primary/70 ml-2 tracking-widest">CLASS</label>
            <Select onValueChange={setSelectedClassId} value={selectedClassId}>
              <SelectTrigger className="h-10 bg-card border-primary/30 font-bold text-primary text-[13px] rounded-xl">
                <SelectValue placeholder="Class" />
              </SelectTrigger>
              <SelectContent className="bg-card border-2 border-primary/20 rounded-xl">
                {classes.map(c => (
                  <SelectItem key={c.id} value={c.id} className="text-[13px] font-bold uppercase">{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-primary/70 ml-2 tracking-widest">STREAM</label>
            <Select onValueChange={setSelectedStreamId} value={selectedStreamId}>
              <SelectTrigger className="h-10 bg-card border-primary/30 font-bold text-primary text-[13px] rounded-xl">
                <SelectValue placeholder="Stream" />
              </SelectTrigger>
              <SelectContent className="bg-card border-2 border-primary/20 rounded-xl">
                {streams.map(s => (
                  <SelectItem key={s.id} value={s.id} className="text-[13px] font-bold uppercase">{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase text-primary/70 ml-2 tracking-widest">YEAR</label>
            <Select onValueChange={setSelectedYearId} value={selectedYearId}>
              <SelectTrigger className="h-10 bg-card border-primary/30 font-bold text-primary text-[13px] rounded-xl">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent className="bg-card border-2 border-primary/20 rounded-xl">
                {academicYears.map(y => (
                  <SelectItem key={y.id} value={y.id} className="text-[13px] font-bold uppercase">{y.year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Card className="border border-primary/20 rounded-xl overflow-hidden shadow-xl bg-white">
          <CardHeader className="bg-[#bae6fd] py-3 text-center border-b border-primary/20">
            <CardTitle className="text-primary font-black uppercase tracking-widest text-[11px]">
              Student Name List
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <Textarea
              value={namesText}
              onChange={(e) => setNamesText(e.target.value)}
              placeholder="example:&#10;Alice Thompson&#10;Bob Roberts&#10;Charlie Davis"
              className="min-h-[300px] bg-[#ecfeff] border-primary/30 rounded-xl p-4 font-bold text-sm text-primary placeholder:text-primary/20"
            />
            
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-black uppercase text-[12px] tracking-widest rounded-xl shadow-lg"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Registering...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Complete Registration
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
