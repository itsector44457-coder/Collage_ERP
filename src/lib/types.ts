export type Role = "admin" | "staff" | "student";
export type Section = "A" | "B";

export interface Department {
  id: string;
  code: string;
  name: string;
  shortName: string;
  established: number;
  intake: number;
  hod: string;
  /** Academic years used for classes, subjects and exams (DCA runs one semester in year 1). */
  years: number;
  /** Total semesters in the programme (BCA 6 over 3 years, PGDCA 2, DCA 1). */
  semesters: number;
  /** Public duration label, e.g. "3 Years (6 Semesters)". */
  duration: string;
}

export interface Faculty {
  id: string;
  name: string;
  deptId: string;
  designation: string;
  qualification: string;
  email: string;
  phone: string;
  experience: number;
  status: "Active" | "On Leave";
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  deptId: string;
  year: number;
  credits: number;
  facultyId: string;
  facultyName: string;
}

export interface ClassInfo {
  id: string;
  deptId: string;
  deptCode: string;
  deptName: string;
  year: number;
  section: Section;
  room: string;
  classTeacher: string;
  strength: number;
}

export interface Student {
  id: string;
  roll: string;
  name: string;
  deptId: string;
  deptCode: string;
  deptName: string;
  year: number;
  /** Current semester inside the programme (1-6). Promotions move this forward. */
  semester: number;
  section: Section;
  classId: string;
  email: string;
  phone: string;
  guardian: string;
  guardianPhone: string;
  gender: "Male" | "Female";
  category: "General" | "OBC" | "SC" | "ST" | "EWS";
  dob: string;
  bloodGroup: string;
  address: string;
  admissionYear: number;
  status: "Active" | "Detained" | "Passed out";
  /** Session the student left in ("2026–27"). Set when they pass out. */
  passOutSession?: string;
  /** Date the pass-out was recorded. */
  passOutDate?: string;
}

export interface FeeTxn {
  date: string;
  amount: number;
  mode: string;
  ref: string;
}

export interface FeeRecord {
  studentId: string;
  roll: string;
  name: string;
  classId: string;
  deptId: string;
  deptCode: string;
  year: number;
  total: number;
  paid: number;
  due: number;
  dueDate: string;
  status: "Paid" | "Partial" | "Pending" | "Overdue";
  transactions: FeeTxn[];
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  date: string;
  category: "Examination" | "Fee" | "Event" | "Admission" | "General";
  audience: "All" | "Students" | "Faculty";
  pinned?: boolean;
}

export interface ExamSchedule {
  id: string;
  title: string;
  deptId: string;
  deptCode: string;
  year: number;
  startDate: string;
  endDate: string;
  type: "Mid Semester" | "End Semester" | "Practical / Viva";
  status: "Scheduled" | "Ongoing" | "Completed";
}

export interface TimetableCell {
  subject: string;
  code: string;
  faculty: string;
  room: string;
  kind: "Theory" | "Lab";
}

export interface TimetableRow {
  label: string;
  time: string;
  isBreak: boolean;
  cells: (TimetableCell | null)[];
}

export interface SubjectAttendance {
  code: string;
  name: string;
  held: number;
  attended: number;
}

export interface StudentAttendance {
  held: number;
  attended: number;
  percent: number;
  subjects: SubjectAttendance[];
}

export interface SemesterResult {
  semester: number;
  sgpa: number;
  subjects: {
    code: string;
    name: string;
    credits: number;
    marks: number;
    grade: string;
  }[];
}

export interface Session {
  role: Role;
  id: string;
  name: string;
  email: string;
  designation: string;
}
