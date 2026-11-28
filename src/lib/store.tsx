
"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { getDatabase, ref, onValue, set, get, remove, push, update, Database } from 'firebase/database';
import { getAuth, onAuthStateChanged, User, signOut, Auth } from 'firebase/auth';
import { firebaseConfig } from '@/firebase/config';

// Re-export all necessary types
export type Student = {
  id: string;
  name: string;
  age: number;
  gradeLevel: string;
  email: string;
  classId?: string;
  streamId?: string;
  academicYearId?: string;
  username?: string;
  examNumber?: string;
  password?: string;
  gender?: 'M' | 'F';
  phoneNumber?: string;
};

export type FinancePayment = {
  id: string;
  studentId: string;
  amount: number;
  category: 'Fees' | 'Food' | 'Uniform';
  month: string;
  year: string;
  date: string;
  validityDays?: number;
};

export type FinanceStudent = {
  id: string;
  name: string;
  age?: number;
  guardianName?: string;
  guardianPhone?: string;
  registrationDate: string;
  gender: 'M' | 'F';
  healthStatus?: string;
  address?: string;
  studentPhoto?: string;
  guardianPhoto?: string;
  classId: string;
  streamId: string;
  yearId: string;
  totalUniformDue: number;
  adaRate?: number;
  foodRate?: number;
};

export type SuperAdmin = {
  id: string;
  name: string;
  phone: string;
  email: string;
  serialNumber: string;
  createdAt: string;
};

export type Subject = {
  id: string;
  name: string;
  code?: string;
  teacherName?: string;
};

export type Grade = {
  id: string;
  studentId: string;
  subjectId: string;
  score: number;
  assignment: string;
  date: string;
  classId?: string;
  streamId?: string;
  academicYearId?: string;
  isAbsent?: boolean;
};

export type ResultArchive = {
  id: string;
  title: string;
  classId: string;
  streamId: string;
  yearId: string;
  examTypeId: string;
  createdAt: string;
  snapshot: any[]; 
  subjectsSnapshot: Subject[];
};

export type ReportMetadata = {
  id: string;
  sentCount?: number;
  conduct?: {
    smartness: string;
    obedience: string;
    timeManagement: string;
    participation: string;
    cooperation: string;
    propertyCare: string;
  };
  remarks?: {
    teacher: string;
    head: string;
  };
  dates?: {
    closing: string;
    opening: string;
  };
};

export type SystemSettings = {
  closingDate: string;
  openingDate: string;
  showSignatures: boolean;
  canEditResults: boolean;
  announcement: string;
  academicPassword: string;
  teacherSignature?: string;
  headSignature?: string;
};

export type SchoolClass = { id: string; name: string; };
export type Stream = { id: string; name: string; };
export type ExamType = { id: string; name: string; };
export type AcademicYear = { id: string; year: string; status: 'active' | 'inactive'; };
export type GradingScale = {
  A: { min: number; max: number };
  B: { min: number; max: number };
  C: { min: number; max: number };
  D: { min: number; max: number };
  E: { min: number; max: number };
};
export type ClassSetting = { 
  subjects: string[]; 
  streams: string[]; 
  examTypes: string[]; 
  grading?: GradingScale; 
};

export const getValidityDays = (amount: number, category: string): number => {
  if (category === 'Uniform') return 0;
  if (category === 'Food') {
    if (amount >= 30000) return 30;
    if (amount >= 15000) return 15;
    if (amount >= 7500) return 7;
    if (amount >= 1500) return 1;
    return 0;
  }
  if (category === 'Fees') return Math.floor(amount / 1000);
  return 0;
};

type TrackerStore = {
  user: User | null;
  students: Student[];
  financeStudents: FinanceStudent[];
  financePayments: FinancePayment[];
  superAdmins: SuperAdmin[];
  subjects: Subject[];
  grades: Grade[];
  archives: ResultArchive[];
  reportMetadata: Record<string, ReportMetadata>;
  classes: SchoolClass[];
  streams: Stream[];
  examTypes: ExamType[];
  academicYears: AcademicYear[];
  classSettings: Record<string, ClassSetting>;
  globalGrading: GradingScale;
  systemSettings: SystemSettings;
  settingsPassword: string;
  loading: boolean;
  logout: () => Promise<void>;
  addStudent: (student: Omit<Student, 'id' | 'username' | 'password' | 'examNumber'>) => Promise<void>;
  updateStudent: (id: string, data: Partial<Student>) => Promise<void>;
  addFinanceStudent: (data: Omit<FinanceStudent, 'id'>) => Promise<string>;
  addFinancePayment: (data: Omit<FinancePayment, 'id'>) => Promise<void>;
  addSuperAdmin: (data: Omit<SuperAdmin, 'id' | 'serialNumber' | 'createdAt'>) => Promise<string>;
  deleteFinanceStudent: (id: string) => Promise<void>;
  deleteFinancePayment: (id: string) => Promise<void>;
  generateExamNumbers: (studentIds: string[], prefix: string) => Promise<void>;
  addSubject: (subject: Omit<Subject, 'id'>) => Promise<void>;
  addGrade: (grade: Omit<Grade, 'id'>, id?: string) => Promise<void>;
  addArchive: (archive: Omit<ResultArchive, 'id' | 'createdAt'>) => Promise<void>;
  saveReportMetadata: (studentId: string, examTypeId: string, data: Partial<ReportMetadata>) => Promise<void>;
  incrementSentCount: (studentId: string, examTypeId: string) => Promise<void>;
  addClass: (cls: Omit<SchoolClass, 'id'>) => Promise<void>;
  addStream: (stream: Omit<Stream, 'id'>) => Promise<void>;
  addExamType: (exam: Omit<ExamType, 'id'>) => Promise<void>;
  addAcademicYear: (year: Omit<AcademicYear, 'id'>) => Promise<void>;
  deleteItem: (path: string, id: string) => Promise<void>;
  updateClassSettings: (classId: string, settings: Partial<ClassSetting>) => Promise<void>;
  updateGlobalGrading: (grading: GradingScale) => Promise<void>;
  updateSystemSettings: (settings: Partial<SystemSettings>) => Promise<void>;
  updateSettingsPassword: (newPassword: string) => Promise<void>;
  getAverageForSubject: (subjectId: string) => number;
};

const StoreContext = createContext<TrackerStore | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [financeStudents, setFinanceStudents] = useState<FinanceStudent[]>([]);
  const [financePayments, setFinancePayments] = useState<FinancePayment[]>([]);
  const [superAdmins, setSuperAdmins] = useState<SuperAdmin[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [archives, setArchives] = useState<ResultArchive[]>([]);
  const [reportMetadata, setReportMetadata] = useState<Record<string, ReportMetadata>>({});
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [streams, setStreams] = useState<Stream[]>([]);
  const [examTypes, setExamTypes] = useState<ExamType[]>([]);
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [classSettings, setClassSettings] = useState<Record<string, ClassSetting>>({});
  const [globalGrading, setGlobalGrading] = useState<GradingScale>({
    A: { min: 81, max: 100 }, B: { min: 61, max: 80 }, C: { min: 41, max: 60 }, D: { min: 21, max: 40 }, E: { min: 0, max: 20 },
  });
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    closingDate: "", openingDate: "", showSignatures: true, canEditResults: true, announcement: "", academicPassword: "1340", teacherSignature: "", headSignature: ""
  });
  const [settingsPassword, setSettingsPassword] = useState<string>("1340");
  const [loading, setLoading] = useState(true);
  const [db, setDb] = useState<Database | null>(null);
  const [auth, setAuth] = useState<Auth | null>(null);

  useEffect(() => {
    try {
      const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
      const firebaseDb = getDatabase(app);
      const firebaseAuth = getAuth(app);
      setDb(firebaseDb);
      setAuth(firebaseAuth);

      const unsubscribeAuth = onAuthStateChanged(
        firebaseAuth,
        (u) => {
          setUser(u);
          setLoading(false);
        },
        (error) => {
          console.error("Firebase auth state error:", error);
          setLoading(false);
        }
      );

      const sync = (path: string, setter: (data: any) => void) => {
        return onValue(
          ref(firebaseDb, path),
          (snapshot) => {
            const data = snapshot.val();
            setter(data ? Object.keys(data).map(k => ({ id: k, ...data[k] })) : []);
          },
          (error) => {
            console.error(`Firebase RTDB listener error at '${path}':`, error);
          }
        );
      };

      const unsubs = [
        sync('students', setStudents), sync('financeStudents', setFinanceStudents), sync('financePayments', setFinancePayments),
        sync('superAdmins', setSuperAdmins), sync('subjects', setSubjects), sync('grades', setGrades), sync('archives', setArchives),
        onValue(
          ref(firebaseDb, 'reportMetadata'),
          (snap) => { setReportMetadata(snap.val() || {}); },
          (error) => { console.error("Firebase RTDB listener error at 'reportMetadata':", error); }
        ),
        sync('classes', setClasses), sync('streams', setStreams),
        sync('examTypes', setExamTypes), sync('academicYears', setAcademicYears),
        onValue(
          ref(firebaseDb, 'classSettings'),
          (snap) => { setClassSettings(snap.val() || {}); },
          (error) => { console.error("Firebase RTDB listener error at 'classSettings':", error); }
        ),
        onValue(
          ref(firebaseDb, 'systemSettings'),
          (snap) => {
            const val = snap.val();
            setSystemSettings(val || {
              closingDate: "", openingDate: "", showSignatures: true, canEditResults: true, announcement: "", academicPassword: "1340", teacherSignature: "", headSignature: ""
            });
          },
          (error) => { console.error("Firebase RTDB listener error at 'systemSettings':", error); }
        ),
        onValue(
          ref(firebaseDb, 'globalGrading'),
          (snap) => {
            const val = snap.val();
            setGlobalGrading(val || {
              A: { min: 81, max: 100 }, B: { min: 61, max: 80 }, C: { min: 41, max: 60 }, D: { min: 21, max: 40 }, E: { min: 0, max: 20 },
            });
          },
          (error) => { console.error("Firebase RTDB listener error at 'globalGrading':", error); }
        ),
        onValue(
          ref(firebaseDb, 'settingsPassword'),
          (snap) => {
            const val = snap.val();
            if (typeof val === 'string' && val.trim() !== "") setSettingsPassword(val);
            else setSettingsPassword("1340");
          },
          (error) => { console.error("Firebase RTDB listener error at 'settingsPassword':", error); }
        )
      ];
      
      return () => { unsubscribeAuth(); unsubs.forEach(u => u()); };
    } catch (error) {
      console.error("Failed to initialize Firebase in StoreProvider:", error);
      setLoading(false);
    }
  }, []);

  const logout = async () => {
    if (!auth) {
      console.error("Cannot logout: Firebase Auth is not initialized.");
      return;
    }
    try {
      await signOut(auth);
      if (typeof window !== 'undefined') {
        localStorage.clear();
        sessionStorage.clear();
      }
    } catch (error) {
      console.error("Failed to sign out:", error);
      throw error;
    }
  };

  const addStudent = async (data: any) => {
    if (!db) {
      console.error("Cannot add student: Firebase Database is not initialized.");
      return;
    }
    try {
      await set(push(ref(db, 'students')), { ...data, password: "Pending", examNumber: "Pending" });
    } catch (error) {
      console.error("Failed to add student:", error);
      throw error;
    }
  };

  const addFinanceStudent = async (data: any): Promise<string> => {
    if (!db) {
      console.error("Cannot add finance student: Firebase Database is not initialized.");
      return "";
    }
    try {
      const n = push(ref(db, 'financeStudents'));
      await set(n, data);
      return n.key || "";
    } catch (error) {
      console.error("Failed to add finance student:", error);
      throw error;
    }
  };

  const addFinancePayment = async (data: any) => {
    if (!db) {
      console.error("Cannot add finance payment: Firebase Database is not initialized.");
      return;
    }
    try {
      await set(push(ref(db, 'financePayments')), { ...data, validityDays: getValidityDays(data.amount, data.category) });
    } catch (error) {
      console.error("Failed to add finance payment:", error);
      throw error;
    }
  };

  const addSuperAdmin = async (data: any): Promise<string> => {
    if (!db) {
      console.error("Cannot add super admin: Firebase Database is not initialized.");
      return "";
    }
    try {
      const sn = `HKDC-ADMIN-${Math.floor(1000 + Math.random() * 8999)}`;
      await set(push(ref(db, 'superAdmins')), { ...data, serialNumber: sn, createdAt: new Date().toISOString() });
      return sn;
    } catch (error) {
      console.error("Failed to add super admin:", error);
      throw error;
    }
  };

  const deleteFinanceStudent = async (id: string) => {
    if (!db) {
      console.error("Cannot delete finance student: Firebase Database is not initialized.");
      return;
    }
    try {
      await remove(ref(db, `financeStudents/${id}`));
    } catch (error) {
      console.error(`Failed to delete finance student '${id}':`, error);
      throw error;
    }
  };

  const deleteFinancePayment = async (id: string) => {
    if (!db) {
      console.error("Cannot delete finance payment: Firebase Database is not initialized.");
      return;
    }
    try {
      await remove(ref(db, `financePayments/${id}`));
    } catch (error) {
      console.error(`Failed to delete finance payment '${id}':`, error);
      throw error;
    }
  };

  const updateStudent = async (id: string, data: any) => {
    if (!db) {
      console.error("Cannot update student: Firebase Database is not initialized.");
      return;
    }
    try {
      await update(ref(db, `students/${id}`), data);
    } catch (error) {
      console.error(`Failed to update student '${id}':`, error);
      throw error;
    }
  };

  const generateExamNumbers = async (studentIds: string[], prefix: string) => {
    if (!db) {
      console.error("Cannot generate exam numbers: Firebase Database is not initialized.");
      return;
    }
    try {
      const ups: Record<string, any> = {};
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      studentIds.forEach((id, i) => {
        ups[`students/${id}/examNumber`] = `${prefix}${(i+1).toString().padStart(4, '0')}`;
        let sn = 'SN-';
        for(let j=0; j<4; j++) sn += chars.charAt(Math.floor(Math.random() * chars.length));
        ups[`students/${id}/password`] = sn;
      });
      await update(ref(db), ups);
    } catch (error) {
      console.error("Failed to generate exam numbers:", error);
      throw error;
    }
  };

  const addSubject = async (data: any) => {
    if (!db) {
      console.error("Cannot add subject: Firebase Database is not initialized.");
      return;
    }
    try {
      await set(push(ref(db, 'subjects')), data);
    } catch (error) {
      console.error("Failed to add subject:", error);
      throw error;
    }
  };

  const addGrade = async (data: any, id?: string) => {
    if (!db) {
      console.error("Cannot add/update grade: Firebase Database is not initialized.");
      return;
    }
    try {
      if (id) {
        await update(ref(db, `grades/${id}`), data);
      } else {
        await set(push(ref(db, 'grades')), data);
      }
    } catch (error) {
      console.error("Failed to save grade:", error);
      throw error;
    }
  };

  const addArchive = async (data: any) => {
    if (!db) {
      console.error("Cannot add archive: Firebase Database is not initialized.");
      return;
    }
    try {
      await set(push(ref(db, 'archives')), { ...data, createdAt: new Date().toISOString() });
    } catch (error) {
      console.error("Failed to add archive:", error);
      throw error;
    }
  };

  const saveReportMetadata = async (sid: string, etid: string, data: any) => {
    if (!db) {
      console.error("Cannot save report metadata: Firebase Database is not initialized.");
      return;
    }
    try {
      const k = `${sid}_${etid}`;
      const snap = await get(ref(db, `reportMetadata/${k}`));
      await set(ref(db, `reportMetadata/${k}`), { ...(snap.val() || { id: k }), ...data });
    } catch (error) {
      console.error(`Failed to save report metadata for '${sid}_${etid}':`, error);
      throw error;
    }
  };

  const incrementSentCount = async (sid: string, etid: string) => {
    if (!db) {
      console.error("Cannot increment sent count: Firebase Database is not initialized.");
      return;
    }
    try {
      const k = `${sid}_${etid}`;
      const snap = await get(ref(db, `reportMetadata/${k}`));
      const cur = snap.val() || { id: k, sentCount: 0 };
      await set(ref(db, `reportMetadata/${k}`), { ...cur, sentCount: (cur.sentCount || 0) + 1 });
    } catch (error) {
      console.error(`Failed to increment sent count for '${sid}_${etid}':`, error);
      throw error;
    }
  };

  const addClass = async (d: any) => {
    if (!db) {
      console.error("Cannot add class: Firebase Database is not initialized.");
      return;
    }
    try {
      await set(push(ref(db, 'classes')), d);
    } catch (error) {
      console.error("Failed to add class:", error);
      throw error;
    }
  };

  const addStream = async (d: any) => {
    if (!db) {
      console.error("Cannot add stream: Firebase Database is not initialized.");
      return;
    }
    try {
      await set(push(ref(db, 'streams')), d);
    } catch (error) {
      console.error("Failed to add stream:", error);
      throw error;
    }
  };

  const addExamType = async (d: any) => {
    if (!db) {
      console.error("Cannot add exam type: Firebase Database is not initialized.");
      return;
    }
    try {
      await set(push(ref(db, 'examTypes')), d);
    } catch (error) {
      console.error("Failed to add exam type:", error);
      throw error;
    }
  };

  const addAcademicYear = async (d: any) => {
    if (!db) {
      console.error("Cannot add academic year: Firebase Database is not initialized.");
      return;
    }
    try {
      await set(push(ref(db, 'academicYears')), d);
    } catch (error) {
      console.error("Failed to add academic year:", error);
      throw error;
    }
  };

  const deleteItem = async (p: string, id: string) => {
    if (!db) {
      console.error("Cannot delete item: Firebase Database is not initialized.");
      return;
    }
    try {
      await remove(ref(db, `${p}/${id}`));
    } catch (error) {
      console.error(`Failed to delete item at '${p}/${id}':`, error);
      throw error;
    }
  };
  
  const updateClassSettings = async (classId: string, s: Partial<ClassSetting>) => {
    if (!db) {
      console.error("Cannot update class settings: Firebase Database is not initialized.");
      return;
    }
    try {
      const snap = await get(ref(db, `classSettings/${classId}`));
      const current = snap.val() || { subjects: [], streams: [], examTypes: [] };
      await set(ref(db, `classSettings/${classId}`), { ...current, ...s });
    } catch (error) {
      console.error(`Failed to update class settings for '${classId}':`, error);
      throw error;
    }
  };

  const updateSystemSettings = async (d: any) => {
    if (!db) {
      console.error("Cannot update system settings: Firebase Database is not initialized.");
      return;
    }
    try {
      await update(ref(db, 'systemSettings'), d);
    } catch (error) {
      console.error("Failed to update system settings:", error);
      throw error;
    }
  };

  const updateGlobalGrading = async (g: any) => {
    if (!db) {
      console.error("Cannot update global grading: Firebase Database is not initialized.");
      return;
    }
    try {
      await set(ref(db, 'globalGrading'), g);
    } catch (error) {
      console.error("Failed to update global grading:", error);
      throw error;
    }
  };

  const updateSettingsPassword = async (p: string) => {
    if (!db) {
      console.error("Cannot update settings password: Firebase Database is not initialized.");
      return;
    }
    try {
      await set(ref(db, 'settingsPassword'), p);
    } catch (error) {
      console.error("Failed to update settings password:", error);
      throw error;
    }
  };

  const getAverageForSubject = (sid: string) => {
    const sg = grades.filter(g => g.subjectId === sid);
    return sg.length ? Math.round(sg.reduce((a,c) => a + c.score, 0) / sg.length) : 0;
  };

  return (
    <StoreContext.Provider value={{
      user, students, financeStudents, financePayments, superAdmins, subjects, grades, archives, reportMetadata, classes, streams, examTypes, academicYears, classSettings, globalGrading, systemSettings,
      settingsPassword, loading, logout, addStudent, updateStudent, addFinanceStudent, addFinancePayment, addSuperAdmin, deleteFinanceStudent, deleteFinancePayment,
      generateExamNumbers, addSubject, addGrade, addArchive, saveReportMetadata, incrementSentCount, addClass, addStream,
      addExamType, addAcademicYear, deleteItem, updateClassSettings, updateGlobalGrading, updateSystemSettings, updateSettingsPassword, getAverageForSubject
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useTracker() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useTracker must be used within a StoreProvider');
  return context;
}
