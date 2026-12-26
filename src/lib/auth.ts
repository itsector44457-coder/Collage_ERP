import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { FACULTY, getDepartment, STUDENTS } from "./data";
import type { Role, Session } from "./types";

const COOKIE_NAME = "esg_session";

const staffUser = FACULTY.find((f) => f.name === "Mr. Amit Khare") ?? FACULTY[2];
const studentUser =
  STUDENTS.find((s) => s.classId === "bca-3-A" && s.gender === "Female") ??
  STUDENTS.find((s) => s.classId === "bca-3-A") ??
  STUDENTS[0];

export const DEMO_ACCOUNTS: {
  role: Role;
  id: string;
  email: string;
  password: string;
  name: string;
  designation: string;
  summary: string;
}[] = [
  {
    role: "admin",
    id: "principal",
    email: "principal@grafixguna.in",
    password: "demo123",
    name: "Director, Grafix Institute",
    designation: "Director",
    summary: "Full institute control — students, staff, fees, exams and reports.",
  },
  {
    role: "staff",
    id: staffUser.id,
    email: staffUser.email,
    password: "demo123",
    name: staffUser.name,
    designation: `${staffUser.designation}, ${getDepartment(staffUser.deptId)?.code ?? ""}`,
    summary: "Class attendance, timetable, marks entry and student lists.",
  },
  {
    role: "student",
    id: studentUser.id,
    email: studentUser.email,
    password: "demo123",
    name: studentUser.name,
    designation: `${studentUser.deptCode} · Year ${studentUser.year} · Sec ${studentUser.section}`,
    summary: "Attendance, results, fee payment, timetable and notices.",
  },
];

export const ROLE_HOME: Record<Role, string> = {
  admin: "/admin",
  staff: "/staff",
  student: "/student",
};

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Director / Administration",
  staff: "Faculty",
  student: "Student",
};

function encode(session: Session): string {
  return Buffer.from(JSON.stringify(session), "utf8").toString("base64url");
}

function decode(value: string): Session | null {
  try {
    const parsed = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    if (parsed && typeof parsed.role === "string" && typeof parsed.id === "string") {
      return parsed as Session;
    }
    return null;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value;
  if (!raw) return null;
  return decode(raw);
}

export async function createSession(session: Session): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, encode(session), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

export async function requireRole(role: Role): Promise<Session> {
  const session = await requireSession();
  if (session.role !== role) redirect(ROLE_HOME[session.role]);
  return session;
}

export function findDemoAccount(email: string, password: string) {
  const normalised = email.trim().toLowerCase();
  const account = DEMO_ACCOUNTS.find(
    (candidate) => candidate.email.toLowerCase() === normalised,
  );
  if (!account || account.password !== password) return null;
  return account;
}
