"use client";

import type jsPDFType from "jspdf";

/**
 * PDF documents for the ERP.
 *
 * The standard PDF fonts (Helvetica) do not carry the ₹ glyph, so amounts are
 * written as "Rs." inside the documents — the on-screen portal still shows ₹.
 */

const INSTITUTE = {
  name: "Grafix Institute, Guna",
  tagline: "Computer Education · BCA · PGDCA · DCA",
  address: "Plot No. 350, Ward 21, Patrakar Colony, AB Road, Khejra, Guna, MP 473001",
  contact: "info@grafixguna.in · +91 98272 58203",
  affiliation: "Affiliated to Makhanlal Chaturvedi National University, Bhopal (AISHE C-31304)",
  academicYear: "2026–27",
};

const ACCENT: [number, number, number] = [76, 29, 149];
const ACCENT_SOFT: [number, number, number] = [243, 240, 251];
const INK: [number, number, number] = [28, 25, 23];
const MUTED: [number, number, number] = [107, 100, 128];
const LINE: [number, number, number] = [228, 224, 239];

const MARGIN = 14;

export interface DocMetaItem {
  label: string;
  value: string;
}

export type DocRow = (string | number)[] | { band: string };

export interface DocTable {
  columns: { header: string; align?: "left" | "right" | "center" }[];
  /** A plain array is a data row; `{ band }` renders a full-width section row. */
  rows: DocRow[];
  /** Rows whose index matches are rendered as section separators. */
  breakRows?: number[];
}

export interface DocSpec {
  filename: string;
  orientation?: "portrait" | "landscape";
  title: string;
  subtitle?: string;
  meta?: DocMetaItem[];
  tables?: DocTable[];
  totals?: DocMetaItem[];
  notes?: string[];
  signatures?: string[];
  showSignatures?: boolean;
}

type DocWithTable = jsPDFType & {
  lastAutoTable?: { finalY: number };
};

function rupees(amount: number): string {
  return `Rs. ${amount.toLocaleString("en-IN")}`;
}

const ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
  "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
  "Seventeen", "Eighteen", "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function twoDigits(value: number): string {
  if (value < 20) return ONES[value];
  const tens = TENS[Math.floor(value / 10)];
  const ones = ONES[value % 10];
  return ones ? `${tens} ${ones}` : tens;
}

function threeDigits(value: number): string {
  const hundreds = Math.floor(value / 100);
  const rest = value % 100;
  return [hundreds ? `${ONES[hundreds]} Hundred` : "", rest ? twoDigits(rest) : ""]
    .filter(Boolean)
    .join(" ");
}

/** Indian numbering system, used on receipts. */
export function amountInWords(amount: number): string {
  let value = Math.round(Math.abs(amount));
  if (value === 0) return "Zero";

  const parts: string[] = [];
  const crore = Math.floor(value / 10000000);
  value %= 10000000;
  const lakh = Math.floor(value / 100000);
  value %= 100000;
  const thousand = Math.floor(value / 1000);
  value %= 1000;

  if (crore) parts.push(`${threeDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (value) parts.push(threeDigits(value));

  return parts.join(" ").replace(/\s+/g, " ").trim();
}

export function formatRupees(amount: number): string {
  return rupees(amount);
}

function drawLetterhead(doc: jsPDFType) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const barHeight = 26;

  doc.setFillColor(...ACCENT);
  doc.rect(0, 0, pageWidth, barHeight, "F");

  doc.setFillColor(255, 255, 255);
  doc.roundedRect(MARGIN, 4, 18, 18, 3, 3, "F");
  doc.setTextColor(...ACCENT);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("ESG", MARGIN + 9, 14.6, { align: "center" });

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text(INSTITUTE.name, MARGIN + 23, 10.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.text(INSTITUTE.tagline, MARGIN + 23, 15);
  doc.text(INSTITUTE.address, MARGIN + 23, 18.7);
  doc.text(`${INSTITUTE.contact} · ${INSTITUTE.affiliation}`, MARGIN + 23, 22.2);

  doc.setFontSize(7.5);
  doc.text("Academic Year 2026–27", pageWidth - MARGIN, 10.5, { align: "right" });
  doc.text("Odd Semester", pageWidth - MARGIN, 14.2, { align: "right" });
  doc.text("Document generated from ERP", pageWidth - MARGIN, 17.9, { align: "right" });
}

function drawFooter(doc: jsPDFType) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const total = doc.getNumberOfPages();
  const generated = new Date().toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  for (let page = 1; page <= total; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.2);
    doc.line(MARGIN, pageHeight - 14, pageWidth - MARGIN, pageHeight - 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(...MUTED);
    doc.text(`${INSTITUTE.name} · ${INSTITUTE.contact}`, MARGIN, pageHeight - 10);
    doc.text(
      `Generated ${generated} · Page ${page} of ${total}`,
      pageWidth - MARGIN,
      pageHeight - 10,
      { align: "right" },
    );
  }
}

/** Slim running header for every page after the first. */
function drawContinuationHeaders(doc: jsPDFType, title: string) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const total = doc.getNumberOfPages();
  for (let page = 2; page <= total; page += 1) {
    doc.setPage(page);
    doc.setFillColor(...ACCENT);
    doc.rect(0, 0, pageWidth, 4.5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(INSTITUTE.name, MARGIN, 11);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.text(`${title} · continued`, pageWidth - MARGIN, 11, { align: "right" });
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.2);
    doc.line(MARGIN, 13.5, pageWidth - MARGIN, 13.5);
  }
  doc.setPage(total);
}

function drawMeta(
  doc: jsPDFType,
  items: DocMetaItem[],
  startY: number,
): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const columns = 2;
  const columnWidth = (pageWidth - MARGIN * 2) / columns;
  const rowHeight = 9;

  items.forEach((item, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const x = MARGIN + column * columnWidth;
    const y = startY + row * rowHeight;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.8);
    doc.setTextColor(...MUTED);
    doc.text(item.label.toUpperCase(), x, y);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...INK);
    doc.text(item.value, x, y + 4);
  });

  const rows = Math.ceil(items.length / columns);
  return startY + rows * rowHeight;
}

function drawSignatures(doc: jsPDFType, labels: string[]) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const usable = pageWidth - MARGIN * 2;
  const columnWidth = usable / labels.length;
  const lineY = pageHeight - 30;

  labels.forEach((label, index) => {
    const center = MARGIN + columnWidth * index + columnWidth / 2;
    doc.setDrawColor(...MUTED);
    doc.setLineWidth(0.2);
    doc.line(center - 22, lineY, center + 22, lineY);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...MUTED);
    doc.text(label, center, lineY + 4.5, { align: "center", maxWidth: columnWidth - 4 });
  });
}

export async function buildDocument(spec: DocSpec): Promise<jsPDFType> {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;

  const orientation = spec.orientation ?? "portrait";
  const doc = new jsPDF({ orientation, unit: "mm", format: "a4" }) as DocWithTable;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  drawLetterhead(doc);

  let y = 36;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(...INK);
  doc.text(spec.title, MARGIN, y);

  if (spec.subtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    doc.text(spec.subtitle, MARGIN, y + 5);
    y += 5;
  }

  y += 8;

  if (spec.meta && spec.meta.length > 0) {
    doc.setFillColor(...ACCENT_SOFT);
    const metaHeight = Math.ceil(spec.meta.length / 2) * 9 + 5;
    doc.roundedRect(MARGIN, y - 5, pageWidth - MARGIN * 2, metaHeight, 2, 2, "F");
    y = drawMeta(doc, spec.meta, y + 2) + 4;
  }

  for (const table of spec.tables ?? []) {
    autoTable(doc, {
      head: [table.columns.map((column) => column.header)],
      body: table.rows.map((row) =>
        Array.isArray(row)
          ? row
          : [
              {
                content: row.band,
                colSpan: table.columns.length,
                styles: {
                  fillColor: [240, 238, 247] as [number, number, number],
                  textColor: INK,
                  fontStyle: "bold" as const,
                  fontSize: 7.6,
                },
              },
            ],
      ),
      startY: y,
      margin: { left: MARGIN, right: MARGIN, top: 18, bottom: 24 },
      theme: "grid",
      styles: {
        font: "helvetica",
        fontSize: 8.2,
        cellPadding: 2,
        textColor: INK,
        lineColor: LINE,
        lineWidth: 0.15,
        overflow: "linebreak",
      },
      headStyles: {
        fillColor: ACCENT,
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 7.8,
        halign: "left",
      },
      alternateRowStyles: { fillColor: [250, 249, 253] },
      columnStyles: Object.fromEntries(
        table.columns.map((column, index) => [
          index,
          { halign: column.align ?? "left" },
        ]),
      ),
      didParseCell: (data) => {
        if (data.section === "body" && table.breakRows?.includes(data.row.index)) {
          data.cell.styles.fillColor = [240, 238, 247];
          data.cell.styles.fontStyle = "bold";
          data.cell.styles.fontSize = 7.5;
        }
      },
    });

    y = (doc.lastAutoTable?.finalY ?? y) + 8;
  }

  if (spec.totals && spec.totals.length > 0) {
    if (y > pageHeight - 60) {
      doc.addPage();
      y = 24;
    }
    const boxWidth = 80;
    const boxX = pageWidth - MARGIN - boxWidth;
    const boxHeight = spec.totals.length * 6 + 4;
    doc.setFillColor(...ACCENT_SOFT);
    doc.roundedRect(boxX, y - 3, boxWidth, boxHeight, 2, 2, "F");

    spec.totals.forEach((item, index) => {
      const rowY = y + 4 + index * 6;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      doc.text(item.label, boxX + 4, rowY);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(...INK);
      doc.text(item.value, boxX + boxWidth - 4, rowY, { align: "right" });
    });

    y += boxHeight + 6;
  }

  if (spec.notes && spec.notes.length > 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    const noteLines = spec.notes.map((note) =>
      doc.splitTextToSize(note, pageWidth - MARGIN * 2) as string[],
    );
    const notesHeight = noteLines.reduce((sum, lines) => sum + lines.length * 3.8 + 2, 0);
    if (y + notesHeight > pageHeight - 22) {
      doc.addPage();
      y = 24;
    }
    doc.setTextColor(...MUTED);
    noteLines.forEach((lines) => {
      doc.text(lines, MARGIN, y);
      y += lines.length * 3.8 + 2;
    });
    y += 2;
  }

  if (
    spec.showSignatures !== false &&
    spec.signatures &&
    spec.signatures.length > 0 &&
    y < pageHeight - 44
  ) {
    drawSignatures(doc, spec.signatures);
  }

  drawContinuationHeaders(doc, spec.title);
  drawFooter(doc);
  return doc;
}

export async function downloadDocument(spec: DocSpec): Promise<void> {
  const doc = await buildDocument(spec);
  doc.save(spec.filename);
}

/* ------------------------------------------------------------------ */
/* Document builders                                                   */
/* ------------------------------------------------------------------ */

export interface PdfStudent {
  name: string;
  roll: string;
  programme: string;
  year: number;
  section: string;
  guardian?: string;
}

export interface PdfSemester {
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

export async function downloadMarksheet({
  student,
  semester,
  cgpa,
}: {
  student: PdfStudent;
  semester: PdfSemester;
  cgpa: number;
}): Promise<void> {
  const credits = semester.subjects.reduce((sum, subject) => sum + subject.credits, 0);
  const failed = semester.subjects.filter((subject) => subject.marks < 40).length;

  await downloadDocument({
    filename: `marksheet-${student.roll}-sem${semester.semester}.pdf`,
    title: "Consolidated Grade Sheet",
    subtitle: `Semester ${semester.semester} · End Semester Examination · Academic Year 2026–27`,
    meta: [
      { label: "Student name", value: student.name },
      { label: "Roll number", value: student.roll },
      { label: "Programme", value: student.programme },
      { label: "Year / Section", value: `Year ${student.year} · Section ${student.section}` },
      { label: "Semester", value: `Semester ${semester.semester}` },
      ...(student.guardian ? [{ label: "Guardian", value: student.guardian }] : []),
    ],
    tables: [
      {
        columns: [
          { header: "Code" },
          { header: "Subject" },
          { header: "Credits", align: "center" },
          { header: "Marks (100)", align: "right" },
          { header: "Grade", align: "center" },
          { header: "Result", align: "right" },
        ],
        rows: semester.subjects.map((subject) => [
          subject.code,
          subject.name,
          subject.credits,
          subject.marks,
          subject.grade,
          subject.marks >= 40 ? "Pass" : "Fail",
        ]),
      },
    ],
    totals: [
      { label: "SGPA", value: semester.sgpa.toFixed(2) },
      { label: "CGPA", value: cgpa.toFixed(2) },
      { label: "Credits", value: String(credits) },
      { label: "Backlogs", value: String(failed) },
      { label: "Result", value: failed === 0 ? "PASS" : "FAIL" },
    ],
    notes: [
      "Grades: O (90–100), A+ (80–89), A (70–79), B+ (60–69), B (50–59), C (40–49), F (below 40).",
      `Date of issue: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}.`,
      "This is a computer-generated grade sheet issued from the examination module of the Grafix Institute ERP.",
      "Report any discrepancy to the examination cell within 7 days of publication.",
    ],
    signatures: ["Class Teacher", "Head of Programme", "Controller of Examinations"],
  });
}

export interface PdfFeeTransaction {
  date: string;
  amount: number;
  mode: string;
  ref: string;
}

export interface PdfFeeRecord {
  total: number;
  paid: number;
  due: number;
  status: string;
  dueDate: string;
  structure: { head: string; amount: number }[];
}

export async function downloadFeeReceipt({
  student,
  fee,
  transaction,
}: {
  student: PdfStudent;
  fee: PdfFeeRecord;
  transaction: PdfFeeTransaction;
}): Promise<void> {
  await downloadDocument({
    filename: `receipt-${transaction.ref}-${student.roll}.pdf`,
    title: "Fee Receipt",
    subtitle: `Receipt ${transaction.ref} · ${transaction.date} · ${transaction.mode}`,
    meta: [
      { label: "Student name", value: student.name },
      { label: "Roll number", value: student.roll },
      { label: "Programme", value: student.programme },
      { label: "Class", value: `Year ${student.year} · Section ${student.section}` },
      { label: "Amount received", value: rupees(transaction.amount) },
      { label: "Payment mode", value: transaction.mode },
    ],
    tables: [
      {
        columns: [
          { header: "Fee head" },
          { header: "Amount", align: "right" },
        ],
        rows: fee.structure.map((item) => [item.head, rupees(item.amount)]),
      },
    ],
    totals: [
      { label: "Semester demand", value: rupees(fee.total) },
      { label: "Total paid", value: rupees(fee.paid) },
      { label: "Balance due", value: rupees(fee.due) },
    ],
    notes: [
      `Received with thanks from ${student.name} (${student.roll}) the sum of ${rupees(transaction.amount)} towards semester fees.`,
      `Amount in words: Rupees ${amountInWords(transaction.amount)} only.`,
      `Payment status: ${fee.status}. Balance, if any, must be cleared before ${fee.dueDate}.`,
      "This receipt is computer generated and valid without a physical signature.",
    ],
    signatures: ["Accounts Officer", "Director"],
  });
}

export async function downloadFeeStatement({
  student,
  fee,
}: {
  student: PdfStudent;
  fee: PdfFeeRecord;
}): Promise<void> {
  await downloadDocument({
    filename: `fee-statement-${student.roll}.pdf`,
    title: "Fee Statement",
    subtitle: "Semester fee demand, payments and outstanding balance",
    meta: [
      { label: "Student name", value: student.name },
      { label: "Roll number", value: student.roll },
      { label: "Programme", value: student.programme },
      { label: "Class", value: `Year ${student.year} · Section ${student.section}` },
      { label: "Status", value: fee.status },
      { label: "Due date", value: fee.dueDate },
    ],
    tables: [
      {
        columns: [
          { header: "Fee head" },
          { header: "Amount", align: "right" },
        ],
        rows: fee.structure.map((item) => [item.head, rupees(item.amount)]),
      },
    ],
    totals: [
      { label: "Semester demand", value: rupees(fee.total) },
      { label: "Total paid", value: rupees(fee.paid) },
      { label: "Balance due", value: rupees(fee.due) },
    ],
    notes: [
      "Please carry this statement to the accounts counter for any payment-related query.",
      "Online payments are reflected within 24 hours in the ERP.",
    ],
    signatures: ["Accounts Officer", "Director"],
  });
}

export interface PdfTimetableRow {
  label: string;
  time: string;
  isBreak: boolean;
  cells: (
    | {
        subject: string;
        code: string;
        faculty: string;
        room: string;
        kind: string;
      }
    | null
  )[];
}

export async function downloadClassTimetable({
  className,
  classTeacher,
  room,
  strength,
  rows,
}: {
  className: string;
  classTeacher: string;
  room: string;
  strength: number;
  rows: PdfTimetableRow[];
}): Promise<void> {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const breakRows: number[] = [];

  const tableRows = rows.map((row, index) => {
    if (row.isBreak) breakRows.push(index);
    return [
      `${row.label}\n${row.time}`,
      ...row.cells.map((cell) => (cell ? `${cell.subject}\n${cell.room}` : "—")),
    ];
  });

  await downloadDocument({
    filename: `timetable-${className.replace(/[^\w]+/g, "-").toLowerCase()}.pdf`,
    orientation: "landscape",
    title: "Class Time Table",
    subtitle: `${className} · Odd Semester · Academic Year 2026–27`,
    meta: [
      { label: "Class teacher", value: classTeacher },
      { label: "Lab", value: room },
      { label: "Strength", value: `${strength} students` },
      { label: "Working days", value: "Monday to Saturday (Saturday: 3 periods)" },
    ],
    tables: [
      {
        columns: [
          { header: "Period" },
          ...days.map((day) => ({ header: day })),
        ],
        rows: tableRows,
        breakRows,
      },
    ],
    notes: [
      "Theory periods are 55 minutes each; practical sessions run for two consecutive periods in the lab.",
      "Any change in the schedule is published through the notices module of the ERP.",
    ],
    showSignatures: false,
  });
}

export async function downloadFacultySchedule({
  facultyName,
  designation,
  schedule,
}: {
  facultyName: string;
  designation: string;
  schedule: { day: string; rows: { time: string; slot: string; subject: string; className: string; room: string }[] }[];
}): Promise<void> {
  const rows: DocRow[] = [];

  for (const day of schedule) {
    const periods = [...day.rows].sort((a, b) => a.time.localeCompare(b.time));
    rows.push({ band: day.day });
    if (periods.length === 0) {
      rows.push(["—", "No classes allotted", "—", "—"]);
      continue;
    }
    periods.forEach((row) => {
      rows.push([row.time, row.className, row.subject, row.room]);
    });
  }

  await downloadDocument({
    filename: `schedule-${facultyName.replace(/[^\w]+/g, "-").toLowerCase()}.pdf`,
    title: "Faculty Time Table",
    subtitle: `${facultyName} · ${designation} · Odd Semester 2026–27`,
    tables: [
      {
        columns: [
          { header: "Time" },
          { header: "Class" },
          { header: "Subject" },
          { header: "Lab" },
        ],
        rows,
      },
    ],
    notes: [
      "Each shaded band is a working day; periods are listed in time order.",
      "Generated from the published class time tables. Contact the academic office for substitutions.",
    ],
    signatures: ["Faculty", "Head of Programme"],
  });
}

/* ------------------------------------------------------------------ */
/* Identity documents: bonafide certificate, hall ticket, ID card     */
/* ------------------------------------------------------------------ */

/* ------------------------- Full student report --------------------------- */

export interface PdfStudentReportAttendance {
  held: number;
  attended: number;
  percent: number;
  subjects: { code: string; name: string; held: number; attended: number }[];
}

export interface PdfStudentReport {
  student: PdfStudent & {
    email?: string;
    phone?: string;
    dob?: string;
    bloodGroup?: string;
    address?: string;
    category?: string;
    guardianPhone?: string;
    admissionYear?: number;
    status?: string;
  };
  className: string;
  classTeacher?: string;
  studio?: string;
  attendance: PdfStudentReportAttendance;
  results: PdfSemester[];
  fee?: PdfFeeRecord & { transactions: PdfFeeTransaction[] };
  cgpa?: number;
}

/** One consolidated document: profile, attendance, grade sheets, fees. */
export async function downloadStudentReport({
  student,
  className,
  classTeacher,
  studio,
  attendance,
  results,
  fee,
  cgpa = 0,
}: PdfStudentReport): Promise<void> {
  const profileRows: (string | number)[][] = [
    ["Roll number", student.roll, "Programme", student.programme],
    ["Year / section", `Year ${student.year} · Section ${student.section}`, "Class", className],
    ["Guardian", student.guardian ?? "—", "Guardian phone", student.guardianPhone ?? "—"],
    ["Mobile", student.phone ?? "—", "Email", student.email ?? "—"],
    ["Date of birth", student.dob ?? "—", "Blood group", student.bloodGroup ?? "—"],
    ["Category", student.category ?? "—", "Status", student.status ?? "—"],
    ["Admission year", String(student.admissionYear ?? "—"), "Class teacher", classTeacher ?? "—"],
    ["Lab", studio ?? "—", "Address", student.address ?? "—"],
  ];

  const attendanceRows = attendance.subjects.map((subject) => {
    const percent =
      subject.held === 0 ? 0 : Math.round((subject.attended / subject.held) * 1000) / 10;
    return [
      subject.code,
      subject.name,
      subject.held,
      subject.attended,
      `${percent}%`,
      percent >= 75 ? "Eligible" : "Shortage",
    ];
  });

  const resultRows: DocRow[] = [];
  const bands: number[] = [];
  for (const semester of results) {
    bands.push(resultRows.length);
    resultRows.push({ band: `Semester ${semester.semester} · SGPA ${semester.sgpa.toFixed(2)}` });
    for (const paper of semester.subjects) {
      resultRows.push([paper.code, paper.name, paper.credits, paper.marks, paper.grade]);
    }
  }

  const tables: DocTable[] = [
    {
      columns: [
        { header: "Particulars" },
        { header: "Details" },
        { header: "Particulars" },
        { header: "Details" },
      ],
      rows: profileRows,
    },
    {
      columns: [
        { header: "Code" },
        { header: "Subject" },
        { header: "Held", align: "right" },
        { header: "Attended", align: "right" },
        { header: "Percent", align: "right" },
        { header: "Eligibility", align: "right" },
      ],
      rows: [
        { band: `Attendance — ${attendance.percent}% (${attendance.attended} of ${attendance.held} periods)` },
        ...attendanceRows,
      ],
    },
  ];

  if (resultRows.length > 0) {
    tables.push({
      columns: [
        { header: "Code" },
        { header: "Paper" },
        { header: "Credits", align: "center" },
        { header: "Marks", align: "right" },
        { header: "Grade", align: "center" },
      ],
      rows: resultRows,
      breakRows: bands,
    });
  }

  if (fee) {
    tables.push({
      columns: [
        { header: "Date" },
        { header: "Mode" },
        { header: "Reference" },
        { header: "Amount", align: "right" },
      ],
      rows: [
        {
          band: `Fee account — demand Rs. ${fee.total.toLocaleString("en-IN")} · paid Rs. ${fee.paid.toLocaleString("en-IN")} · status ${fee.status}`,
        },
        ...fee.transactions.map((transaction) => [
          transaction.date,
          transaction.mode,
          transaction.ref,
          `Rs. ${transaction.amount.toLocaleString("en-IN")}`,
        ]),
      ],
    });
  }

  await downloadDocument({
    filename: `student-report-${student.roll}.pdf`,
    title: "Student Progress Report",
    subtitle: `${student.name} · ${student.roll} · ${student.programme} · Year ${student.year} Section ${student.section} · Academic Year 2026–27 (Odd Semester)`,
    tables,
    totals: [
      { label: "Attendance", value: `${attendance.percent}%` },
      { label: "CGPA", value: cgpa.toFixed(2) },
      { label: "Semesters published", value: String(results.length) },
      ...(fee
        ? [
            { label: "Fee demand", value: `Rs. ${fee.total.toLocaleString("en-IN")}` },
            { label: "Fee balance", value: `Rs. ${fee.due.toLocaleString("en-IN")}` },
          ]
        : []),
    ],
    notes: [
      "Attendance below 75% in a subject makes the student ineligible for the end semester examination of that subject.",
      "Marks shown are as recorded by the examination cell for the semesters published so far.",
      "This is a computer generated report from the institute ERP demo dataset.",
    ],
    signatures: ["Class Teacher", "Programme Head", "Director"],
  });
}

export interface PdfIdentityStudent extends PdfStudent {
  gender?: "Male" | "Female";
  email?: string;
  phone?: string;
  dob?: string;
  bloodGroup?: string;
  address?: string;
  guardianPhone?: string;
  admissionYear?: number;
  category?: string;
}

export interface PdfPaper {
  date: string;
  day: string;
  time: string;
  code: string;
  name: string;
  room: string;
}

async function newDocument(orientation: "portrait" | "landscape" = "portrait"): Promise<DocWithTable> {
  const { jsPDF } = await import("jspdf");
  return new jsPDF({ orientation, unit: "mm", format: "a4" }) as DocWithTable;
}

function saveDocument(doc: DocWithTable, filename: string) {
  drawFooter(doc);
  doc.save(filename);
}

function slug(value: string): string {
  return value.replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
}

function longDate(value: Date): string {
  return value.toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" });
}

/** Soft monogram watermark used on certificates. */
function drawWatermark(doc: jsPDFType, text: string, centerX: number, centerY: number) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(92);
  doc.setTextColor(244, 242, 251);
  doc.text(text, centerX, centerY, { align: "center" });
}

/** Writes wrapped paragraphs and returns the next free baseline. */
function drawParagraphs(
  doc: jsPDFType,
  paragraphs: string[],
  x: number,
  y: number,
  width: number,
  options: { size?: number; leading?: number; gap?: number; color?: [number, number, number] } = {},
): number {
  const size = options.size ?? 10.5;
  const leading = options.leading ?? 6.2;
  const gap = options.gap ?? 4.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(size);
  doc.setTextColor(...(options.color ?? INK));

  let cursor = y;
  for (const paragraph of paragraphs) {
    const lines = doc.splitTextToSize(paragraph, width) as string[];
    doc.text(lines, x, cursor);
    cursor += lines.length * leading + gap;
  }
  return cursor;
}

export async function downloadBonafide({
  student,
  purpose,
}: {
  student: PdfIdentityStudent;
  purpose?: string;
}): Promise<void> {
  const doc = await newDocument("portrait");
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentWidth = pageWidth - MARGIN * 2 - 12;
  const left = MARGIN + 8;
  const today = new Date();

  drawLetterhead(doc);

  const frameTop = 36;
  const frameBottom = pageHeight - 26;
  doc.setDrawColor(...ACCENT);
  doc.setLineWidth(0.6);
  doc.roundedRect(MARGIN, frameTop, pageWidth - MARGIN * 2, frameBottom - frameTop, 2, 2, "S");
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.2);
  doc.roundedRect(MARGIN + 1.6, frameTop + 1.6, pageWidth - MARGIN * 2 - 3.2, frameBottom - frameTop - 3.2, 1.6, 1.6, "S");

  drawWatermark(doc, "ESG", pageWidth / 2, 176);

  let y = frameTop + 18;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.setTextColor(...ACCENT);
  doc.text("BONAFIDE CERTIFICATE", pageWidth / 2, y, { align: "center" });

  doc.setDrawColor(...ACCENT);
  doc.setLineWidth(0.7);
  doc.line(pageWidth / 2 - 32, y + 3.4, pageWidth / 2 + 32, y + 3.4);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.2);
  doc.setTextColor(...MUTED);
  doc.text(`Academic Year ${INSTITUTE.academicYear.replace(/–/g, "-")}`, pageWidth / 2, y + 8.6, {
    align: "center",
  });

  y += 26;
  const relation = student.gender === "Female" ? "daughter" : "son";
  const guardian = student.guardian
    ? `, ${relation} of ${student.guardian},`
    : "";

  y = drawParagraphs(
    doc,
    [
      `This is to certify that ${student.name}${guardian} bearing Roll No. ${student.roll}, is a bona fide student of Grafix Institute, Guna.`,
      `The student is presently studying in Year ${student.year}, Section ${student.section} of the ${student.programme} programme (${INSTITUTE.affiliation.replace("Affiliated to ", "affiliated to ")}).`,
      `As per the records of the institute, the student is enrolled for the academic year ${INSTITUTE.academicYear}, and their conduct and character during the period of study have been found satisfactory.`,
      `This certificate is issued on ${longDate(today)} at the request of the student for the purpose of ${
        purpose?.trim() ? purpose.trim() : "general verification"
      }.`,
    ],
    left,
    y,
    contentWidth,
    { size: 10.5, leading: 6.4, gap: 5.5 },
  );

  // Place and date
  y = Math.max(y + 4, frameBottom - 66);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...MUTED);
  doc.text("Place: Bhopal", left, y);
  doc.text(`Date: ${longDate(today)}`, left, y + 6);

  // Round seal
  const sealX = pageWidth - MARGIN - 34;
  const sealY = frameBottom - 46;
  doc.setDrawColor(...ACCENT);
  doc.setLineWidth(0.8);
  doc.circle(sealX, sealY, 15, "S");
  doc.setLineWidth(0.3);
  doc.circle(sealX, sealY, 13, "S");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...ACCENT);
  doc.text("ESG", sealX, sealY - 1, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(4.6);
  doc.text("ES GRAPHICS", sealX, sealY + 3.4, { align: "center" });
  doc.text("INSTITUTE", sealX, sealY + 5.6, { align: "center" });
  doc.text("BHOPAL", sealX, sealY + 9.4, { align: "center" });

  // Signature
  const signX = pageWidth - MARGIN - 52;
  const signY = frameBottom - 18;
  doc.setDrawColor(...MUTED);
  doc.setLineWidth(0.25);
  doc.line(signX - 22, signY, signX + 22, signY);
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text("Director", signX, signY + 5, { align: "center" });
  doc.setFontSize(6.8);
  doc.text("Grafix Institute, Guna", signX, signY + 8.6, { align: "center" });

  doc.setFontSize(6.6);
  doc.setTextColor(...MUTED);
  doc.text(
    "Computer-generated certificate · verify with the office at info@grafixguna.in",
    pageWidth / 2,
    frameBottom + 7,
    { align: "center" },
  );

  saveDocument(doc, `bonafide-${slug(student.roll)}.pdf`);
}

export async function downloadHallTicket({
  student,
  examTitle,
  examType,
  seatNo,
  papers,
  eligibility,
}: {
  student: PdfIdentityStudent;
  examTitle: string;
  examType: string;
  seatNo: string;
  papers: PdfPaper[];
  eligibility?: string;
}): Promise<void> {
  const doc = await newDocument("portrait");
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const autoTable = (await import("jspdf-autotable")).default;

  drawLetterhead(doc);

  let y = 36;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(...ACCENT);
  doc.text("Examination Hall Ticket", pageWidth / 2, y, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.4);
  doc.setTextColor(...MUTED);
  doc.text(`${examTitle} · Academic Year ${INSTITUTE.academicYear}`, pageWidth / 2, y + 5.2, {
    align: "center",
  });

  const typeIsRedundant = examTitle.toLowerCase().includes(examType.toLowerCase());
  if (!typeIsRedundant) {
    doc.setFontSize(7);
    doc.text(examType.toUpperCase(), pageWidth / 2, y + 9.6, { align: "center" });
  }
  y += typeIsRedundant ? 13 : 17;

  // Candidate block
  doc.setFillColor(...ACCENT_SOFT);
  const blockHeight = 32;
  doc.roundedRect(MARGIN, y - 2, pageWidth - MARGIN * 2, blockHeight, 2, 2, "F");

  const left = MARGIN + 5;
  const right = pageWidth / 2 + 4;
  const fields: [string, string, number, number][] = [
    ["Candidate", student.name, left, y + 7],
    ["Roll number", student.roll, left, y + 15],
    ["Programme", student.programme, left, y + 23],
    ["Seat number", seatNo, right, y + 7],
    ["Year / Section", `Year ${student.year} · Section ${student.section}`, right, y + 15],
    ["Examination centre", "Grafix Institute, Guna", right, y + 23],
  ];

  fields.forEach(([label, value, x, ly]) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.6);
    doc.setTextColor(...MUTED);
    doc.text(label.toUpperCase(), x, ly - 3.6);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.4);
    doc.setTextColor(...INK);
    doc.text(value, x, ly);
  });

  // Photo box
  const photoX = pageWidth - MARGIN - 29;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.3);
  doc.roundedRect(photoX, y + 1, 24, 28, 1.5, 1.5, "FD");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(5.6);
  doc.setTextColor(...MUTED);
  doc.text("AFFIX RECENT", photoX + 12, y + 14, { align: "center" });
  doc.text("PHOTOGRAPH", photoX + 12, y + 17, { align: "center" });

  y += blockHeight + 8;

  autoTable(doc, {
    head: [["Date", "Day", "Time", "Code", "Paper", "Room"]],
    body: papers.map((paper) => [paper.date, paper.day, paper.time, paper.code, paper.name, paper.room]),
    startY: y,
    margin: { left: MARGIN, right: MARGIN, top: 18, bottom: 26 },
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 8.2,
      cellPadding: 2.2,
      textColor: INK,
      lineColor: LINE,
      lineWidth: 0.15,
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: ACCENT,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 7.8,
    },
    alternateRowStyles: { fillColor: [250, 249, 253] },
    columnStyles: {
      0: { cellWidth: 27 },
      1: { cellWidth: 22 },
      2: { cellWidth: 30 },
      3: { cellWidth: 20 },
      5: { cellWidth: 22 },
    },
  });

  y = (doc.lastAutoTable?.finalY ?? y) + 8;

  doc.setFillColor(255, 251, 235);
  doc.setDrawColor(245, 158, 11);
  doc.setLineWidth(0.3);
  doc.roundedRect(MARGIN, y - 4, pageWidth - MARGIN * 2, eligibility ? 15 : 11, 1.5, 1.5, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.6);
  doc.setTextColor(146, 64, 14);
  doc.text("IMPORTANT", MARGIN + 4, y + 0.6);
  doc.setFont("helvetica", "normal");
  doc.text(
    "Carry this hall ticket and your identity card to every paper. Entry closes 15 minutes after the reporting time.",
    MARGIN + 24,
    y + 0.6,
  );
  if (eligibility) {
    doc.setFontSize(7.2);
    doc.setTextColor(120, 70, 20);
    doc.text(eligibility, MARGIN + 24, y + 5.4);
  }

  y += eligibility ? 22 : 18;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.4);
  doc.setTextColor(...MUTED);
  [
    "• Reach the examination centre 30 minutes before the reporting time; late entry is not permitted.",
    "• Mobile phones, smart watches and study material are not allowed inside the examination hall.",
    "• Use of unfair means will lead to cancellation of the paper as per institute rules.",
    "• The hall ticket is not transferable and is valid only for the papers listed above.",
  ].forEach((line) => {
    doc.text(line, MARGIN, y);
    y += 4.4;
  });

  // Signatures
  const signY = pageHeight - 34;
  doc.setDrawColor(...MUTED);
  doc.setLineWidth(0.25);
  doc.line(MARGIN + 6, signY, MARGIN + 50, signY);
  doc.line(pageWidth - MARGIN - 50, signY, pageWidth - MARGIN - 6, signY);
  doc.setFontSize(7.8);
  doc.setTextColor(...MUTED);
  doc.text("Candidate signature", MARGIN + 28, signY + 4.6, { align: "center" });
  doc.text("Controller of Examinations", pageWidth - MARGIN - 28, signY + 4.6, { align: "center" });

  saveDocument(doc, `hall-ticket-${slug(student.roll)}.pdf`);
}

/** Fills a rectangle with a left-to-right gradient (used on the ID card header). */
function drawGradient(
  doc: jsPDFType,
  x: number,
  y: number,
  width: number,
  height: number,
  from: [number, number, number],
  to: [number, number, number],
  steps = 90,
) {
  const stripe = width / steps;
  for (let index = 0; index < steps; index += 1) {
    const t = index / (steps - 1);
    doc.setFillColor(
      Math.round(from[0] + (to[0] - from[0]) * t),
      Math.round(from[1] + (to[1] - from[1]) * t),
      Math.round(from[2] + (to[2] - from[2]) * t),
    );
    doc.rect(x + stripe * index, y, stripe + 0.2, height, "F");
  }
}

export async function downloadIdCard({ student }: { student: PdfIdentityStudent }): Promise<void> {
  const doc = await newDocument("portrait");
  const pageWidth = doc.internal.pageSize.getWidth();

  const cardWidth = 92;
  const cardHeight = 58;
  const cardX = (pageWidth - cardWidth) / 2;
  const frontY = 42;
  const backY = frontY + cardHeight + 16;

  drawLetterhead(doc);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.6);
  doc.setTextColor(...MUTED);
  doc.text(
    "Student identity card · print on 300 gsm card stock and cut along the dashed border",
    pageWidth / 2,
    34,
    { align: "center" },
  );

  const drawCutGuide = (y: number) => {
    doc.setDrawColor(190, 184, 210);
    doc.setLineWidth(0.2);
    doc.setLineDashPattern([1.6, 1.4], 0);
    doc.roundedRect(cardX - 2.5, y - 2.5, cardWidth + 5, cardHeight + 5, 2.5, 2.5, "S");
    doc.setLineDashPattern([], 0);
  };

  /* ---------------- front ---------------- */
  drawCutGuide(frontY);
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...LINE);
  doc.setLineWidth(0.25);
  doc.roundedRect(cardX, frontY, cardWidth, cardHeight, 3, 3, "FD");

  doc.setFillColor(...ACCENT);
  doc.roundedRect(cardX, frontY, cardWidth, 15, 3, 3, "F");
  doc.rect(cardX, frontY + 11, cardWidth, 4, "F");
  drawGradient(doc, cardX, frontY, cardWidth, 15, [76, 29, 149], [168, 85, 247]);

  // monogram tile
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(cardX + 4, frontY + 2.6, 9.6, 9.6, 1.4, 1.4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.4);
  doc.setTextColor(...ACCENT);
  doc.text("ESG", cardX + 8.8, frontY + 8.6, { align: "center" });

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9.2);
  doc.text("Grafix Institute", cardX + 16.4, frontY + 7.4);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(4.9);
  doc.text("DESIGN · ANIMATION · DIGITAL MEDIA", cardX + 16.4, frontY + 11.1);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(5.2);
  doc.text("STUDENT IDENTITY CARD", cardX + cardWidth - 4, frontY + 7.4, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.text("2026-27", cardX + cardWidth - 4, frontY + 11.1, { align: "right" });

  // photo box
  doc.setFillColor(...ACCENT_SOFT);
  doc.setDrawColor(...LINE);
  doc.roundedRect(cardX + 5, frontY + 19, 21, 26, 1.4, 1.4, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.setTextColor(...ACCENT);
  const initials = student.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  doc.text(initials || "ES", cardX + 15.5, frontY + 32.4, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(4.6);
  doc.setTextColor(...MUTED);
  doc.text("PHOTOGRAPH", cardX + 15.5, frontY + 40.4, { align: "center" });

  // details
  const detailX = cardX + 30;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(4.8);
  doc.setTextColor(...MUTED);
  doc.text("NAME", detailX, frontY + 22.4);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.2);
  doc.setTextColor(...INK);
  doc.text(student.name, detailX, frontY + 26.6);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(4.8);
  doc.setTextColor(...MUTED);
  doc.text("PROGRAMME", detailX, frontY + 31.4);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(...INK);
  doc.text(`${student.programme} · Year ${student.year} · Sec ${student.section}`, detailX, frontY + 35.2);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(4.8);
  doc.setTextColor(...MUTED);
  doc.text("ROLL NUMBER", detailX, frontY + 40);
  doc.setFont("courier", "bold");
  doc.setFontSize(9.6);
  doc.setTextColor(...ACCENT);
  doc.text(student.roll, detailX, frontY + 44.6);

  // blood group chip
  if (student.bloodGroup) {
    doc.setFillColor(255, 241, 242);
    doc.roundedRect(cardX + cardWidth - 26, frontY + 38.4, 21, 7, 1.4, 1.4, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(4.4);
    doc.setTextColor(159, 18, 57);
    doc.text("BLOOD GROUP", cardX + cardWidth - 15.5, frontY + 41.4, { align: "center" });
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.6);
    doc.text(student.bloodGroup, cardX + cardWidth - 15.5, frontY + 44.4, { align: "center" });
  }

  // footer strip
  doc.setFillColor(250, 249, 253);
  doc.rect(cardX + 0.3, frontY + cardHeight - 9.4, cardWidth - 0.6, 9.1, "F");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(4.8);
  doc.setTextColor(...MUTED);
  doc.text("VALID TILL", cardX + 5, frontY + cardHeight - 5.2);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6);
  doc.setTextColor(...INK);
  doc.text("31 May 2027", cardX + 5, frontY + cardHeight - 2.2);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(4.8);
  doc.setTextColor(...MUTED);
  doc.text("ADMITTED", cardX + 33, frontY + cardHeight - 5.2);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6);
  doc.setTextColor(...INK);
  doc.text(`${student.admissionYear ?? 2024}`, cardX + 33, frontY + cardHeight - 2.2);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(4.6);
  doc.setTextColor(...MUTED);
  doc.text("info@grafixguna.in · +91 98272 58203", cardX + cardWidth - 5, frontY + cardHeight - 3.4, {
    align: "right",
  });

  /* ---------------- back ---------------- */
  drawCutGuide(backY);
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(...LINE);
  doc.roundedRect(cardX, backY, cardWidth, cardHeight, 3, 3, "FD");

  doc.setFillColor(...ACCENT);
  doc.roundedRect(cardX, backY, cardWidth, 11, 3, 3, "F");
  doc.rect(cardX, backY + 8, cardWidth, 3, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.4);
  doc.setTextColor(255, 255, 255);
  doc.text("Grafix Institute, Guna", cardX + 5, backY + 6.4);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(4.6);
  doc.text("Zone-II, Maharana Pratap Nagar, Bhopal, MP 462011", cardX + 5, backY + 9.4);

  const backFields: [string, string][] = [
    ["Email", student.email ?? "—"],
    ["Mobile", student.phone ?? "—"],
    ["Date of birth", student.dob ?? "—"],
    ["Guardian", student.guardian ?? "—"],
    ["Emergency contact", student.guardianPhone ?? "—"],
    ["Category", student.category ?? "—"],
  ];

  backFields.forEach(([label, value], index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const x = cardX + 5 + column * 42;
    const y = backY + 18 + row * 9.4;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(4.6);
    doc.setTextColor(...MUTED);
    doc.text(label.toUpperCase(), x, y);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(label === "Email" ? 5.2 : 6.4);
    doc.setTextColor(...INK);
    doc.text(doc.splitTextToSize(value, 39)[0] ?? value, x, y + 3.2);
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(4.4);
  doc.setTextColor(...MUTED);
  doc.text(
    "This card is the property of Grafix Institute, Guna. If found, please return it to the institute office.",
    cardX + 5,
    backY + 48,
  );

  doc.setDrawColor(...MUTED);
  doc.setLineWidth(0.2);
  doc.line(cardX + 6, backY + 54, cardX + 34, backY + 54);
  doc.line(cardX + cardWidth - 34, backY + 54, cardX + cardWidth - 6, backY + 54);
  doc.setFontSize(4.6);
  doc.text("Student signature", cardX + 20, backY + 56.6, { align: "center" });
  doc.text("Registrar", cardX + cardWidth - 20, backY + 56.6, { align: "center" });

  saveDocument(doc, `id-card-${slug(student.roll)}.pdf`);
}
