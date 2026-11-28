
export type Grade = {
  id: string;
  studentId: string;
  subjectId: string;
  score: number;
  assignment: string;
  date: string;
};

export type Student = {
  id: string;
  name: string;
  age: number;
  gradeLevel: string;
  email: string;
};

export type Subject = {
  id: string;
  name: string;
  teacher: string;
};

export const INITIAL_STUDENTS: Student[] = [
  { id: 's1', name: 'Alice Thompson', age: 14, gradeLevel: '8th Grade', email: 'alice.t@school.edu' },
  { id: 's2', name: 'Bob Roberts', age: 15, gradeLevel: '9th Grade', email: 'bob.r@school.edu' },
  { id: 's3', name: 'Charlie Davis', age: 14, gradeLevel: '8th Grade', email: 'charlie.d@school.edu' },
  { id: 's4', name: 'Diana Prince', age: 15, gradeLevel: '9th Grade', email: 'diana.p@school.edu' },
];

export const INITIAL_SUBJECTS: Subject[] = [
  { id: 'subj1', name: 'Mathematics', teacher: 'Mr. Smith' },
  { id: 'subj2', name: 'Science', teacher: 'Mrs. Higgins' },
  { id: 'subj3', name: 'History', teacher: 'Ms. Miller' },
  { id: 'subj4', name: 'Literature', teacher: 'Mr. Byron' },
];

export const INITIAL_GRADES: Grade[] = [
  { id: 'g1', studentId: 's1', subjectId: 'subj1', score: 92, assignment: 'Midterm Exam', date: '2024-03-10' },
  { id: 'g2', studentId: 's1', subjectId: 'subj1', score: 88, assignment: 'Algebra Quiz', date: '2024-03-15' },
  { id: 'g3', studentId: 's2', subjectId: 'subj1', score: 75, assignment: 'Midterm Exam', date: '2024-03-10' },
  { id: 'g4', studentId: 's1', subjectId: 'subj2', score: 95, assignment: 'Biology Lab', date: '2024-03-12' },
  { id: 'g5', studentId: 's3', subjectId: 'subj3', score: 82, assignment: 'Civil War Essay', date: '2024-03-20' },
  { id: 'g6', studentId: 's4', subjectId: 'subj1', score: 98, assignment: 'Midterm Exam', date: '2024-03-10' },
];
