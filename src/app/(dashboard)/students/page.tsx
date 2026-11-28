"use client";

import { useState } from "react";
import { useTracker, Student } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogTrigger 
} from "@/components/ui/dialog";
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from "@/components/ui/alert-dialog";
import { Search, Copy, Printer, List, LayoutGrid, User, Edit, Trash2, Phone, Key, FileText, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const APP_LOGO = "https://i.imgur.com/WVxJtuq.jpeg";

export default function StudentsPage() {
  const { students, classes, streams, academicYears, updateStudent, deleteItem, generateExamNumbers } = useTracker();
  const { toast } = useToast();
  const [search, setSearch] = useState("");

  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedClass, setSelectedClass] = useState("all");
  const [selectedStream, setSelectedStream] = useState("all");
  const [sortOrder, setSortOrder] = useState("a-z");

  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [editForm, setEditForm] = useState({ name: "", phoneNumber: "" });

  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchesYear = selectedYear === "all" || s.academicYearId === selectedYear;
    const matchesClass = selectedClass === "all" || s.classId === selectedClass;
    const matchesStream = selectedStream === "all" || s.streamId === selectedStream;
    return matchesSearch && matchesYear && matchesClass && matchesStream;
  }).sort((a, b) => {
    if (sortOrder === "a-z") return a.name.localeCompare(b.name);
    return b.name.localeCompare(a.name);
  });

  const handleCopyNames = () => {
    const names = filteredStudents.map(s => s.name).join("\n");
    navigator.clipboard.writeText(names);
    toast({
      title: "Majina Yamenakiliwa",
      description: "Orodha ya majina imehifadhiwa kwenye clipboard.",
    });
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Imenakiliwa!",
      description: `"${text}" imehifadhiwa kwenye clipboard.`,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const toggleGender = async (studentId: string, currentGender: string | undefined) => {
    const newGender = currentGender === 'F' ? 'M' : 'F';
    try {
      await updateStudent(studentId, { gender: newGender as 'M' | 'F' });
    } catch (error) {
      console.error("Failed to toggle student gender:", error);
      toast({ variant: "destructive", title: "Kosa", description: "Imeshindwa kubadilisha jinsia." });
    }
  };

  const handleEditClick = (student: Student) => {
    setEditingStudent(student);
    setEditForm({ name: student.name, phoneNumber: student.phoneNumber || "" });
  };

  const handleUpdate = async () => {
    if (editingStudent) {
      try {
        await updateStudent(editingStudent.id, editForm);
        setEditingStudent(null);
        toast({
          title: "Mafanikio",
          description: "Taarifa za mwanafunzi zimehaririwa.",
        });
      } catch (error) {
        console.error("Failed to update student:", error);
        toast({ variant: "destructive", title: "Kosa", description: "Imeshindwa kuhariri taarifa za mwanafunzi." });
      }
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteItem('students', id);
      toast({
        title: "Mwanafunzi Amefutwa",
        description: "Mwanafunzi ameondolewa kwenye mfumo.",
      });
    } catch (error) {
      console.error("Failed to delete student:", error);
      toast({ variant: "destructive", title: "Kosa", description: "Imeshindwa kumfuta mwanafunzi." });
    }
  };

  const handleGenerateNumbers = async () => {
    const prefix = "S1400/";
    const ids = filteredStudents.map(s => s.id);
    if (ids.length === 0) {
      toast({ variant: "destructive", title: "Hakuna Wanafunzi", description: "Tafadhali chagua vigezo ili kupata orodha." });
      return;
    }
    
    try {
      await generateExamNumbers(ids, prefix);
      toast({
        title: "Namba & Serial Zimetengenezwa",
        description: `Wanafunzi ${ids.length} wamepewa namba mpya za mtihani na Serial Numbers.`,
      });
    } catch (error) {
      console.error("Failed to generate exam numbers:", error);
      toast({ variant: "destructive", title: "Kosa", description: "Imeshindwa kutengeneza namba za mtihani." });
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-500 pb-20 max-w-5xl mx-auto px-2 relative">
      <style jsx global>{`
        @media print {
          /* Hide non-printable elements */
          header, nav, aside, .sidebar-trigger, .no-print, [data-sidebar="trigger"], .print-hidden, .action-buttons, .filters-area, .meta-info, .gender-toggle-hint, .tabs-list-area, .actions-col, footer {
            display: none !important;
          }

          html, body {
            height: auto !important;
            overflow: visible !important;
            background: white !important;
            color: black !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          main, .SidebarInset, .main-content, .SidebarProvider, div {
            display: block !important;
            position: relative !important;
            overflow: visible !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            height: auto !important;
          }

          /* Ensure the active tab content is visible and takes full width */
          [role="tabpanel"] {
            display: block !important;
            visibility: visible !important;
            opacity: 1 !important;
            width: 100% !important;
          }

          /* Table Styling for Print */
          .table-container {
            display: block !important;
            visibility: visible !important;
            border: 2px solid black !important;
            width: 100% !important;
            background: white !important;
            box-shadow: none !important;
            border-radius: 0 !important;
          }

          table {
            width: 100% !important;
            border-collapse: collapse !important;
          }

          th {
            background-color: #f3f4f6 !important;
            color: black !important;
            border: 1.5px solid black !important;
            padding: 6px !important;
            font-size: 10pt !important;
            font-weight: 900 !important;
            text-transform: uppercase !important;
            -webkit-print-color-adjust: exact;
          }

          td {
            border: 1.5px solid black !important;
            padding: 6px !important;
            text-align: center !important;
            color: black !important;
            font-size: 10pt !important;
            font-weight: bold !important;
          }

          .name-text {
            text-align: left !important;
            font-weight: 900 !important;
            text-transform: uppercase !important;
          }

          .print-title {
            display: block !important;
            text-align: center !important;
            margin-bottom: 20px !important;
            visibility: visible !important;
            border-bottom: 3px solid black !important;
            padding-bottom: 10px !important;
          }

          .watermark {
            position: fixed !important;
            top: 50% !important;
            left: 50% !important;
            transform: translate(-50%, -50%) !important;
            width: 500px !important;
            height: 500px !important;
            opacity: 0.05 !important;
            z-index: -1 !important;
            pointer-events: none !important;
            border-radius: 9999px !important;
            display: block !important;
          }
        }
      `}</style>

      <div className="space-y-1 no-print">
        <h1 className="text-xl font-black text-primary font-headline text-center md:text-left uppercase tracking-tighter">Student Management</h1>
      </div>

      <Tabs defaultValue="list" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-white border-2 border-primary/20 h-12 p-1 rounded-xl mb-4 tabs-list-area shadow-sm no-print">
          <TabsTrigger 
            value="list" 
            className="rounded-lg data-[state=active]:bg-blue-600 data-[state=active]:text-white font-bold text-[13px] uppercase tracking-widest transition-all"
          >
            <List className="h-4 w-4 mr-2" /> Basic List
          </TabsTrigger>
          <TabsTrigger 
            value="details" 
            className="rounded-lg data-[state=active]:bg-green-600 data-[state=active]:text-white font-bold text-[13px] uppercase tracking-widest transition-all"
          >
            <LayoutGrid className="h-4 w-4 mr-2" /> Details & Serials
          </TabsTrigger>
        </TabsList>

        <div className="space-y-4">
          <TabsContent value="list" className="mt-0 space-y-4 outline-none">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 filters-area no-print">
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger className="bg-card border-primary/30 h-10 rounded-xl font-bold text-primary text-[13px]"><SelectValue placeholder="Year" /></SelectTrigger>
                <SelectContent className="bg-card border-2 border-primary/20 rounded-xl">
                  <SelectItem value="all" className="text-[13px] font-bold">All Years</SelectItem>
                  {academicYears.map(y => <SelectItem key={y.id} value={y.id} className="text-[13px] font-bold">{y.year}</SelectItem>)}
                </SelectContent>
              </Select>

              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger className="bg-card border-primary/30 h-10 rounded-xl font-bold text-primary text-[13px]"><SelectValue placeholder="Class" /></SelectTrigger>
                <SelectContent className="bg-card border-2 border-primary/20 rounded-xl">
                  <SelectItem value="all" className="text-[13px] font-bold">All Classes</SelectItem>
                  {classes.map(c => <SelectItem key={c.id} value={c.id} className="text-[13px] font-bold">{c.name}</SelectItem>)}
                </SelectContent>
              </Select>

              <Select value={selectedStream} onValueChange={setSelectedStream}>
                <SelectTrigger className="bg-card border-primary/30 h-10 rounded-xl font-bold text-primary text-[13px]"><SelectValue placeholder="Stream" /></SelectTrigger>
                <SelectContent className="bg-card border-2 border-primary/20 rounded-xl">
                  <SelectItem value="all" className="text-[13px] font-bold">All Streams</SelectItem>
                  {streams.map(s => <SelectItem key={s.id} value={s.id} className="text-[13px] font-bold">{s.name}</SelectItem>)}
                </SelectContent>
              </Select>

              <Select value={sortOrder} onValueChange={setSortOrder}>
                <SelectTrigger className="bg-card border-primary/30 h-10 rounded-xl font-bold text-primary text-[13px]"><SelectValue placeholder="Sort" /></SelectTrigger>
                <SelectContent className="bg-card border-2 border-primary/20 rounded-xl">
                  <SelectItem value="a-z" className="text-[13px] font-bold">A - Z</SelectItem>
                  <SelectItem value="z-a" className="text-[13px] font-bold">Z - A</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="relative no-print">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40" />
              <Input placeholder="Search student..." className="pl-11 h-10 bg-card border-primary/30 rounded-xl font-bold text-primary text-[13px]" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>

            <div className="grid grid-cols-2 gap-3 action-buttons no-print">
              <Button onClick={handleCopyNames} variant="outline" className="h-10 rounded-xl font-black uppercase text-[11px] tracking-widest border-2 border-primary/20 shadow-sm"><Copy className="h-4 w-4 mr-2" /> Copy Names</Button>
              <Button onClick={handlePrint} className="bg-primary text-white h-10 rounded-xl font-black uppercase text-[11px] tracking-widest shadow-md"><Printer className="h-4 w-4 mr-2" /> Print List</Button>
            </div>

            <div className="table-container border-2 border-primary/20 rounded-2xl overflow-hidden bg-white shadow-xl">
              <div className="hidden print:block text-center py-6 border-b-4 border-black bg-white print-title">
                <h2 className="text-2xl font-black text-black uppercase tracking-tight">THE HITLERS KIDSZONE DAYCARE CENTER (HKDC)</h2>
                <p className="text-[11px] text-black font-bold uppercase tracking-[0.3em] mt-1">Official Student Register - Basic List</p>
                <div className="mt-4 flex justify-center gap-10 text-[10px] font-black uppercase">
                  <span>Class: {classes.find(c => c.id === selectedClass)?.name || "All"}</span>
                  <span>Year: {academicYears.find(y => y.id === selectedYear)?.year || "All"}</span>
                  <span>Total Students: {filteredStudents.length}</span>
                </div>
              </div>
              <Table className="bg-transparent border-collapse">
                <TableHeader className="bg-[#bae6fd]">
                  <TableRow className="border-b border-primary/20 h-12">
                    <TableHead className="w-16 text-[#0369a1] font-black text-[11px] uppercase border-r border-primary/10 text-center">No.</TableHead>
                    <TableHead className="text-[#0369a1] font-black text-[11px] uppercase border-r border-primary/10 text-center">Student Full Name</TableHead>
                    <TableHead className="w-24 text-[#0369a1] font-black text-[11px] uppercase text-center">Sex</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student, idx) => {
                    const currentGender = student.gender || 'M';
                    return (
                      <TableRow key={student.id} className={cn(
                        "border-b border-primary/5 h-12 transition-colors hover:bg-primary/5",
                        idx % 2 === 0 ? "bg-white" : "bg-[#f0f9ff]"
                      )}>
                        <TableCell className="text-center font-black text-primary/40 border-r border-primary/10 text-[11px]">{idx + 1}</TableCell>
                        <TableCell className="text-left border-r border-primary/10 px-4">
                          <p className="name-text text-primary font-black text-[11px] leading-tight uppercase">{student.name}</p>
                        </TableCell>
                        <TableCell className="text-center cursor-pointer select-none no-print" onClick={() => toggleGender(student.id, currentGender)}>
                          <span className={cn("font-black text-[11px] transition-colors", currentGender === "F" ? "text-pink-600" : "text-blue-600")}>{currentGender}</span>
                        </TableCell>
                        <TableCell className="text-center font-black text-[11px] hidden print:table-cell">
                          {currentGender}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {filteredStudents.length === 0 && (
                    <TableRow><TableCell colSpan={3} className="py-20 text-center text-primary/20 font-black uppercase text-[10px] tracking-widest">No students found.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="details" className="mt-0 space-y-6 outline-none">
            <div className="text-center space-y-2 no-print bg-primary/5 p-6 rounded-2xl border-2 border-dashed border-primary/20">
              <p className="text-primary font-bold text-xs uppercase tracking-widest">Assign automated Exam Numbers and Serial Numbers for parents.</p>
              <div className="flex flex-wrap justify-center gap-3 mt-4">
                <Button onClick={handleGenerateNumbers} className="bg-indigo-600 hover:bg-indigo-700 text-white h-12 px-8 rounded-xl font-black uppercase text-[11px] tracking-widest shadow-lg active:scale-95 transition-all">
                  <Key className="h-4 w-4 mr-2" /> Generate All Numbers
                </Button>
                <Button onClick={handlePrint} variant="outline" className="h-12 px-8 rounded-xl font-black uppercase text-[11px] tracking-widest border-2 border-primary/20 shadow-md">
                  <Printer className="h-4 w-4 mr-2" /> Print Details
                </Button>
              </div>
            </div>

            <div className="table-container border-2 border-primary/20 rounded-2xl overflow-hidden bg-white shadow-xl">
              <div className="hidden print:block text-center py-6 border-b-4 border-black bg-white print-title">
                <h2 className="text-2xl font-black text-black uppercase tracking-tight">THE HITLERS KIDSZONE DAYCARE CENTER (HKDC)</h2>
                <p className="text-[11px] text-black font-bold uppercase tracking-[0.3em] mt-1">Official Student Register - Details & Serials</p>
                <div className="mt-4 flex justify-center gap-10 text-[10px] font-black uppercase">
                  <span>Class: {classes.find(c => c.id === selectedClass)?.name || "All"}</span>
                  <span>Exam: Official Archive</span>
                  <span>Total: {filteredStudents.length}</span>
                </div>
              </div>
              <Table className="bg-transparent border-collapse">
                <TableHeader className="bg-[#bae6fd]">
                  <TableRow className="border-b border-primary/20 h-12">
                    <TableHead className="w-16 text-[#0369a1] font-black text-[11px] uppercase border-r border-primary/10 text-center">No.</TableHead>
                    <TableHead className="text-[#0369a1] font-black text-[11px] uppercase border-r border-primary/10 text-center">Student Full Name</TableHead>
                    <TableHead className="w-40 text-[#0369a1] font-black text-[11px] uppercase border-r border-primary/10 text-center">Exam No.</TableHead>
                    <TableHead className="w-40 text-[#0369a1] font-black text-[11px] uppercase border-r border-primary/10 text-center">Serial No.</TableHead>
                    <TableHead className="w-28 text-[#0369a1] font-black text-[11px] uppercase text-center actions-col no-print">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student, idx) => (
                    <TableRow key={student.id} className={cn(
                      "border-b border-primary/5 h-14 transition-colors hover:bg-primary/5",
                      idx % 2 === 0 ? "bg-white" : "bg-[#f0f9ff]"
                    )}>
                      <TableCell className="text-center font-black text-primary/40 border-r border-primary/10 text-[11px]">{idx + 1}</TableCell>
                      <TableCell className="py-1 px-4 border-r border-primary/10">
                        <div className="space-y-0.5 text-center">
                          <p className="font-black text-primary uppercase text-[11px] leading-tight name-text">{student.name}</p>
                          <p className="text-[9px] font-bold text-primary/40 uppercase meta-info no-print">{student.phoneNumber || "NO PHONE"}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-black text-[#0369a1] border-r border-primary/10 text-[11px] py-1">
                        <div className="flex items-center justify-center gap-2">
                          {student.examNumber || "---"}
                          {student.examNumber && student.examNumber !== "Pending" && (
                            <button 
                              className="h-6 w-6 text-primary/30 hover:text-primary no-print flex items-center justify-center transition-colors"
                              onClick={() => handleCopyText(student.examNumber!)}
                            >
                              <Copy className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-black text-[#0369a1] border-r border-primary/10 text-[11px] py-1">
                        <div className="flex items-center justify-center gap-2">
                          <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md border border-indigo-100">{student.password || "---"}</span>
                          {student.password && student.password !== "Pending" && (
                            <button 
                              className="h-6 w-6 text-primary/30 hover:text-primary no-print flex items-center justify-center transition-colors"
                              onClick={() => handleCopyText(student.password!)}
                            >
                              <Copy className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-center py-1 px-1 actions-col no-print">
                        <div className="flex items-center justify-center gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:bg-blue-50 rounded-lg" onClick={() => handleEditClick(student)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="bg-card border-4 border-primary/30 rounded-3xl max-w-md">
                              <DialogHeader><DialogTitle className="text-primary font-black uppercase text-xl text-center">Edit Student</DialogTitle></DialogHeader>
                              <div className="space-y-4 py-4">
                                <div className="space-y-2">
                                  <Label className="font-black uppercase text-[10px] text-primary/70 ml-2">Full Name</Label>
                                  <Input value={editForm.name} onChange={(e) => setEditForm({...editForm, name: e.target.value})} className="h-12 bg-white border-primary/30 rounded-xl font-bold" />
                                </div>
                                <div className="space-y-2">
                                  <Label className="font-black uppercase text-[10px] text-primary/70 ml-2">Guardian Phone</Label>
                                  <Input value={editForm.phoneNumber} onChange={(e) => setEditForm({...editForm, phoneNumber: e.target.value})} placeholder="07XXXXXXXX" className="h-12 bg-white border-primary/30 rounded-xl font-bold" />
                                </div>
                              </div>
                              <DialogFooter>
                                <Button onClick={handleUpdate} className="w-full h-14 bg-primary text-white font-black uppercase tracking-widest rounded-xl shadow-lg">Save Changes</Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>

                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="h-4 w-4" /></Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="bg-card border-4 border-primary/40 rounded-[2rem]">
                              <AlertDialogHeader>
                                <AlertDialogTitle className="text-primary font-black uppercase text-xl text-center">Confirm Deletion</AlertDialogTitle>
                                <AlertDialogDescription className="font-bold text-primary/70 text-sm text-center">Are you sure you want to remove "{student.name}"? This action cannot be undone.</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter className="pt-4 gap-2">
                                <AlertDialogCancel className="font-black uppercase text-[10px] rounded-xl border-primary/20">Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(student.id)} className="bg-red-600 hover:bg-red-700 text-white font-black uppercase text-[10px] rounded-xl">Delete Now</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredStudents.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="py-20 text-center text-primary/20 font-black uppercase text-[10px] tracking-widest">No student details found.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </div>
      </Tabs>

      {/* Watermark Logo for Print */}
      <img src={APP_LOGO} className="watermark hidden print:block" alt="Watermark" />

      <div className="bg-primary/5 border-2 border-dashed border-primary/20 p-6 rounded-[2rem] text-center space-y-3 no-print">
        <FileText className="h-8 w-8 text-primary/30 mx-auto" />
        <h4 className="text-primary font-black uppercase text-xs">Print Instructions</h4>
        <p className="text-[10px] font-bold text-primary/60 uppercase max-w-2xl mx-auto leading-relaxed">
          To print the list or details, simply open the desired tab above and click the "Print" button. The system will automatically format the table for A4 paper and include the school's official header.
        </p>
      </div>
    </div>
  );
}
