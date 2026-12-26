import type { Role } from "./types";

export interface NavItem {
  label: string;
  href: string;
}

export interface NavGroup {
  heading: string;
  items: NavItem[];
}

export const NAV: Record<Role, NavGroup[]> = {
  admin: [
    {
      heading: "Overview",
      items: [{ label: "Director's Dashboard", href: "/admin" }],
    },
    {
      heading: "Academic Setup",
      items: [
        { label: "Programmes & Sections", href: "/admin/departments" },
        { label: "Students", href: "/admin/students" },
        { label: "Alumni & Certificates", href: "/admin/alumni" },
        { label: "Faculty & Staff", href: "/admin/staff" },
        { label: "Courses & Subjects", href: "/admin/courses" },
        { label: "Labs & Classrooms", href: "/admin/classrooms" },
        { label: "Time Table", href: "/admin/timetable" },
        { label: "Session & Promotion", href: "/admin/session" },
      ],
    },
    {
      heading: "Operations",
      items: [
        { label: "Attendance", href: "/admin/attendance" },
        { label: "Faculty Leave", href: "/admin/leave" },
        { label: "Fees & Accounts", href: "/admin/fees" },
        { label: "Fee Collection", href: "/admin/collection" },
        { label: "Examinations", href: "/admin/exams" },
        { label: "Library", href: "/admin/library" },
        { label: "Notices", href: "/admin/notices" },
        { label: "Admission Enquiries", href: "/admin/enquiries" },
      ],
    },
  ],
  staff: [
    {
      heading: "Overview",
      items: [{ label: "Faculty Dashboard", href: "/staff" }],
    },
    {
      heading: "Teaching",
      items: [
        { label: "My Classes", href: "/staff/classes" },
        { label: "Mark Attendance", href: "/staff/attendance" },
        { label: "My Time Table", href: "/staff/timetable" },
        { label: "Marks Entry", href: "/staff/results" },
        { label: "My Students", href: "/staff/students" },
      ],
    },
  ],
  student: [
    {
      heading: "Overview",
      items: [{ label: "Student Dashboard", href: "/student" }],
    },
    {
      heading: "My Academics",
      items: [
        { label: "Time Table", href: "/student/timetable" },
        { label: "Attendance", href: "/student/attendance" },
        { label: "Results", href: "/student/results" },
      ],
    },
    {
      heading: "Accounts & Records",
      items: [
        { label: "Fees", href: "/student/fees" },
        { label: "Notices", href: "/student/notices" },
        { label: "My Profile", href: "/student/profile" },
      ],
    },
  ],
};

export function pageTitleFor(pathname: string): string {
  const all = Object.values(NAV).flatMap((groups) => groups.flatMap((g) => g.items));
  const exact = all.find((item) => item.href === pathname);
  return exact?.label ?? "Portal";
}
