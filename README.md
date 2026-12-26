# College ERP — Demo

A complete college management (ERP) demonstration built with **Next.js 16** (App Router),
**TypeScript** and **Tailwind CSS v4**. It covers the processes a college runs every day —
branches and sections, students, faculty, classrooms, time tables, attendance, fees,
examinations, results and notices — through three separate logins.

> **Demo data only.** The institute, staff, students and every record are generated sample
> data. Nothing here represents a real institution or government body.

## Running locally

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. The public landing page links to the portal login.

## Demo accounts

| Role | Email | Password |
| ---- | ----- | -------- |
| Principal / Administration | `principal@gcetbhopal.ac.in` | `demo123` |
| Faculty | `amit.khare@gcetbhopal.ac.in` | `demo123` |
| Student | `shreya.patel50@student.gcetbhopal.ac.in` | `demo123` |

The login screen also has one-click buttons for each role, and the landing page carries a
suggested 3-minute walkthrough for presenting the demo.

## What is included

### Principal / Administration (`/admin`)

| Page | Highlights |
| ---- | ---------- |
| Dashboard | Enrolment, faculty, fee collection and attendance KPIs; weekly attendance bars; department-wise fee and attendance table; low-attendance cases; notices |
| Departments & Sections | Six branches, sanctioned intake, HOD, 48 sections with class teacher, room and live attendance |
| Students | 576 student records, searchable by name/roll/email, filtered by branch, year, section and status, paginated |
| Faculty & Staff | 30 faculty members with designation, qualification, allotted subjects, experience and duty status |
| Courses & Subjects | 120 subjects across branches and years with credits and faculty allotment |
| Classrooms | Lecture halls, laboratories, seminar/library/examination halls with capacity and allotment |
| Time Table | Period-wise weekly grid for any branch + year + section, printable |
| Attendance | Section-wise averages, weekly trend, shortage list with guardian contacts, ordinance notes |
| Fees & Accounts | Demand vs collection, fee structure, per-student ledger, overdue accounts, recent receipts |
| Examinations | Mid-semester / end-semester / practical schedules, hall-ticket eligibility, result processing checklist |
| Notices | Circuited notices filtered by category and audience |

### Faculty (`/staff`)

- Dashboard with today's periods, allotted subjects and section attendance
- My Classes — sections with subject list, room, strength and attendance
- **Mark Attendance** — pick a section and date, toggle present/absent, submit (saved in the browser so the student portal reflects it)
- My Time Table — weekly schedule across all allotted sections
- **Marks Entry** — subject-wise marks with automatic grades and pass/fail
- My Students — attendance and fee status of allotted sections

### Student (`/student`)

- Dashboard with attendance, fee status, CGPA, next examination and today's classes
- Time table for the student's own section
- Attendance — subject-wise percentages, eligibility, and period attendance submitted by faculty
- Results — semester grade sheets with SGPA/CGPA and the grading scheme
- Fees — fee structure, receipts and a simulated online payment flow
- Notices and a full personal/academic profile with verified documents

## Project structure

```
src/
├── app/
│   ├── page.tsx              # public landing page + demo walkthrough
│   ├── login/                # login screen and server action
│   ├── logout/route.ts       # clears the session cookie
│   └── (portal)/
│       ├── layout.tsx        # authenticated shell (sidebar, top bar, footer)
│       ├── admin/…           # 11 principal pages
│       ├── staff/…           # 6 faculty pages
│       └── student/…         # 7 student pages
├── components/
│   ├── ui.tsx                # cards, stat cards, badges, tables, pagination
│   ├── shell.tsx             # responsive portal navigation (mobile drawer)
│   ├── filter-bar.tsx        # query-parameter filters for list pages
│   ├── timetable-grid.tsx    # shared weekly timetable
│   ├── attendance-marker.tsx # faculty attendance entry
│   ├── marks-entry.tsx       # faculty marks entry
│   ├── fee-payment.tsx       # student payment simulation
│   └── …
└── lib/
    ├── data.ts               # deterministic demo dataset + aggregates
    ├── auth.ts               # demo accounts, session cookie helpers, role guards
    ├── demo-store.ts         # localStorage persistence for attendance and marks
    ├── format.ts             # INR, date and attendance helpers
    └── query.ts              # filtering, pagination helpers
```

## How the demo behaves

- **Authentication** is a demo-only session cookie (HTTP-only, 8 hours) with three seeded
  accounts. Role guards live in the route-group layouts, so a student cannot open admin pages.
- **Filtering** on list pages is driven by URL query parameters, so every view is shareable and
  works without JavaScript.
- **Attendance and marks** submitted by faculty are stored in `localStorage` (`gcet.attendance.v1`,
  `gcet.marks.v1`) so the workflow can be demonstrated end to end without a database.
- **Sample data** is generated deterministically (seeded PRNG) at module load, so numbers are
  stable across reloads and builds.

## Production path

The data layer is isolated in `src/lib/data.ts`, so replacing the in-memory dataset with a
database (PostgreSQL + Prisma) and swapping the demo cookie for real authentication
(NextAuth/Auth.js with hashed credentials, or institute SSO) does not require touching the UI.

## Scripts

```bash
npm run dev     # development server
npm run build   # production build
npm start       # serve the production build
npm run lint    # eslint
```

## Notes

- Google Fonts is not used because the build environment has no network access to it; the portal
  uses a system font stack. A self-hosted font can be added later via `next/font/local`.
- Cache Components is disabled in `next.config.ts` because the portal is fully dynamic (per-request
  role sessions).
