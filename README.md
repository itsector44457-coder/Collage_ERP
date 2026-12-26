# ES Graphics Institute — College ERP

A working college ERP demo for a design institute, built with **Next.js 16** (App Router),
**TypeScript** and **Tailwind CSS v4**. Three logins (Principal, Faculty, Student) share one
data layer, and the Principal can **add, edit and delete** students, faculty and notices
right from the browser.

> **Demo only.** ES Graphics Institute is a fictional institute. All students, faculty, fees
> and notices are generated sample data.

## Run it

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. No database, `.env` or API key is needed.

## Demo accounts

| Role | Email | Password |
| ---- | ----- | -------- |
| Principal | `principal@esgraphics.in` | `demo123` |
| Faculty | `rhea.kapoor@esgraphics.in` | `demo123` |
| Student | `meera.mishra51@student.esgraphics.in` | `demo123` |

The login screen has one-click buttons for all three accounts. Demo emails are also listed on
the public website.

## What the demo covers

### Public website (`/`)

Hero illustration, four programme cards, why-us section, student work gallery (generated
artwork), campus/facilities, live notices and a demo-access panel.

### Principal portal (`/admin`)

| Page | What you can do |
| ---- | --------------- |
| Dashboard | Enrolment, faculty, fee collection, attendance KPIs, weekly trend, programme-wise table, low-attendance cases, notices |
| **Students** | Search/filter, **add**, **edit**, **delete** (384 sample records) |
| **Faculty & Staff** | Search/filter, **add**, **edit**, **delete** (16 sample records) |
| **Notices** | **Publish**, **edit**, **delete** and pin circulars |
| Programmes & Sections | 4 programmes × 4 years × 2 sections, class teacher, studio and attendance |
| Courses & Subjects | 80 subjects with credits and faculty allotment |
| Studios & Labs | Design studios, animation/VFX labs, sound studio, edit suite, gallery, auditorium |
| Time Table | Period-wise weekly grid for any programme + year + section, printable |
| Attendance | Section averages, weekly trend, shortage list with guardian contacts |
| Fees & Accounts | Demand vs collection, fee structure, student ledger, overdue accounts, receipts |
| Examinations | Mid/end semester + **portfolio jury** schedules, hall-ticket eligibility |

### Faculty portal (`/staff`)

Today's periods · allotted sections · **mark attendance** (present/absent, saved and shown to
the student) · weekly schedule · **marks entry** with automatic grades · student lists.

### Student portal (`/student`)

Attendance (subject-wise + periods submitted by faculty) · grade sheets with SGPA/CGPA ·
**simulated fee payment** with receipt · own time table · notices · profile.

## How add / edit works (on purpose, simple)

1. Open **Students**, **Faculty & Staff** or **Notices** from the sidebar.
2. Use **+ Add**, **Edit** or **Delete** — a small form opens in a dialog.
3. The change appears in the table immediately and is stored in this browser
   (`localStorage`, key `esg.records.v2`).
4. The seeded sample data is never modified. The dashboard banner has a
   **Reset local data** button before your next demo.

Newly added students and notices are marked with a **New** badge. Everything works offline and
per browser — handy for a principal demo, no server setup required.

## Project structure

```
src/
├── app/
│   ├── page.tsx                # public website (graphics-rich landing page)
│   ├── login/                  # login screen + server action
│   ├── logout/route.ts         # clears the session cookie
│   └── (portal)/
│       ├── layout.tsx          # authenticated shell (sidebar, top bar)
│       ├── admin/…             # 11 principal pages
│       ├── staff/…             # 6 faculty pages
│       └── student/…           # 7 student pages
├── components/
│   ├── records/                # add / edit / delete managers + form kit
│   ├── ui.tsx                  # cards, stat cards, badges, tables
│   ├── shell.tsx               # responsive portal navigation
│   ├── timetable-grid.tsx      # shared weekly timetable
│   ├── attendance-marker.tsx   # faculty attendance entry
│   ├── marks-entry.tsx         # faculty marks entry
│   └── fee-payment.tsx         # student payment simulation
└── lib/
    ├── data.ts                 # deterministic demo dataset + aggregates
    ├── records.ts              # localStorage overlay for added/edited/deleted records
    ├── auth.ts                 # demo accounts, session cookie, role guards
    ├── demo-store.ts           # attendance + marks persistence
    ├── format.ts               # INR, date and attendance helpers
    └── query.ts                # filtering and pagination helpers
```

## Design notes

- Palette: deep violet → fuchsia → amber brand gradient; the portal itself uses a calm
  violet-on-white institutional theme with clear tables.
- Responsive: sidebar collapses into a drawer under `lg`; every table scrolls horizontally on
  phones; forms are single-column on small screens.
- Printed time tables and grade sheets use a `print` stylesheet.

## Production path

The seed data lives in `src/lib/data.ts` and local edits in `src/lib/records.ts`. Swapping both
for PostgreSQL + Prisma, and the demo cookie for Auth.js, leaves the UI untouched.

## Scripts

```bash
npm run dev     # development server
npm run build   # production build
npm start       # serve the production build
npm run lint    # eslint
```
