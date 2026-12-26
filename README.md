# Grafix Institute, Guna — College ERP

A working college ERP for **Grafix Institute, Guna (MP)** — a computer education institute
affiliated to Makhanlal Chaturvedi National University (MCU), Bhopal (AISHE code `C-31304`) —
built with **Next.js 16** (App Router), **TypeScript** and **Tailwind CSS v4**. Three logins
(Director, Faculty, Student) share one data layer, and the director can **add, edit and delete**
students, faculty and notices right from the browser.

**Programmes:** BCA (3 years, 6 semesters) · PGDCA (1 year) · DCA (6 months) — one
all-inclusive course fee of **₹15,000**. Office hours 9:00 AM – 5:00 PM (Mon–Sat), batches at
7:30 AM, 11:00 AM and 4:00 PM. Counselling: Kapil Jain (`98272 76543`) and Rohit Jain
(`98272 58203`).

> **Demo data.** The institute's public details are real; every student, faculty member, fee
> receipt and notice in the app is generated sample data.

## Run it

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. No database, `.env` or API key is needed.

## Demo accounts

| Role | Email | Password |
| ---- | ----- | -------- |
| Director | `principal@grafixguna.in` | `demo123` |
| Faculty | `amit.khare@grafixguna.in` | `demo123` |
| Student | `shruti.singh97@student.grafixguna.in` | `demo123` |

The login screen has one-click buttons for all three accounts (the emails are listed there).

## What the demo covers

### Public website (`/`)

A classic Indian institute website in maroon-and-gold — the layout used by university and
college portals: utility strip, identity block with seal, sticky maroon navigation, a scrolling
notice ticker, then a two-column body with the notice board and helpdesk in the sidebar.

| Section | Contents |
| ------- | -------- |
| Utility strip | AISHE code, affiliation, office hours, email, phone, **ERP Login** |
| Identity block | Round seal, institute name, tagline, "Admissions Open 2026–27" badge, Apply Now button |
| Navigation | Home · About Us · Courses · Admission · Faculty · Gallery · Contact + counsellor link (mobile drawer via `<details>`) |
| Notice ticker | Auto-scrolling latest circulars (pauses on hover, respects `prefers-reduced-motion`) |
| Hero | Headline, four admission points, Apply / Explore buttons, campus photograph with fee–programme–year badge, four quick-action tiles |
| About | Institute introduction, director's message, lab photograph and four stats |
| Programmes | BCA / PGDCA / DCA rows with duration, eligibility, top careers and fee |
| Facilities | Computer lab, smart classrooms, library and project lab photographs |
| News & events | Three cards (admissions, certificate ceremony, project demo) |
| Sidebar | Notice board, quick links, admission helpdesk (Kapil Jain / Rohit Jain, WhatsApp), subject count card |
| Stats band | Established, course fee, first batch and Google rating |
| Fee band | "One fee of ₹15,000 — nothing hidden" with links to the breakdown and application |
| Gallery strip | Four campus photographs linking to the gallery |
| Footer | Institute + AISHE, quick links, three courses, address and both counsellor numbers |

Public pages beyond the homepage:

| Route | Page |
| ----- | ---- |
| `/faculty` | Faculty directory — HOD cards, then every faculty member grouped by programme with qualification, experience, subjects, weekly load and contact |
| `/gallery` | Student work gallery — nine pieces with a medium filter (poster, packaging, editorial, 3D, motion, UI/UX, film) and a click-to-enlarge view |
| `/courses` | Full course details for BCA, PGDCA and DCA — duration, eligibility, highlights, key subjects, careers, the ₹15,000 fee breakdown and the five-step admission process |
| `/admissions` | Eligibility by course, documents checklist, dates, admission-office card and the **online enquiry form** with document upload |
| `/contact` | Both counsellors with call/WhatsApp buttons, address and Google Maps link, batch timings, how to reach and a counselling CTA |
| `/login` | Role-based login for the principal, faculty and students |

### Director portal (`/admin`)

| Page | What you can do |
| ---- | --------------- |
| Dashboard | Enrolment, faculty, fee collection and attendance KPIs, an SVG attendance trend, a fee-status donut, programme attendance bars, department table, low-attendance cases and notices |
| **Students** | Search/filter, **add**, **edit**, **delete**, **view** (240 sample records) — the form covers programme, year, section, roll number (auto-generated), guardian, gender, category, DOB, blood group, address, admission year and status. **View** opens the student’s full report: initials avatar, profile, guardian, attendance with subject-wise register, semester grade sheets, fee account with receipts, class time table and student circulars — printable, and with **Download full report (PDF)** plus the ID card, bonafide, marksheet, fee statement and hall ticket buttons in one place |
| **Faculty & Staff** | Search/filter, **add**, **edit**, **delete** (16 sample records) |
| **Notices** | **Publish**, **edit**, **delete** and pin circulars |
| **Programmes & Sections** | **Add / edit / delete programmes** (code, full name, short name, years, semesters, sanctioned intake, established, head of programme) on top of the three seeded ones. Every saved programme gets Year 1–N × Section A/B classes, appears in the subject basket, students form, fee desk and time-table picker, and can carry its own **subjects added straight from the programme card**. Cards show live subjects / sections / students, plus the full section table and the subject basket with per-subject delete |
| Courses & Subjects | 26 subjects with credits and faculty allotment — **add**, **edit**, **delete** subjects with an auto-suggested code and faculty allotment |
| **Labs & Classrooms** | Room register seeded with 25 rooms (classrooms, computer labs, Tally lab, project lab, library, seminar hall, server room). **Add / edit / delete** rooms, **allot or release** a lab or classroom to any section, put a room under **maintenance**, and filter by type, programme or status. Allotment is persisted (`esg.rooms.v1`) and the class **time table + its PDF follow the allotted room**; the student report shows the same lab. Capacity, machine count and section-wise allotment status are summarised as stat cards |
| **Alumni & Certificates** | Pass-out register: every passed-out student keeps their roll number, programme, admission year, the **session they left in**, contact and fee position — nothing is deleted when a session closes. Search / programme / pass-out-session filters, four counters (alumni, certificates issued, programmes, dues left at leaving) and a **certificate register**. Issue printable **Transfer, Character, Migration and Bonafide** certificates with an automatic serial (`GIG/TC/2026-27/001`), purpose line and director signature; any certificate can be reprinted or removed from the register |
| **Session & Promotion** | One-click promotion. Every student on roll is pre-selected; untick anyone who should stay, narrow by programme or semester, then press **Promote N students**. Two clear modes — **Semester-wise** (Sem 1 → 2, Sem 2 → 3, BCA stops after Sem 6) and **Year-wise** (Sem 1 → 3, Sem 3 → 5, final year passes out). Promotion only moves students: the **academic session changes in one place only** — the session card's *Close 2026–27 → open 2027–28* button, which is allowed once per year (a second click is refused until a promotion has run in the newly opened session, or the office uses *Close anyway*). The card also keeps a session log, a manual label correction and **Undo last promotion** so a wrong run can be rolled back student by student. Optional attendance / fee-due checks sit in a collapsed panel and are off by default. A confirmation dialog shows exactly what will happen, and the history keeps the last 25 runs with promoted / passed-out counts. Roll numbers, attendance, marks and receipts stay on the same student record |
| Time Table | Period-wise weekly grid for any programme + year + section, generated in the browser from the live subject list. **Editable**: click any period to change subject, faculty, room or type, keep the period free, or undo the edit — saved in this browser (`esg.timetable.v1`) and shown on the student and faculty views too. The PDF and print use the same edited rows |
| Attendance | Section averages, weekly trend, shortage list with guardian contacts |
| **Faculty Leave** | Leave register: pending / approved counted as stat cards, who is away today, new application (type, dates with auto day count, reason), approve / reject / delete, and per-row decision record |
| **Library** | Book catalogue (14 seeded titles, programme-wise, copies, shelf, ISBN) with add / edit / delete, **issue a copy to a student** with a 7/14/21/30-day loan, an issued register with **₹2 per late day fine**, one-click return and last-25 return history |
| Fees & Accounts | Demand vs collection, fee structure, student ledger, overdue accounts, receipts, per-student fee statement PDF, plus a printable **Fee defaulters & reminder list** (highest dues first, with guardian contacts) |
| **Fee Collection** | Live collection desk: session-wise demand for every student (₹15,000 all-inclusive per session), search by name/roll/programme, status filter, four counters (demand, collected, outstanding, receipts this session), part or full payment with mode and note, printable receipt after every collection, and a list of this session's collections with delete. Seeded receipts count only for the seeded session, so a new session after promotion starts with a fresh demand |
| Examinations | Mid/end semester + **practical/viva** schedules, hall-ticket eligibility, and paper-wise dates generated from the live subject list (new subjects appear with a **New** badge) |

### Faculty portal (`/staff`)

Today's periods · allotted sections · **mark attendance** (present/absent, saved and shown to
the student) · weekly schedule · **marks entry** with automatic grades · student lists.

### Student portal (`/student`)

Attendance (subject-wise + periods submitted by faculty) · grade sheets with SGPA/CGPA ·
**simulated fee payment** with receipt · own time table · notices · profile.

## Downloadable PDFs

Every document is generated in the browser with jsPDF (no server round trip) and carries the
institute letterhead, academic year, page numbers and signature blocks.

| Where | Document | Button |
| ----- | -------- | ------ |
| Student → Results | Consolidated grade sheet (subject-wise marks, SGPA/CGPA, result) | *Download marksheet PDF* |
| Student → Fees | Fee statement (7 fee heads, paid, balance) | *Download fee statement* |
| Student → Fees | Receipt for a single transaction, with amount in words | *Receipt* (per transaction row) |
| Director → Fees | Fee statement for any student in the ledger | *Download fee statement* (per row) |
| Time Table (admin + student) | Class time table in landscape, breaks shaded, Saturday shown as a short day — rendered from the same rows as the on-screen grid | *Download time table PDF* |
| Faculty → Time Table | Personal schedule grouped by working day | *Download schedule PDF* |
| Student report | Consolidated progress report: profile, attendance register, every published grade sheet, fee account | *Download full report (PDF)* |
| Student → Profile | Bonafide certificate — A4, framed, watermark, round seal, Director signature, purpose line | *Bonafide certificate* |
| Student → Profile | Identity card — front (photo box, roll number, blood group) and back (address, contacts, signatures) with cut guides | *Download ID card* |
| Student → Results | Examination hall ticket — seat number, paper-wise date/time/room schedule, eligibility line, instructions, invigilator signatures | *Hall ticket* |

The print buttons (`Print`, browser print-to-PDF) are kept alongside the PDF buttons. Every portal
page also has a **Print** button in the top bar, and printing uses the page itself — see
[Printing](#printing) below.

The hall ticket is built from the student's own programme/year subjects, skips Sundays, alternates
morning (09:30–12:30) and afternoon (14:00–17:00) slots and derives a seat number from the roll
number. The identity card is laid out at 92 × 58 mm with a dashed cut border so it can be printed
on card stock and trimmed.

> PDFs use the built-in Helvetica font, which has no ₹ glyph, so amounts inside the documents
> read `Rs. 55,000`. The portal screens still show ₹.

## Master data export (Excel)

Director dashboard → **Export master data (Excel)** downloads a single workbook,
`grafix-master-data-YYYY-MM-DD.xlsx`, containing every record in the demo — including the
students, faculty and notices added or edited in the browser.

| Sheet | Rows | Contents |
| ----- | ---- | -------- |
| Overview | 30 | Institute details, academic year, export timestamp, record counts, sheet index |
| Programmes | 4 | Code, HOD, intake, students, faculty, sections, attendance %, fee demand/collected/due |
| Students | 240 | Roll, name, programme, class, email, phone, guardian, gender, category, DOB, blood group, address, status, attendance %, fee status and dues |
| Faculty | 16 | Designation, programme, qualification, contact, experience, subjects taught, weekly periods |
| Subjects | 26 | Code, subject, programme, year, credits, allotted faculty |
| Sections | 10 | Lab, class teacher, strength, attendance %, fee demand and collection |
| Time Table | 360 | Long format: programme · year · section · day · period · subject · faculty · lab · type |
| Attendance | 240 | Periods held/attended, percentage and standing (regular / shortage) |
| Fees | 240 | Total, paid, due, status and due date per student |
| Fee Receipts | 197 | Every transaction: receipt number, date, student, amount, mode |
| Fee Structure | 8 | Six fee heads plus the all-inclusive total (₹15,000) |
| Exams | 9 | Mid semester, end semester and practical/viva schedules |
| Notices | 8 | Title, category, audience, date, pinned flag and full text |

Every sheet has a frozen header row, filter arrows, sized columns and Indian rupee /
percentage number formats. Sheet counts above are for the untouched demo dataset — the
numbers follow your local edits automatically.

The workbook is generated in the browser by `src/lib/xlsx.ts` (a small OOXML writer using
`fflate` for zipping, so no heavyweight spreadsheet dependency) from `src/lib/excel.ts`.

## Printing

Printing uses the web page itself — no separate document layout, no export step.

- **Where:** a `Print` button sits in the portal top bar on every page, plus in the time table,
  attendance and marks toolbars. Public pages print with `Ctrl/Cmd + P`.
- **What is printed:** a letterhead with the institute name, address, affiliation, contact details
  and academic year; the page title; then the content. Navigation, the sidebar, top bar, filter
  bars, download/print buttons and the demo disclaimer are hidden.
- **How it looks:** `@media print` rules in `src/app/globals.css` switch to A4 with 12 × 10 mm
  margins, force white backgrounds and black text, drop shadows and rounded corners, print tables
  at full width with light borders, repeat table headers on every sheet and never split a row
  across pages. Wide tables that scroll on screen print completely (overflow is released).
- **PDFs remain available** for official documents (marksheet, fee receipt, time table, certificate,
  ID card) and are generated by `src/lib/pdf.ts`.

## How add / edit works (on purpose, simple)

1. Open **Students**, **Faculty & Staff**, **Notices** or **Courses & Subjects** from the sidebar.
2. Use **+ Add**, **Edit** or **Delete** — a small form opens in a dialog.
3. The change appears in the table immediately and is stored in this browser
   (`localStorage`, key `esg.records.v2`; rooms use `esg.rooms.v1`, sessions and
   promotion history use `esg.academic.v1`, fee collections use `esg.fees.v1`, time-table
   edits use `esg.timetable.v1`, issued certificates use `esg.certificates.v1`, programmes
   use `esg.programmes.v1`, library issue/return uses `esg.library.v1` and faculty leave uses
   `esg.leave.v1`). The live session
   label is also mirrored into the `esg_academic_session` cookie so server-rendered headers and
   print letterheads show the promoted session. **Reset local data** clears all of these stores in
   one click.
4. The seeded sample data is never modified. The dashboard banner has a
   **Reset local data** button before your next demo.

Fee collections are session-tagged: the sample receipts belong to the seeded session only, so after
a promotion run every student starts the new session with a fresh ₹15,000 demand and each new
payment lands in that session's ledger with its own receipt number.

Promotion writes the same records. Every programme is semester-based — BCA 6 semesters over 3 years,
PGDCA 2 semesters, DCA 1 semester — so a student's position is `Sem 3 · Year 2 · Sec A`. Semester-wise
promotion steps one semester at a time (Sem 1 → 2, Sem 2 → 3 …), year-wise promotion jumps a full
year (Sem 1 → 3), and the last semester becomes **Passed out**. The session label is never a
side-effect of a promotion: it moves once, when the office closes the year, so running the same
promotion again and again cannot push 2026–27 to 2028–29. Students held by the optional attendance / fee checks are marked **Detained**. Every pass-out is
stamped with the session they left in (`passOutSession`) and moves to **Alumni & Certificates**, so
no record is lost when a session closes — and alumni are dropped from the live attendance sheets and
the fee demand, keeping their old receipts and marks on file. Roll numbers, attendance, marks and receipts stay on the same student id, and every
run is listed in the promotion history with its counts, and the newest five runs keep a per-student
snapshot so **Undo last promotion** puts every student back a semester and **Reset session** restores
the whole sheet to the seeded year.

Every student field is editable: programme (branch), year, section, roll number — with an **Auto**
button that suggests the next free roll for that programme and admission year — plus email, phone,
guardian details, gender, category, date of birth, blood group, address, admission year and status.
Changing programme/year/section re-allots the class (`GD · Year 2 · Section B`), which drives
attendance, time table and fee rows in the exports.

Subjects follow the same pattern: **+ Add subject** opens a dialog with code (auto-suggested, e.g.
`GD-105` for the next free slot of that programme/year), name, programme, year, credits and
faculty allotment; duplicate codes are rejected and any subject can be edited or deleted. New
subjects carry a **New** badge and are listed in the subject register with the live
listed/credits/programme counters.

The same overlay feeds the faculty screens through the `useSubjects()` hook: a subject allotted to
a faculty member instantly appears in **My Classes** (the section unlocks), **Mark Attendance**
(section selector) and **Marks Entry** (subject selector). The weekly **Time Table** is generated in the browser too
(`src/lib/timetable.ts`), so a new subject reflows the grid, the faculty schedule and the PDF
download together.

Admission enquiries from the public form are saved under `esg.enquiries.v1` and show up in
**Administration → Admission enquiries**. Each enquiry moves through **New → Contacted → Admitted /
Closed**, and **Admit** turns it into a real student record (programme, section, auto roll number,
Semester 1) — the student then appears on Students, Fees, Attendance and Time Table immediately. Applicants can attach up to two files (portfolio PDF or
JPG/PNG marksheet, 1.5 MB each); the files are stored as data URLs with the enquiry, listed in the
admin inbox and downloadable with one click. Older enquiries without attachments still load.

Newly added students and notices are marked with a **New** badge. Everything works offline and
per browser — handy for a principal demo, no server setup required.

## Project structure

```
src/
├── app/
│   ├── page.tsx                # public website (graphics-rich landing page)
│   ├── login/                  # login screen + server action
│   ├── logout/route.ts         # clears the session cookie
│   ├── faculty/                # public faculty directory
│   ├── gallery/                # public student gallery
│   ├── admissions/             # public admissions page + enquiry form
│   └── (portal)/
│       ├── layout.tsx          # authenticated shell (sidebar, top bar)
│       ├── admin/…             # 12 principal pages
│       ├── admin/students/[id] # full student report (profile → attendance, results, fees, time table)
│       ├── staff/…             # 6 faculty pages
│       └── student/…           # 7 student pages
├── components/
│   ├── records/                # add / edit / delete managers + form kit
│   ├── ui.tsx                  # cards, stat cards, badges, tables
│   ├── shell.tsx               # responsive portal navigation
│   ├── charts.tsx              # dependency-free SVG trend / donut / bar charts
│   ├── exam-papers-board.tsx   # paper-wise exam dates from the live subject list
│   ├── timetable-grid.tsx      # shared weekly timetable grid
│   ├── timetable-board.tsx     # browser-generated time table, period editor, print/PDF toolbar
│   ├── faculty-schedule-board.tsx # faculty weekly schedule from the live subject list
│   ├── alumni-register.tsx     # pass-out register + printable certificates
│   ├── programmes-manager.tsx  # programme CRUD + subject creation
│   ├── library-board.tsx       # catalogue, issue/return desk with fines
│   ├── leave-board.tsx         # faculty leave register with approvals
│   ├── attendance-marker.tsx   # faculty attendance entry
│   ├── marks-entry.tsx         # faculty marks entry
│   ├── fee-payment.tsx         # student portal payment (writes a real receipt)
│   ├── download-buttons.tsx    # PDF buttons (marksheet, receipt, time table)
│   ├── master-export.tsx       # "Export master data (Excel)" button
│   ├── site-chrome.tsx         # public header, seal, footer, page hero
│   ├── gallery-grid.tsx        # gallery filter + lightbox
│   └── admission-form.tsx      # public enquiry form
└── lib/
    ├── data.ts                 # deterministic demo dataset + aggregates
    ├── records.ts              # localStorage overlay for added/edited/deleted students, faculty, notices, subjects
    ├── rooms.ts                # labs & classrooms register + allotment store (esg.rooms.v1)
    ├── academic.ts             # academic session + year-end promotion engine (esg.academic.v1)
    ├── fees.ts                 # session-wise fee ledger + live collections (esg.fees.v1)
    ├── auth.ts                 # demo accounts, session cookie, role guards
    ├── pdf.ts                  # jsPDF letterhead, tables, receipts, time tables, certificate, ID card
    ├── gallery.ts              # student-work gallery catalogue
    ├── enquiries.ts            # public admission enquiries + admission stages (localStorage)
    ├── certificates.ts         # alumni certificate register + serial numbers (esg.certificates.v1)
    ├── session-server.ts       # live academic session for server components (cookie-backed)
    ├── excel.ts                # master workbook: one sheet per data set
    ├── xlsx.ts                 # tiny OOXML writer (styled headers, filters, formats)
    ├── demo-store.ts           # attendance + marks persistence
    ├── timetable.ts            # pure deterministic time-table / faculty-schedule builder + edit overlays
    ├── timetable-store.ts      # saved period edits per class (esg.timetable.v1)
    ├── semester.ts             # semester ↔ year helpers (BCA 6, PGDCA 2, DCA 1)
    ├── programmes.ts           # add/edit programmes + generated classes (esg.programmes.v1)
    ├── library.ts              # book catalogue, issues, returns and fines (esg.library.v1)
    ├── leave.ts                # faculty leave applications + approvals (esg.leave.v1)
    ├── format.ts               # INR, date and attendance helpers
    └── query.ts                # filtering and pagination helpers
```

## Design notes

- Portal palette: calm violet-on-white institutional theme with clear tables.
- The **public website** uses the classic Indian institute palette — deep maroon (`brand`),
  gold accents, cream bands — with a utility strip, seal block, sticky maroon navigation, a
  scrolling notice ticker and a two-column body (notice board, quick links and helpdesk in the
  sidebar). The **portal** keeps the calm violet-on-white admin theme so tables stay readable.
  Serif display type (Georgia) keeps both academic.
- Photography lives in `public/images/`: `campus-front.jpg` (hero, contact), `lab-computers.jpg`
  (about, facilities), `classroom.jpg`, `library.jpg`, `project-work.jpg`, `admission-office.jpg`
  and `certificate-day.jpg` (gallery, news). The photographs are illustrative — they show the
  kind of campus, labs and classrooms the institute runs, not surveyed pictures of the building.
- Responsive: sidebar collapses into a drawer under `lg`; every table scrolls horizontally on
  phones; forms are single-column on small screens.
- Printed time tables and grade sheets use a `print` stylesheet; the PDF versions are built by
  `src/lib/pdf.ts` (letterhead, meta block, auto-sized tables, totals box, signatures, footers).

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
