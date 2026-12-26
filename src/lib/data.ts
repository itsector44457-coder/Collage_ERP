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
  TimetableCell,
  TimetableRow,
} from "./types";

/* ------------------------------------------------------------------ */
/* Institution profile                                                 */
/* ------------------------------------------------------------------ */

export const INSTITUTION = {
  name: "Government College of Engineering & Technology",
  shortName: "GCET",
  city: "Bhopal",
  state: "Madhya Pradesh",
  pincode: "462033",
  address: "Kolar Road, Bhopal, Madhya Pradesh 462033",
  affiliation: "Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV), Bhopal",
  academicYear: "2026–27",
  term: "Odd Semester",
  phone: "+91 755 2490 100",
  email: "office@gcetbhopal.ac.in",
  principal: "Dr. R. K. Shrivastava",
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
/* Departments (branches)                                              */
/* ------------------------------------------------------------------ */

export const DEPARTMENTS: Department[] = [
  {
    id: "cse",
    code: "CSE",
    name: "Computer Science & Engineering",
    shortName: "Computer Science",
    established: 1998,
    intake: 120,
    hod: "Dr. Rakesh Malviya",
  },
  {
    id: "it",
    code: "IT",
    name: "Information Technology",
    shortName: "Information Technology",
    established: 2004,
    intake: 60,
    hod: "Dr. Neeraj Chourasia",
  },
  {
    id: "ece",
    code: "ECE",
    name: "Electronics & Communication Engineering",
    shortName: "Electronics & Comm.",
    established: 1998,
    intake: 60,
    hod: "Dr. Alok Pandey",
  },
  {
    id: "me",
    code: "ME",
    name: "Mechanical Engineering",
    shortName: "Mechanical",
    established: 1998,
    intake: 60,
    hod: "Dr. Sanjay Gupta",
  },
  {
    id: "ce",
    code: "CE",
    name: "Civil Engineering",
    shortName: "Civil",
    established: 2001,
    intake: 60,
    hod: "Dr. Vinod Sharma",
  },
  {
    id: "ee",
    code: "EE",
    name: "Electrical Engineering",
    shortName: "Electrical",
    established: 2001,
    intake: 60,
    hod: "Dr. Anil Kori",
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
  { deptId: "cse", name: "Dr. Rakesh Malviya", designation: "Professor & Head", qualification: "Ph.D. (Computer Science)" },
  { deptId: "cse", name: "Dr. Sunita Bansal", designation: "Associate Professor", qualification: "Ph.D. (Software Engineering)" },
  { deptId: "cse", name: "Mr. Amit Khare", designation: "Assistant Professor", qualification: "M.Tech (CSE)" },
  { deptId: "cse", name: "Ms. Priyanka Jain", designation: "Assistant Professor", qualification: "M.Tech (Data Science)" },
  { deptId: "cse", name: "Mr. Swapnil Dubey", designation: "Assistant Professor", qualification: "M.Tech (CSE)" },
  { deptId: "it", name: "Dr. Neeraj Chourasia", designation: "Professor & Head", qualification: "Ph.D. (IT)" },
  { deptId: "it", name: "Dr. Shweta Agrawal", designation: "Associate Professor", qualification: "Ph.D. (Information Systems)" },
  { deptId: "it", name: "Mr. Rohit Soni", designation: "Assistant Professor", qualification: "M.Tech (IT)" },
  { deptId: "it", name: "Ms. Ankita Shukla", designation: "Assistant Professor", qualification: "M.Tech (Cyber Security)" },
  { deptId: "it", name: "Mr. Vivek Nema", designation: "Assistant Professor", qualification: "MCA" },
  { deptId: "ece", name: "Dr. Alok Pandey", designation: "Professor & Head", qualification: "Ph.D. (Electronics)" },
  { deptId: "ece", name: "Dr. Meena Tiwari", designation: "Associate Professor", qualification: "Ph.D. (VLSI Design)" },
  { deptId: "ece", name: "Mr. Gaurav Rathore", designation: "Assistant Professor", qualification: "M.Tech (VLSI)" },
  { deptId: "ece", name: "Ms. Shalini Verma", designation: "Assistant Professor", qualification: "M.Tech (Communication)" },
  { deptId: "ece", name: "Mr. Manoj Yadav", designation: "Assistant Professor", qualification: "M.Tech (Embedded Systems)" },
  { deptId: "me", name: "Dr. Sanjay Gupta", designation: "Professor & Head", qualification: "Ph.D. (Thermal Engineering)" },
  { deptId: "me", name: "Dr. Pradeep Soni", designation: "Associate Professor", qualification: "Ph.D. (Machine Design)" },
  { deptId: "me", name: "Mr. Devendra Patidar", designation: "Assistant Professor", qualification: "M.E. (Production)" },
  { deptId: "me", name: "Ms. Ritu Namdeo", designation: "Assistant Professor", qualification: "M.Tech (Industrial Engineering)" },
  { deptId: "me", name: "Mr. Ashish Thakur", designation: "Assistant Professor", qualification: "M.E. (CAD/CAM)" },
  { deptId: "ce", name: "Dr. Vinod Sharma", designation: "Professor & Head", qualification: "Ph.D. (Structural Engineering)" },
  { deptId: "ce", name: "Dr. Krishna Kaushal", designation: "Associate Professor", qualification: "Ph.D. (Geotechnical)" },
  { deptId: "ce", name: "Mr. Jitendra Ahirwar", designation: "Assistant Professor", qualification: "M.E. (Structures)" },
  { deptId: "ce", name: "Ms. Suman Rai", designation: "Assistant Professor", qualification: "M.Tech (Environmental)" },
  { deptId: "ce", name: "Mr. Ravi Bhaskar", designation: "Assistant Professor", qualification: "M.E. (Transportation)" },
  { deptId: "ee", name: "Dr. Anil Kori", designation: "Professor & Head", qualification: "Ph.D. (Power Systems)" },
  { deptId: "ee", name: "Dr. Sadhana Mishra", designation: "Associate Professor", qualification: "Ph.D. (Control Systems)" },
  { deptId: "ee", name: "Mr. Pankaj Lodhi", designation: "Assistant Professor", qualification: "M.Tech (Power Electronics)" },
  { deptId: "ee", name: "Ms. Jyoti Kushwaha", designation: "Assistant Professor", qualification: "M.Tech (Electrical Drives)" },
  { deptId: "ee", name: "Mr. Hemant Solanki", designation: "Assistant Professor", qualification: "M.E. (Power Systems)" },
];

function slugEmail(name: string): string {
  return name
    .replace(/^(Dr\.|Mr\.|Ms\.|Mrs\.)\s+/i, "")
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
  email: `${slugEmail(f.name)}@gcetbhopal.ac.in`,
  phone: `+91 9${between(100000000, 899999999)}`,
  experience: between(3, 24),
  status: index === 12 ? "On Leave" : "Active",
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
  cse: [
    ["Engineering Mathematics-I", "Programming for Problem Solving", "Basic Electrical & Electronics", "Engineering Graphics & Design", "Communication Skills"],
    ["Data Structures", "Digital Logic Design", "Object Oriented Programming", "Discrete Mathematics", "Environmental Science"],
    ["Database Management Systems", "Operating Systems", "Computer Networks", "Design & Analysis of Algorithms", "Software Engineering"],
    ["Compiler Design", "Artificial Intelligence", "Cloud Computing", "Information & Network Security", "Major Project (Phase-I)"],
  ],
  it: [
    ["Engineering Mathematics-I", "Fundamentals of Information Technology", "Programming for Problem Solving", "Engineering Physics", "Communication Skills"],
    ["Data Structures", "Computer Organization", "Web Technologies", "Discrete Mathematics", "Cyber Ethics & Laws"],
    ["Database Systems", "Operating Systems", "Computer Networks", "Java Programming", "Software Testing"],
    ["Data Warehousing & Mining", "Machine Learning", "Mobile Application Development", "Information Security", "Major Project (Phase-I)"],
  ],
  ece: [
    ["Engineering Mathematics-I", "Basic Electronics", "Programming for Problem Solving", "Engineering Graphics & Design", "Communication Skills"],
    ["Electronic Devices & Circuits", "Digital System Design", "Signals & Systems", "Network Theory", "Environmental Science"],
    ["Analog Communication", "Digital Communication", "Microcontrollers & Embedded Systems", "Electromagnetic Theory", "Digital Signal Processing"],
    ["VLSI Design", "Wireless Communication", "Antenna & Wave Propagation", "Industrial Automation", "Major Project (Phase-I)"],
  ],
  me: [
    ["Engineering Mathematics-I", "Engineering Mechanics", "Engineering Graphics & Design", "Basic Electrical Engineering", "Communication Skills"],
    ["Thermodynamics", "Strength of Materials", "Fluid Mechanics", "Manufacturing Processes", "Material Science"],
    ["Theory of Machines", "Heat Transfer", "Machine Design", "Metrology & Instrumentation", "Industrial Engineering"],
    ["Refrigeration & Air Conditioning", "CAD/CAM", "Power Plant Engineering", "Automobile Engineering", "Major Project (Phase-I)"],
  ],
  ce: [
    ["Engineering Mathematics-I", "Engineering Mechanics", "Building Materials", "Engineering Drawing", "Communication Skills"],
    ["Surveying & Geomatics", "Strength of Materials", "Fluid Mechanics", "Concrete Technology", "Engineering Geology"],
    ["Structural Analysis", "Transportation Engineering", "Geotechnical Engineering", "Water Resource Engineering", "Environmental Engineering"],
    ["Design of Steel Structures", "Construction Management", "Earthquake Engineering", "Advanced Foundation Engineering", "Major Project (Phase-I)"],
  ],
  ee: [
    ["Engineering Mathematics-I", "Basic Electrical Engineering", "Engineering Physics", "Engineering Graphics & Design", "Communication Skills"],
    ["Electrical Circuit Analysis", "Electrical Machines-I", "Digital Electronics", "Signals & Systems", "Environmental Science"],
    ["Electrical Machines-II", "Power Systems-I", "Control Systems", "Measurement & Instrumentation", "Power Electronics"],
    ["Power Systems-II", "Switchgear & Protection", "Electrical Drives & Traction", "Renewable Energy Systems", "Major Project (Phase-I)"],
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
/* Classes (branch + year + section)                                   */
/* ------------------------------------------------------------------ */

const SECTIONS = ["A", "B"] as const;

export const CLASSES: ClassInfo[] = [];
for (const dept of DEPARTMENTS) {
  for (let year = 1; year <= 4; year += 1) {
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
        room: `${dept.code}-LH-${year}0${sectionIndex + 1}`,
        classTeacher: teacher.name,
        strength: 12,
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
const LOCALITIES = ["Kolar Road", "Ayodhya Bypass", "MP Nagar", "Bairagarh", "Shahpura", "Indrapuri", "Habibganj", "Karond"];

const CURRENT_YEAR = 2026;

export const STUDENTS: Student[] = [];
for (const dept of DEPARTMENTS) {
  let deptSequence = 0;
  for (let year = 1; year <= 4; year += 1) {
    for (const section of SECTIONS) {
      const classId = `${dept.id}-${year}-${section}`;
      for (let i = 0; i < 12; i += 1) {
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
          email: `${first.toLowerCase()}.${last.toLowerCase()}${deptSequence}@student.gcetbhopal.ac.in`,
          phone: `+91 8${between(100000000, 999999999)}`,
          guardian: `${isMale ? "Mr." : "Mrs."} ${pick(MALE_NAMES)} ${last}`,
          guardianPhone: `+91 7${between(100000000, 999999999)}`,
          gender: isMale ? "Male" : "Female",
          category: pick(CATEGORIES),
          dob: `${admissionYear - 18}-${String(between(1, 12)).padStart(2, "0")}-${String(between(1, 28)).padStart(2, "0")}`,
          bloodGroup: pick(BLOOD),
          address: `${between(1, 240)}, ${pick(LOCALITIES)}, Bhopal, MP`,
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
  { head: "Tuition Fee", amount: 48000 },
  { head: "Development Fee", amount: 6000 },
  { head: "Laboratory Fee", amount: 4000 },
  { head: "Examination Fee", amount: 3500 },
  { head: "Library Fee", amount: 1500 },
  { head: "Student Insurance", amount: 1000 },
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
    year: 3,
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
    year: 3,
    startDate: `2026-12-${pad(10 + index)}`,
    endDate: `2026-12-${pad(20 + index)}`,
    type: "End Semester",
    status: "Ongoing",
  },
  {
    id: `exam-${dept.id}-practical`,
    title: "Practical / Viva-Voce Examination",
    deptId: dept.id,
    deptCode: dept.code,
    year: 3,
    startDate: `2026-12-${pad(21 + index)}`,
    endDate: `2026-12-${pad(24 + index)}`,
    type: "Practical",
    status: "Scheduled",
  },
]);

/* ------------------------------------------------------------------ */
/* Notices                                                             */
/* ------------------------------------------------------------------ */

export const NOTICES: Notice[] = [
  {
    id: "notice-01",
    title: "End Semester Examination Time Table Released",
    body: "The time table for the End Semester Examination (Odd Semester 2026–27) has been published. Students must download the examination form and clear all dues before 05 January 2027. Hall tickets will be issued only to students with attendance above 75%.",
    date: "2026-12-22",
    category: "Examination",
    audience: "Students",
    pinned: true,
  },
  {
    id: "notice-02",
    title: "Last Date for Fee Payment — 31 December 2026",
    body: "Students with outstanding fees are directed to deposit the balance through the online fee portal or at the accounts counter before 31 December 2026 to avoid a late fee of ₹500 per month.",
    date: "2026-12-18",
    category: "Fee",
    audience: "All",
    pinned: true,
  },
  {
    id: "notice-03",
    title: "Campus Placement Drive — TCS & Infosys",
    body: "Final and third year students of CSE, IT and ECE are eligible for the upcoming campus drive. Registration closes on 28 December 2026. Pre-placement talks will be held in the Seminar Hall at 11:00 AM.",
    date: "2026-12-16",
    category: "Placement",
    audience: "Students",
  },
  {
    id: "notice-04",
    title: "Winter Break from 26 December 2026",
    body: "The college will remain closed for winter break from 26 December 2026 to 01 January 2027. Hostels remain open for outstation students with prior warden approval.",
    date: "2026-12-14",
    category: "General",
    audience: "All",
  },
  {
    id: "notice-05",
    title: "Faculty Meeting — Result Preparation",
    body: "All Heads of Departments and class teachers are requested to attend the result preparation meeting in the Principal's office on 27 December 2026 at 3:00 PM with internal assessment records.",
    date: "2026-12-12",
    category: "General",
    audience: "Faculty",
  },
  {
    id: "notice-06",
    title: "Annual Sports Meet — Registrations Open",
    body: "Registrations for the Annual Sports Meet (10–12 January 2027) are open at the Sports Office. Events include athletics, cricket, volleyball, kabaddi and chess.",
    date: "2026-12-08",
    category: "Event",
    audience: "Students",
  },
  {
    id: "notice-07",
    title: "Scholarship Applications — Post Matric (MP State)",
    body: "Eligible SC/ST/OBC students must submit Post Matric Scholarship applications along with income and caste certificates to the scholarship section by 15 January 2027.",
    date: "2026-12-05",
    category: "Fee",
    audience: "Students",
  },
  {
    id: "notice-08",
    title: "Library — Extended Hours During Examinations",
    body: "The central library will remain open from 8:00 AM to 10:00 PM during the examination period. Reference books will not be issued for home reading.",
    date: "2026-12-02",
    category: "General",
    audience: "All",
  },
];

/* ------------------------------------------------------------------ */
/* Timetable                                                           */
/* ------------------------------------------------------------------ */

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface PeriodSlot {
  label: string;
  time: string;
  isBreak: boolean;
  period?: number;
}

export const PERIODS: PeriodSlot[] = [
  { label: "1st Period", time: "09:00 – 09:55", isBreak: false, period: 1 },
  { label: "2nd Period", time: "09:55 – 10:50", isBreak: false, period: 2 },
  { label: "Short Break", time: "10:50 – 11:00", isBreak: true },
  { label: "3rd Period", time: "11:00 – 11:55", isBreak: false, period: 3 },
  { label: "4th Period", time: "11:55 – 12:50", isBreak: false, period: 4 },
  { label: "Lunch", time: "12:50 – 13:30", isBreak: true },
  { label: "5th Period", time: "13:30 – 14:25", isBreak: false, period: 5 },
  { label: "6th Period", time: "14:25 – 15:20", isBreak: false, period: 6 },
];

const timetableCache = new Map<string, TimetableRow[]>();

export function getTimetable(classId: string): TimetableRow[] {
  const cached = timetableCache.get(classId);
  if (cached) return cached;

  const cls = getClass(classId);
  if (!cls) return [];

  const subjects = subjectsFor(cls.deptId, cls.year);
  const local = mulberry32(hash(`tt-${classId}`));
  const order = [...subjects];
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(local() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }

  // days 0..5, periods 1..6
  const grid: (TimetableCell | null)[][] = DAYS.map(() => new Array(6).fill(null));
  let cursor = 0;

  for (let day = 0; day < DAYS.length; day += 1) {
    const periodsToday = day === 5 ? 3 : 6;
    for (let periodIndex = 0; periodIndex < periodsToday; periodIndex += 1) {
      const subject = order[cursor % order.length];
      cursor += 1;
      grid[day][periodIndex] = {
        subject: subject.name,
        code: subject.code,
        faculty: subject.facultyName,
        room: `${cls.deptCode}-LH-${cls.year}0${cls.section === "A" ? "1" : "2"}`,
        kind: "Theory",
      };
    }
  }

  // One two-period laboratory session per class per week.
  const labDay = 1 + Math.floor(local() * 4);
  const labSubject = order[2 % order.length];
  grid[labDay][4] = {
    subject: `Lab: ${labSubject.name}`,
    code: labSubject.code,
    faculty: labSubject.facultyName,
    room: `Lab-${cls.deptCode}-1`,
    kind: "Lab",
  };
  grid[labDay][5] = {
    subject: `Lab: ${labSubject.name}`,
    code: labSubject.code,
    faculty: labSubject.facultyName,
    room: `Lab-${cls.deptCode}-1`,
    kind: "Lab",
  };

  const rows: TimetableRow[] = PERIODS.map((slot) => ({
    label: slot.label,
    time: slot.time,
    isBreak: slot.isBreak,
    cells: DAYS.map((_, dayIndex) =>
      slot.period ? grid[dayIndex][slot.period - 1] : null,
    ),
  }));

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
        if (!taught.some((s) => s.name === cell.subject || `Lab: ${s.name}` === cell.subject)) continue;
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
