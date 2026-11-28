"use client";

import { useTracker } from "@/lib/store";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, GraduationCap, Award, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Suspense } from "react";

function ProfileContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const router = useRouter();
  const { students, subjects, grades, getAverageForSubject } = useTracker();

  const student = students.find(s => s.id === id);
  if (!student) {
    return (
      <div className="p-20 text-center space-y-4">
        <p className="font-black uppercase text-primary">Mwanafunzi hajapatikana</p>
        <Button onClick={() => router.back()}>Rudi Nyuma</Button>
      </div>
    );
  }

  const studentGrades = grades.filter(g => g.studentId === id);
  
  const overallAverage = studentGrades.length > 0 
    ? Math.round(studentGrades.reduce((acc, curr) => acc + curr.score, 0) / studentGrades.length) 
    : 0;

  const subjectBreakdown = subjects.map(subj => {
    const subjGrades = studentGrades.filter(g => g.subjectId === subj.id);
    const avg = subjGrades.length > 0 
      ? Math.round(subjGrades.reduce((acc, curr) => acc + curr.score, 0) / subjGrades.length) 
      : 0;
    return {
      ...subj,
      average: avg,
      gradesCount: subjGrades.length,
      recentGrades: subjGrades.map(g => g.score)
    };
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto pb-20">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()} className="rounded-xl border-2 border-primary/20">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-black text-primary uppercase tracking-tighter font-headline">{student.name}</h1>
          <p className="text-[10px] font-bold text-primary/60 uppercase tracking-widest">{student.gradeLevel}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1 border-4 border-primary/20 bg-card rounded-[2.5rem] shadow-xl overflow-hidden">
          <CardHeader className="bg-primary text-white pb-8">
            <div className="flex flex-col items-center text-center space-y-4">
              <Avatar className="h-24 w-24 border-4 border-white/20">
                <AvatarImage src={`https://picsum.photos/seed/${student.id}/96/96`} />
                <AvatarFallback className="text-2xl text-primary font-black">{student.name[0]}</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-3xl font-black">{overallAverage}%</CardTitle>
                <CardDescription className="text-white/80 font-bold uppercase text-[10px] tracking-widest">Average Score</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center justify-between border-b border-primary/10 pb-3">
              <span className="text-[10px] font-black text-primary/60 uppercase flex items-center gap-2">
                <Award className="h-4 w-4" /> Performance
              </span>
              <Badge className="bg-primary text-white font-black">
                {overallAverage >= 80 ? 'EXCELLENT' : overallAverage >= 60 ? 'GOOD' : 'AVERAGE'}
              </Badge>
            </div>
            <div className="flex items-center justify-between border-b border-primary/10 pb-3">
              <span className="text-[10px] font-black text-primary/60 uppercase flex items-center gap-2">
                <Calendar className="h-4 w-4" /> Records
              </span>
              <span className="text-sm font-black text-primary">{studentGrades.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-primary/60 uppercase flex items-center gap-2">
                <BookOpen className="h-4 w-4" /> Subjects
              </span>
              <span className="text-sm font-black text-primary">{subjects.length}</span>
            </div>
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-6">
          <Card className="border-4 border-primary/20 bg-card rounded-[2.5rem] shadow-xl overflow-hidden">
            <CardHeader className="bg-primary/10 border-b-2 border-primary/20">
              <CardTitle className="text-primary font-black uppercase text-sm tracking-widest">Subject Performance</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-primary/5">
                  <TableRow className="border-b border-primary/10">
                    <TableHead className="font-black text-primary uppercase text-[10px]">Subject</TableHead>
                    <TableHead className="font-black text-primary uppercase text-[10px] text-center">Avg Score</TableHead>
                    <TableHead className="font-black text-primary uppercase text-[10px] text-right">Class Avg</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {subjectBreakdown.map((item) => (
                    <TableRow key={item.id} className="border-b border-primary/5 hover:bg-primary/5 transition-colors">
                      <TableCell className="font-bold text-primary uppercase text-xs">{item.name}</TableCell>
                      <TableCell className="text-center">
                        <Badge className={item.average >= 80 ? 'bg-green-600' : item.average >= 50 ? 'bg-blue-600' : 'bg-red-600'}>
                          {item.average}%
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-[10px] font-bold text-primary/40 uppercase">
                        {getAverageForSubject(item.id)}%
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function StudentProfilePage() {
  return (
    <Suspense fallback={<div className="p-20 text-center uppercase font-black text-primary">Inapakia profile...</div>}>
      <ProfileContent />
    </Suspense>
  );
}
