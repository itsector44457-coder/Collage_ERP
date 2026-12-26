import { buildTimetable, DAYS } from "./timetable";
import type {
  ClassInfo,
  Department,
  ExamSchedule,
  Faculty,
  FeeRecord,
  Notice,
  SemesterResult,
  Student,
  StudentAttendance,
  Subject,
  TimetableRow,
} from "./types";

/* ------------------------------------------------------------------ */
/* Institution profile                                                 */
/* ------------------------------------------------------------------ */

export const INSTITUTION = {
  name: "Grafix Institute",
  shortName: "Grafix",
  city: "Guna",
  state: "Madhya Pradesh",
  pincode: "473001",
  address:
    "Plot No. 350, Ward No. 21, Patrakar Colony, Bajrang Garh Bypass Road (AB Road), Khejra, Guna, Madhya Pradesh 473001",
  affiliation:
    "Affiliated to Makhanlal Chaturvedi National University of Journalism & Communication, Bhopal",
  university: "Makhanlal Chaturvedi National University (MCU), Bhopal",
  academicYear: "2026–27",
  term: "Odd Semester",
  phone: "+91 98272 58203",
  altPhone: "+91 98272 76543",
  whatsapp: "+91 98272 58203",
  email: "info@grafixguna.in",
  principal: "Office of the Director",
  established: 2006,
  aishe: "C-31304",
  hours: "9:00 AM – 5:00 PM (Monday to Saturday)",
  batches: "Morning batches from 7:30 AM",
  rating: "4.6 / 5 on Google (103 reviews)",
  tagline: "Computer Education · BCA · PGDCA · DCA",
};

export const ACADEMIC_YEAR = INSTITUTION.academicYear;

/* ------------------------------------------------------------------ */
/* Deterministic pseudo-random generator (stable demo data)            */
/* ------------------------------------------------------------------ */

function mulberry32(seed: number) {
  let s = seed;
  return function next() {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const rng = mulberry32(20261226);

function pick<T>(list: readonly T[]): T {
  return list[Math.floor(rng() * list.length)];
}

function between(min: number, max: number): number {
  return Math.floor(min + rng() * (max - min + 1));
}

/* ------------------------------------------------------------------ */
/* Departments (programmes)                                            */
/* ------------------------------------------------------------------ */

export const DEPARTMENTS: Department[] = [
  {
    id: "bca",
    code: "BCA",
    name: "Bachelor of Computer Applications",
    shortName: "BCA",
    established: 2006,
    intake: 120,
    hod: "Prof. Rajesh Tiwari",
    years: 3,
  },
  {
    id: "bsc",
    code: "BSC",
    name: "B.Sc. Computer Science",
    shortName: "B.Sc. CS",
    established: 2008,
    intake: 120,
    hod: "Prof. Sunita Agrawal",
    years: 3,
  },
  {
    id: "pgd",
    code: "PGD",
    name: "PGDCA — Post Graduate Diploma in Computer Applications",
    shortName: "PGDCA",
    established: 2007,
    intake: 60,
    hod: "Prof. Deepak Jain",
    years: 1,
  },
  {
    id: "dca",
    code: "DCA",
    name: "DCA — Diploma in Computer Applications",
    shortName: "DCA",
    established: 2006,
    intake: 60,
    hod: "Prof. Neha Saxena",
    years: 1,
  },
];

export function getDepartment(id: string): Department | undefined {
  return DEPARTMENTS.find((d) => d.id === id);
}

/* ------------------------------------------------------------------ */
/* Faculty                                                             */
/* ------------------------------------------------------------------ */

const FACULTY_SEED: {
  deptId: string;
  name: string;
  designation: string;
  qualification: string;
}[] = [
  { deptId: "bca", name: "Prof. Rajesh Tiwari", designation: "Professor & Head", qualification: "MCA, Ph.D. (Computer Science)" },
  { deptId: "bca", name: "Prof. Kavita Mishra", designation: "Associate Professor", qualification: "MCA (Software Engineering)" },
  { deptId: "bca", name: "Mr. Amit Khare", designation: "Assistant Professor", qualification: "M.Tech (Computer Science)" },
  { deptId: "bca", name: "Ms. Rhea Kapoor", designation: "Assistant Professor", qualification: "MCA (Web Technologies)" },
  { deptId: "bsc", name: "Prof. Sunita Agrawal", designation: "Professor & Head", qualification: "M.Sc., Ph.D. (Computer Science)" },
  { deptId: "bsc", name: "Prof. Manish Dubey", designation: "Associate Professor", qualification: "M.Sc. (Mathematics & Computing)" },
  { deptId: "bsc", name: "Ms. Poonam Yadav", designation: "Assistant Professor", qualification: "M.Sc. (Computer Science)" },
  { deptId: "bsc", name: "Mr. Saurabh Rathore", designation: "Assistant Professor", qualification: "MCA (Data Science)" },
  { deptId: "pgd", name: "Prof. Deepak Jain", designation: "Professor & Head", qualification: "MCA (Database Systems)" },
  { deptId: "pgd", name: "Ms. Ankita Sharma", designation: "Associate Professor", qualification: "MCA (Java & Web)" },
  { deptId: "pgd", name: "Mr. Vivek Soni", designation: "Assistant Professor", qualification: "M.Tech (Software Systems)" },
  { deptId: "pgd", name: "Ms. Preeti Gupta", designation: "Assistant Professor", qualification: "MCA (Project Management)" },
  { deptId: "dca", name: "Prof. Neha Saxena", designation: "Professor & Head", qualification: "MCA (Computer Applications)" },
  { deptId: "dca", name: "Mr. Rakesh Ahirwar", designation: "Associate Professor", qualification: "MCA (Tally & Accounting)" },
  { deptId: "dca", name: "Ms. Jyoti Malviya", designation: "Assistant Professor", qualification: "B.Ed., MCA (Office Automation)" },
  { deptId: "dca", name: "Mr. Anil Kushwaha", designation: "Assistant Professor", qualification: "MCA (Hardware & Networking)" },
];

function slugEmail(name: string): string {
  return name
    .replace(/^(Dr\.|Mr\.|Ms\.|Mrs\.|Prof\.)\s+/i, "")
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .trim()
    .replace(/\s+/g, ".");
}

export const FACULTY: Faculty[] = FACULTY_SEED.map((f, index) => ({
  id: `fac-${String(index + 1).padStart(2, "0")}`,
  name: f.name,
  deptId: f.deptId,
  designation: f.designation,
  qualification: f.qualification,
  email: `${slugEmail(f.name)}@grafixguna.in`,
  phone: `+91 9${between(100000000, 899999999)}`,
  experience: between(3, 18),
  status: index === 7 ? "On Leave" : "Active",
}));

export function getFaculty(id: string): Faculty | undefined {
  return FACULTY.find((f) => f.id === id);
}

export function facultyForDept(deptId: string): Faculty[] {
  return FACULTY.filter((f) => f.deptId === deptId);
}

/* ------------------------------------------------------------------ */
/* Subjects                                                            */
/* ------------------------------------------------------------------ */

const SUBJECT_NAMES: Record<string, string[][]> = {
  bca: [
    ["Computer Fundamentals", "Programming in C", "Digital Electronics", "Mathematics for Computing", "Communication Skills"],
    ["Data Structures", "DBMS & SQL", "Object Oriented Programming (Java)", "Web Technologies (HTML/CSS/JS)", "Operating Systems"],
    ["Software Engineering", "Python Programming", "Computer Networks", "Web Development (PHP/MySQL)", "Major Project & Seminar"],
  ],
  bsc: [
    ["Computer Fundamentals", "Programming in C", "Physics for Computing", "Mathematics I", "Communication Skills"],
    ["Data Structures", "Database Systems", "OOP with C++", "Computer Organisation", "Web Designing"],
    ["Operating Systems", "Python & Data Science Basics", "Computer Networks", "Cloud & Cyber Security", "Project Work"],
  ],
  pgd: [
    ["Advanced Java", "Database Management (Oracle)", "Web Application Development", "Software Project Management", "Practical Lab & Viva"],
  ],
  dca: [
    ["Computer Fundamentals & Windows", "MS Office (Word / Excel / PowerPoint)", "Internet & E-mail", "Tally with GST", "Practical Lab"],
  ],
};

const CREDITS = [4, 4, 3, 3, 2];

export const SUBJECTS: Subject[] = [];
for (const dept of DEPARTMENTS) {
  const names = SUBJECT_NAMES[dept.id] ?? [];
  const deptFaculty = facultyForDept(dept.id);
  names.forEach((yearNames, yearIndex) => {
    yearNames.forEach((name, subjectIndex) => {
      const faculty = deptFaculty[(subjectIndex + yearIndex) % deptFaculty.length];
      SUBJECTS.push({
        id: `${dept.id}-s${yearIndex + 1}-${subjectIndex + 1}`,
        code: `${dept.code}-${yearIndex + 1}0${subjectIndex + 1}`,
        name,
        deptId: dept.id,
        year: yearIndex + 1,
        credits: CREDITS[subjectIndex] ?? 3,
        facultyId: faculty.id,
        facultyName: faculty.name,
      });
    });
  });
}

export function subjectsFor(deptId: string, year: number): Subject[] {
  return SUBJECTS.filter((s) => s.deptId === deptId && s.year === year);
}

export function subjectsForFaculty(facultyId: string): Subject[] {
  return SUBJECTS.filter((s) => s.facultyId === facultyId);
}

/* ------------------------------------------------------------------ */
/* Classes (programme + year + section)                                */
/* ------------------------------------------------------------------ */

const SECTIONS = ["A", "B"] as const;

export const CLASSES: ClassInfo[] = [];
for (const dept of DEPARTMENTS) {
  for (let year = 1; year <= dept.years; year += 1) {
    SECTIONS.forEach((section, sectionIndex) => {
      const deptFaculty = facultyForDept(dept.id);
      const teacher = deptFaculty[(year + sectionIndex) % deptFaculty.length];
      CLASSES.push({
        id: `${dept.id}-${year}-${section}`,
        deptId: dept.id,
        deptCode: dept.code,
        deptName: dept.name,
        year,
        section,
        room: `${dept.code}-LAB-${year}0${sectionIndex + 1}`,
        classTeacher: teacher.name,
        strength: 24,
      });
    });
  }
}

export function getClass(id: string): ClassInfo | undefined {
  return CLASSES.find((c) => c.id === id);
}

export function classLabel(id: string): string {
  const cls = getClass(id);
  if (!cls) return id;
  return `${cls.deptCode} · Year ${cls.year} · Sec ${cls.section}`;
}

/* ------------------------------------------------------------------ */
/* Students                                                            */
/* ------------------------------------------------------------------ */

const MALE_NAMES = ["Aarav", "Vivaan", "Aditya", "Rohan", "Arjun", "Karan", "Siddharth", "Rahul", "Aman", "Nikhil", "Harsh", "Yash", "Manish", "Ankit", "Pranav", "Shivam", "Abhishek", "Saurabh", "Deepak", "Ritesh"];
const FEMALE_NAMES = ["Ananya", "Priya", "Sneha", "Ishita", "Aditi", "Neha", "Pooja", "Shruti", "Kavya", "Meera", "Riya", "Tanvi", "Divya", "Aishwarya", "Sakshi", "Nidhi", "Swati", "Ritika", "Shreya", "Anjali"];
const SURNAMES = ["Sharma", "Verma", "Patel", "Gupta", "Singh", "Yadav", "Tiwari", "Joshi", "Mehta", "Nair", "Reddy", "Iyer", "Chauhan", "Rathore", "Mishra", "Pandey", "Kulkarni", "Deshmukh", "Das", "Bose"];
const CATEGORIES: Student["category"][] = ["General", "OBC", "SC", "ST", "EWS"];
const BLOOD = ["A+", "B+", "O+", "AB+", "A-", "B-", "O-"];
const LOCALITIES = ["A-B Road", "Patrakar Colony", "Khejra", "Bajrang Garh", "Jayanti Colony", "Sada Colony", "Roshanpura", "Guna Naka"];

const CURRENT_YEAR = 2026;

export const STUDENTS: Student[] = [];
for (const dept of DEPARTMENTS) {
  let deptSequence = 0;
  for (let year = 1; year <= dept.years; year += 1) {
    for (const section of SECTIONS) {
      const classId = `${dept.id}-${year}-${section}`;
      for (let i = 0; i < 24; i += 1) {
        deptSequence += 1;
        const isMale = rng() > 0.45;
        const first = isMale ? pick(MALE_NAMES) : pick(FEMALE_NAMES);
        const last = pick(SURNAMES);
        const admissionYear = CURRENT_YEAR - year + 1;
        const id = `${classId}-${String(i + 1).padStart(2, "0")}`;
        STUDENTS.push({
          id,
          roll: `${String(admissionYear).slice(2)}${dept.code}${String(deptSequence).padStart(3, "0")}`,
          name: `${first} ${last}`,
          deptId: dept.id,
          deptCode: dept.code,
          deptName: dept.name,
          year,
          section,
          classId,
          email: `${first.toLowerCase()}.${last.toLowerCase()}${deptSequence}@student.grafixguna.in`,
          phone: `+91 8${between(100000000, 999999999)}`,
          guardian: `Mr. ${pick(MALE_NAMES)} ${last}`,
          guardianPhone: `+91 7${between(100000000, 999999999)}`,
          gender: isMale ? "Male" : "Female",
          category: pick(CATEGORIES),
          dob: `${admissionYear - 18}-${String(between(1, 12)).padStart(2, "0")}-${String(between(1, 28)).padStart(2, "0")}`,
          bloodGroup: pick(BLOOD),
          address: `${between(1, 240)}, ${pick(LOCALITIES)}, Guna, MP`,
          admissionYear,
          status: rng() > 0.97 ? "Detained" : "Active",
        });
      }
    }
  }
}

export function getStudent(id: string): Student | undefined {
  return STUDENTS.find((s) => s.id === id);
}

export function studentsForClass(classId: string): Student[] {
  return STUDENTS.filter((s) => s.classId === classId);
}

/* ------------------------------------------------------------------ */
/* Attendance                                                          */
/* ------------------------------------------------------------------ */

export function getStudentAttendance(studentId: string): StudentAttendance {
  const student = getStudent(studentId);
  const subjects = student ? subjectsFor(student.deptId, student.year) : [];
  const local = mulberry32(hash(studentId));

  const subjectRows = subjects.map((subject) => {
    const held = 24 + Math.floor(local() * 6);
    const ratio = 0.62 + local() * 0.36;
    return {
      code: subject.code,
      name: subject.name,
      held,
      attended: Math.min(held, Math.round(held * ratio)),
    };
  });

  const held = subjectRows.reduce((sum, s) => sum + s.held, 0) || 132;
  const attended = subjectRows.reduce((sum, s) => sum + s.attended, 0);
  return {
    held,
    attended,
    percent: held === 0 ? 0 : Math.round((attended / held) * 1000) / 10,
    subjects: subjectRows,
  };
}

/** Class-level attendance for dashboards and reports. */
export function classAttendance(classId: string): { strength: number; percent: number } {
  const students = studentsForClass(classId);
  if (students.length === 0) return { strength: 0, percent: 0 };
  const total = students.reduce((sum, s) => sum + getStudentAttendance(s.id).percent, 0);
  return { strength: students.length, percent: Math.round((total / students.length) * 10) / 10 };
}

export const WEEKLY_ATTENDANCE = [
  { day: "Mon", percent: 91.4 },
  { day: "Tue", percent: 88.2 },
  { day: "Wed", percent: 92.6 },
  { day: "Thu", percent: 86.9 },
  { day: "Fri", percent: 84.3 },
  { day: "Sat", percent: 78.5 },
];

export function lowAttendanceStudents(limit = 10): { student: Student; percent: number }[] {
  return STUDENTS.map((student) => ({
    student,
    percent: getStudentAttendance(student.id).percent,
  }))
    .filter((row) => row.percent < 75)
    .sort((a, b) => a.percent - b.percent)
    .slice(0, limit);
}

/* ------------------------------------------------------------------ */
/* Fees                                                                */
/* ------------------------------------------------------------------ */

export const FEE_STRUCTURE = [
  { head: "Tuition Fee", amount: 12000 },
  { head: "Computer Lab Fee", amount: 3000 },
  { head: "Library & Internet Fee", amount: 1500 },
  { head: "University / Examination Fee", amount: 2000 },
  { head: "Student Activity Fee", amount: 800 },
  { head: "Caution Deposit (refundable)", amount: 1000 },
];

export const TOTAL_FEE = FEE_STRUCTURE.reduce((sum, item) => sum + item.amount, 0);

const MODES = ["UPI", "Net Banking", "Debit Card", "Cash (Counter)"];

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export const FEES: FeeRecord[] = STUDENTS.map((student) => {
  const local = mulberry32(hash(`fee-${student.id}`));
  const roll = local();
  const total = TOTAL_FEE;
  let paid = 0;
  let status: FeeRecord["status"] = "Pending";

  if (roll < 0.58) {
    paid = total;
    status = "Paid";
  } else if (roll < 0.84) {
    paid = Math.round(total / 2);
    status = local() > 0.6 ? "Overdue" : "Partial";
  } else {
    paid = 0;
    status = "Pending";
  }

  const transactions =
    paid > 0
      ? [
          {
            date: `${CURRENT_YEAR}-${pad(between(6, 8))}-${pad(between(1, 28))}`,
            amount: paid,
            mode: MODES[Math.floor(local() * MODES.length)],
            ref: `TXN${between(100000, 999999)}`,
          },
        ]
      : [];

  return {
    studentId: student.id,
    roll: student.roll,
    name: student.name,
    classId: student.classId,
    deptId: student.deptId,
    deptCode: student.deptCode,
    year: student.year,
    total,
    paid,
    due: total - paid,
    dueDate: status === "Overdue" ? "2026-10-31" : "2026-12-31",
    status,
    transactions,
  };
});

export function getFee(studentId: string): FeeRecord | undefined {
  return FEES.find((f) => f.studentId === studentId);
}

/* ------------------------------------------------------------------ */
/* Examinations                                                        */
/* ------------------------------------------------------------------ */

export const EXAMS: ExamSchedule[] = DEPARTMENTS.flatMap((dept, index) => [
  {
    id: `exam-${dept.id}-mid`,
    title: `Mid Semester Examination — ${INSTITUTION.term}`,
    deptId: dept.id,
    deptCode: dept.code,
    year: dept.years,
    startDate: `2026-11-${pad(9 + index)}`,
    endDate: `2026-11-${pad(14 + index)}`,
    type: "Mid Semester",
    status: "Completed",
  },
  {
    id: `exam-${dept.id}-end`,
    title: `End Semester Examination — ${INSTITUTION.term}`,
    deptId: dept.id,
    deptCode: dept.code,
    year: dept.years,
    startDate: `2026-12-${pad(10 + index)}`,
    endDate: `2026-12-${pad(20 + index)}`,
    type: "End Semester",
    status: "Ongoing",
  },
  {
    id: `exam-${dept.id}-practical`,
    title: "Practical Examination & Viva",
    deptId: dept.id,
    deptCode: dept.code,
    year: dept.years,
    startDate: `2026-12-${pad(21 + index)}`,
    endDate: `2026-12-${pad(24 + index)}`,
    type: "Practical / Viva",
    status: "Scheduled",
  },
]);

/* ------------------------------------------------------------------ */
/* Notices                                                             */
/* ------------------------------------------------------------------ */

export const NOTICES: Notice[] = [
  {
    id: "notice-01",
    title: "End Semester Practical Examination & Viva Schedule",
    body: "The practical examination and viva for the odd semester will be held from 21 December 2026 in the computer labs. Students must carry their hall ticket, practical file and ID card. Lab batches of 20 students each are displayed on the notice board of the respective programme.",
    date: "2026-12-22",
    category: "Examination",
    audience: "Students",
    pinned: true,
  },
  {
    id: "notice-02",
    title: "MCU Examination Form — Last Date 10 January 2027",
    body: "Students of BCA, B.Sc. (Computer Science), PGDCA and DCA must fill the Makhanlal Chaturvedi National University examination form online and submit the printed copy at the office with the university examination fee before 10 January 2027.",
    date: "2026-12-20",
    category: "Examination",
    audience: "Students",
  },
  {
    id: "notice-03",
    title: "New Batch — Tally with GST and Web Designing",
    body: "Admissions are open for the new certificate batches in Tally with GST, Web Designing (HTML/CSS/JavaScript) and MS Office. Morning batches start at 7:30 AM and evening batches at 4:00 PM. Contact the office for the batch calendar.",
    date: "2026-12-18",
    category: "Admission",
    audience: "All",
  },
  {
    id: "notice-04",
    title: "Semester Fee — Pay Before 31 December 2026",
    body: "The odd semester fee can be paid online through UPI, net banking or debit card, or at the accounts counter. A late fee of Rs. 200 applies after 31 December 2026. Fee receipts are available immediately on the student portal.",
    date: "2026-12-15",
    category: "Fee",
    audience: "Students",
  },
  {
    id: "notice-05",
    title: "Computer Lab Timings Extended for Project Work",
    body: "From 15 December 2026 the computer labs will remain open until 6:30 PM on working days for final-year project work. Students must carry their ID card and use only their allotted lab machine.",
    date: "2026-12-12",
    category: "General",
    audience: "Students",
  },
  {
    id: "notice-06",
    title: "Faculty Meeting — Internal Marks Moderation",
    body: "A meeting of all programme heads and subject faculty will be held in the conference room on 27 December 2026 at 11:00 AM to moderate internal assessment marks before the university examination.",
    date: "2026-12-10",
    category: "General",
    audience: "Faculty",
  },
  {
    id: "notice-07",
    title: "Winter Break from 26 December 2026",
    body: "The institute will remain closed for winter break from 26 December 2026 to 01 January 2027. Computer labs will stay open on 27–30 December for students working on their major project, with prior approval from the programme head.",
    date: "2026-12-08",
    category: "General",
    audience: "All",
  },
  {
    id: "notice-08",
    title: "Scholarship Applications — Post Matric (MP State)",
    body: "Eligible SC/ST/OBC students must submit the Post Matric Scholarship application with income and caste certificates at the office by 15 January 2027. The office will assist with the online portal submission free of charge.",
    date: "2026-12-05",
    category: "Fee",
    audience: "Students",
  },
];

/* ------------------------------------------------------------------ */
/* Timetable                                                           */
/* ------------------------------------------------------------------ */

export { DAYS, PERIODS } from "./timetable";

const timetableCache = new Map<string, TimetableRow[]>();

export function getTimetable(classId: string): TimetableRow[] {
  const cached = timetableCache.get(classId);
  if (cached) return cached;

  const cls = getClass(classId);
  if (!cls) return [];

  const rows = buildTimetable(
    {
      id: cls.id,
      deptId: cls.deptId,
      deptCode: cls.deptCode,
      year: cls.year,
      section: cls.section,
    },
    subjectsFor(cls.deptId, cls.year),
  );

  timetableCache.set(classId, rows);
  return rows;
}

/** Weekly schedule for a faculty member across all classes they teach. */
export function facultySchedule(facultyId: string): {
  day: string;
  rows: { time: string; slot: string; subject: string; className: string; room: string }[];
}[] {
  const taught = subjectsForFaculty(facultyId);
  const classes = CLASSES.filter((cls) =>
    taught.some((s) => s.deptId === cls.deptId && s.year === cls.year),
  );

  return DAYS.map((day, dayIndex) => {
    const rows: { time: string; slot: string; subject: string; className: string; room: string }[] = [];
    for (const cls of classes) {
      const timetable = getTimetable(cls.id);
      for (const row of timetable) {
        if (row.isBreak) continue;
        const cell = row.cells[dayIndex];
        if (!cell) continue;
        if (!taught.some((s) => s.name === cell.subject || `Practical: ${s.name}` === cell.subject)) continue;
        rows.push({
          time: row.time,
          slot: row.label,
          subject: cell.subject,
          className: classLabel(cls.id),
          room: cell.room,
        });
      }
    }
    return { day, rows: rows.slice(0, 5) };
  });
}

/* ------------------------------------------------------------------ */
/* Results                                                             */
/* ------------------------------------------------------------------ */

function gradeFor(marks: number): string {
  if (marks >= 90) return "O";
  if (marks >= 80) return "A+";
  if (marks >= 70) return "A";
  if (marks >= 60) return "B+";
  if (marks >= 50) return "B";
  if (marks >= 40) return "C";
  return "F";
}

export function getResults(studentId: string): SemesterResult[] {
  const student = getStudent(studentId);
  if (!student) return [];
  const subjects = subjectsFor(student.deptId, student.year);
  const local = mulberry32(hash(`result-${studentId}`));

  return [1, 2].map((offset) => {
    const semester = (student.year - 1) * 2 + offset;
    const rows = subjects.map((subject) => {
      const marks = 45 + Math.floor(local() * 50);
      return {
        code: subject.code,
        name: subject.name,
        credits: subject.credits,
        marks,
        grade: gradeFor(marks),
      };
    });
    const weighted = rows.reduce((sum, row) => sum + row.marks * row.credits, 0);
    const credits = rows.reduce((sum, row) => sum + row.credits, 0);
    return {
      semester,
      sgpa: Math.round((weighted / Math.max(credits, 1) / 10) * 100) / 100,
      subjects: rows,
    };
  });
}

/* ------------------------------------------------------------------ */
/* Aggregates                                                          */
/* ------------------------------------------------------------------ */

export function getDashboardStats() {
  const totalStudents = STUDENTS.length;
  const activeStudents = STUDENTS.filter((s) => s.status === "Active").length;
  const totalFaculty = FACULTY.length;
  const totalClasses = CLASSES.length;
  const totalSubjects = SUBJECTS.length;

  const collected = FEES.reduce((sum, f) => sum + f.paid, 0);
  const billed = FEES.reduce((sum, f) => sum + f.total, 0);
  const pending = billed - collected;

  const attendanceAvg =
    Math.round(
      (STUDENTS.reduce((sum, s) => sum + getStudentAttendance(s.id).percent, 0) / totalStudents) * 10,
    ) / 10;

  return {
    totalStudents,
    activeStudents,
    totalFaculty,
    totalClasses,
    totalSubjects,
    departments: DEPARTMENTS.length,
    collected,
    billed,
    pending,
    collectionRate: Math.round((collected / billed) * 1000) / 10,
    attendanceAvg,
    pendingStudents: FEES.filter((f) => f.due > 0).length,
    defaulters: FEES.filter((f) => f.status === "Overdue").length,
  };
}

export function departmentSummary() {
  return DEPARTMENTS.map((dept) => {
    const students = STUDENTS.filter((s) => s.deptId === dept.id);
    const fees = FEES.filter((f) => f.deptId === dept.id);
    const collected = fees.reduce((sum, f) => sum + f.paid, 0);
    const billed = fees.reduce((sum, f) => sum + f.total, 0);
    const attendance =
      students.length === 0
        ? 0
        : Math.round(
            (students.reduce((sum, s) => sum + getStudentAttendance(s.id).percent, 0) /
              students.length) *
              10,
          ) / 10;
    return {
      dept,
      students: students.length,
      faculty: facultyForDept(dept.id).length,
      attendance,
      collected,
      billed,
      due: billed - collected,
    };
  });
}
