"use client";

import type jsPDFType from "jspdf";

/**
 * PDF documents for the ERP.
 *
 * The standard PDF fonts (Helvetica) do not carry the ₹ glyph, so amounts are
 * written as "Rs." inside the documents — the on-screen portal still shows ₹.
 */

const INSTITUTE = {
  name: "ES Graphics Institute",
  tagline: "Design · Animation · Digital Media",
  address: "Zone-II, Maharana Pratap Nagar, Bhopal, Madhya Pradesh 462011",
  contact: "hello@esgraphics.in · +91 755 4003 200",
  affiliation: "Affiliated to Barkatullah University, Bhopal",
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
      "This is a computer-generated grade sheet issued from the examination module of the ES Graphics Institute ERP.",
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
    signatures: ["Accounts Officer", "Principal"],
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
    signatures: ["Accounts Officer", "Principal"],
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
      { label: "Studio", value: room },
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
      "Theory periods are 55 minutes each; studio sessions run for two consecutive periods.",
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
          { header: "Studio" },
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
