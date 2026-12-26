"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, SectionCard, StatCard } from "@/components/ui";
import { PrintButton } from "@/components/print-button";
import {
  Field,
  Modal,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  SelectInput,
  TextInput,
} from "@/components/records/form-kit";
import { useAcademic } from "@/lib/academic";
import {
  CERTIFICATE_TYPES,
  nextSerial,
  useCertificates,
  type CertificateRecord,
  type CertificateType,
} from "@/lib/certificates";
import { DEPARTMENTS, FEES, getDepartment, INSTITUTION, STUDENTS } from "@/lib/data";
import { inr, number, prettyDate } from "@/lib/format";
import { mergeList, useRecords } from "@/lib/records";
import { semesterOf, totalSemesters } from "@/lib/semester";
import type { Student } from "@/lib/types";

const feeByStudent = new Map(FEES.map((fee) => [fee.studentId, fee]));

const TYPE_TITLES: Record<CertificateType, string> = {
  Transfer: "Transfer Certificate",
  Character: "Character Certificate",
  Migration: "Migration Certificate",
  Bonafide: "Bonafide Certificate",
};

interface Draft {
  student: Student;
  type: CertificateType;
  purpose: string;
  issued: CertificateRecord | null;
}

function passOutSessionOf(student: Student): string {
  if (student.passOutSession) return student.passOutSession;
  const dept = getDepartment(student.deptId);
  const years = dept?.years ?? 3;
  const start = student.admissionYear + years - 1;
  return `${start}–${String(start + 1).slice(-2)} (recorded)`;
}

export function AlumniRegister() {
  const records = useRecords();
  const { state: academic } = useAcademic();
  const { records: certificates, counts, issue, revoke } = useCertificates();

  const students = useMemo(() => mergeList<Student>(STUDENTS, records.students), [records.students]);
  const alumni = useMemo(
    () => students.filter((student) => student.status === "Passed out"),
    [students],
  );

  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("");
  const [sessionFilter, setSessionFilter] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);

  const sessions = useMemo(
    () => [...new Set(alumni.map((student) => passOutSessionOf(student).replace(" (recorded)", "")))].sort().reverse(),
    [alumni],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return alumni
      .filter((student) => {
        if (dept && student.deptId !== dept) return false;
        if (sessionFilter && passOutSessionOf(student) !== sessionFilter) return false;
        if (!q) return true;
        return `${student.name} ${student.roll} ${student.deptCode} ${student.email} ${student.phone}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [alumni, query, dept, sessionFilter]);

  const thisSession = alumni.filter(
    (student) => passOutSessionOf(student) === academic.currentSession,
  ).length;
  const pendingDues = alumni.reduce(
    (sum, student) => sum + Math.max(0, feeByStudent.get(student.id)?.due ?? 0),
    0,
  );

  function openCertificate(student: Student, type: CertificateType) {
    setDraft({ student, type, purpose: "", issued: null });
  }

  function issueNow() {
    if (!draft) return;
    const deptName = getDepartment(draft.student.deptId);
    const record = issue({
      type: draft.type,
      studentId: draft.student.id,
      studentName: draft.student.name,
      roll: draft.student.roll,
      programme: `${draft.student.deptCode} — ${deptName?.name ?? draft.student.deptName}`,
      passOutSession: passOutSessionOf(draft.student).replace(" (recorded)", ""),
      issueSession: academic.currentSession,
      purpose: draft.purpose,
      issuedBy: INSTITUTION.principal,
    });
    setDraft({ ...draft, issued: record });
  }

  const preview: CertificateRecord | null = draft
    ? draft.issued ?? {
        id: "preview",
        serial: nextSerial(draft.type, academic.currentSession),
        type: draft.type,
        studentId: draft.student.id,
        studentName: draft.student.name,
        roll: draft.student.roll,
        programme: `${draft.student.deptCode} — ${getDepartment(draft.student.deptId)?.name ?? draft.student.deptName}`,
        passOutSession: passOutSessionOf(draft.student).replace(" (recorded)", ""),
        issueSession: academic.currentSession,
        issuedOn: new Date().toISOString().slice(0, 10),
        purpose: draft.purpose || undefined,
        issuedBy: INSTITUTION.principal,
      }
    : null;

  return (
    <>
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Alumni on record"
          value={number(alumni.length)}
          hint={`${number(thisSession)} passed out in ${academic.currentSession}`}
          accent="navy"
        />
        <StatCard
          label="Certificates issued"
          value={number(certificates.length)}
          hint={`${number(new Set(certificates.map((record) => record.studentId)).size)} students covered`}
          accent="saffron"
        />
        <StatCard
          label="Programmes covered"
          value={number(new Set(alumni.map((student) => student.deptId)).size)}
          hint="BCA · PGDCA · DCA"
          accent="green"
        />
        <StatCard
          label="Dues left at leaving"
          value={compact(pendingDues)}
          hint={pendingDues > 0 ? "Clear before issuing a transfer certificate" : "Every pass-out is fee-cleared"}
          accent={pendingDues > 0 ? "danger" : "navy"}
        />
      </div>

      <SectionCard
        title={`Alumni register (${number(filtered.length)})`}
        description="Every passed-out student stays here with their roll number, programme, session of leaving and certificates. Nothing is deleted when a session closes."
        bodyClassName="px-0 py-0"
      >
        <div className="grid gap-2 border-b border-line px-4 py-3 sm:grid-cols-2 lg:grid-cols-4">
          <TextInput
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, roll, phone"
          />
          <SelectInput value={dept} onChange={(event) => setDept(event.target.value)}>
            <option value="">All programmes</option>
            {DEPARTMENTS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.code} — {item.name}
              </option>
            ))}
          </SelectInput>
          <SelectInput
            value={sessionFilter}
            onChange={(event) => setSessionFilter(event.target.value)}
          >
            <option value="">All pass-out sessions</option>
            {sessions.map((label) => (
              <option key={label} value={label}>
                {label}
              </option>
            ))}
          </SelectInput>
          <p className="self-center text-right text-xs text-muted">
            {number(alumni.length)} alumni in this browser
          </p>
        </div>

        {filtered.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted">
            No passed-out student matches this filter. Run a promotion on{" "}
            <Link href="/admin/session" className="font-semibold text-navy hover:underline">
              Session &amp; Promotion
            </Link>{" "}
            and every final-semester student lands here automatically.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-page text-[11px] tracking-wide text-muted uppercase">
                <tr>
                  <th className="px-3 py-2 font-semibold">Student</th>
                  <th className="px-3 py-2 font-semibold">Programme</th>
                  <th className="px-3 py-2 font-semibold">Admitted</th>
                  <th className="px-3 py-2 font-semibold">Passed out</th>
                  <th className="px-3 py-2 font-semibold">Contact</th>
                  <th className="px-3 py-2 font-semibold">Certificates</th>
                  <th className="px-3 py-2 text-right font-semibold">Issue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((student) => {
                  const deptInfo = getDepartment(student.deptId);
                  const issued = counts.get(student.id) ?? 0;
                  const due = feeByStudent.get(student.id)?.due ?? 0;
                  return (
                    <tr key={student.id}>
                      <td className="px-3 py-2">
                        <p className="font-medium text-ink">{student.name}</p>
                        <p className="font-mono text-[11px] text-muted">
                          {student.roll} · Sem {semesterOf(student, deptInfo)} of {totalSemesters(deptInfo)}
                        </p>
                      </td>
                      <td className="px-3 py-2 text-ink">
                        {student.deptCode}
                        <span className="ml-1 text-[11px] text-muted">{deptInfo?.duration}</span>
                      </td>
                      <td className="px-3 py-2 text-muted">{student.admissionYear}</td>
                      <td className="px-3 py-2">
                        <span className="text-ink">{passOutSessionOf(student)}</span>
                        {student.passOutDate ? (
                          <span className="ml-1 text-[11px] text-muted">· {prettyDate(student.passOutDate)}</span>
                        ) : null}
                        {due > 0 ? (
                          <p className="text-[11px] text-rose-700">Dues {inr(due)}</p>
                        ) : (
                          <p className="text-[11px] text-emerald-700">Fee cleared</p>
                        )}
                      </td>
                      <td className="px-3 py-2 text-[11px] text-muted">
                        <p>{student.phone}</p>
                        <p className="break-all">{student.email}</p>
                      </td>
                      <td className="px-3 py-2">
                        {issued === 0 ? (
                          <span className="text-[11px] text-muted">None yet</span>
                        ) : (
                          <Badge tone="success">{issued} issued</Badge>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap justify-end gap-1">
                          <Link
                            href={`/admin/students/${student.id}`}
                            className="rounded border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-navy hover:bg-page"
                          >
                            Record
                          </Link>
                          {CERTIFICATE_TYPES.map((type) => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => openCertificate(student, type)}
                              className="rounded border border-line bg-surface px-2 py-1 text-[11px] font-semibold text-ink hover:bg-page"
                            >
                              {type === "Character" ? "Character" : type === "Transfer" ? "TC" : type === "Migration" ? "Migration" : "Bonafide"}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      <SectionCard
        title={`Certificate register (${number(certificates.length)})`}
        description="Serial numbers stay on record so any certificate can be reprinted from this browser."
      >
        {certificates.length === 0 ? (
          <p className="text-sm text-muted">
            No certificate issued yet. Pick a student above and choose TC, Character or Migration.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-page text-[11px] tracking-wide text-muted uppercase">
                <tr>
                  <th className="px-3 py-2 font-semibold">Serial</th>
                  <th className="px-3 py-2 font-semibold">Type</th>
                  <th className="px-3 py-2 font-semibold">Student</th>
                  <th className="px-3 py-2 font-semibold">Issued</th>
                  <th className="px-3 py-2 font-semibold">Session</th>
                  <th className="px-3 py-2 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {certificates.slice(0, 50).map((record) => (
                  <tr key={record.id}>
                    <td className="px-3 py-2 font-mono text-[11px] text-ink">{record.serial}</td>
                    <td className="px-3 py-2 text-ink">{TYPE_TITLES[record.type]}</td>
                    <td className="px-3 py-2 text-ink">
                      {record.studentName}
                      <span className="ml-1 font-mono text-[11px] text-muted">{record.roll}</span>
                    </td>
                    <td className="px-3 py-2 text-muted">{prettyDate(record.issuedOn)}</td>
                    <td className="px-3 py-2 text-muted">{record.issueSession}</td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        className="rounded border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100"
                        onClick={() => {
                          if (window.confirm(`Remove ${record.serial} from the register?`)) {
                            revoke(record.id);
                          }
                        }}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {draft && preview ? (
        <Modal
          title={`${TYPE_TITLES[draft.type]} · ${draft.student.name}`}
          description={`${draft.student.roll} · ${draft.student.deptCode} · passed out in ${preview.passOutSession}`}
          onClose={() => setDraft(null)}
          footer={
            <>
              <button type="button" className={SECONDARY_BUTTON} onClick={() => setDraft(null)}>
                Close
              </button>
              <PrintButton label="Print certificate" />
              {draft.issued ? (
                <span className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                  Saved · {draft.issued.serial}
                </span>
              ) : (
                <button type="button" className={PRIMARY_BUTTON} onClick={issueNow}>
                  Issue &amp; save
                </button>
              )}
            </>
          }
        >
          <div className="no-print mb-3 grid gap-3 sm:grid-cols-2">
            <Field label="Certificate type">
              <SelectInput
                value={draft.type}
                onChange={(event) =>
                  setDraft({ ...draft, type: event.target.value as CertificateType, issued: null })
                }
              >
                {CERTIFICATE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {TYPE_TITLES[type]}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Purpose (optional)">
              <TextInput
                value={draft.purpose}
                onChange={(event) => setDraft({ ...draft, purpose: event.target.value })}
                placeholder="For higher studies / bank / passport"
              />
            </Field>
          </div>

          <div className="print-certificate rounded border-2 border-brand/30 bg-white px-6 py-6 text-ink">
            <div className="border-b-2 border-brand pb-3 text-center">
              <p className="font-serif text-lg font-bold text-brand">{INSTITUTION.name}</p>
              <p className="mt-0.5 text-[11px] text-muted">
                {INSTITUTION.address} · {INSTITUTION.city}, {INSTITUTION.state}
              </p>
              <p className="text-[11px] text-muted">
                Phone {INSTITUTION.phone} · {INSTITUTION.email} · AISHE {INSTITUTION.aishe}
              </p>
            </div>

            <p className="mt-5 text-center font-serif text-base font-bold tracking-[0.18em] uppercase">
              {TYPE_TITLES[draft.type]}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-between text-[11px] text-muted">
              <span>
                Serial: <strong className="font-mono text-ink">{preview.serial}</strong>
              </span>
              <span>
                Date: <strong className="text-ink">{prettyDate(preview.issuedOn)}</strong>
              </span>
            </div>

            <div className="mt-4 space-y-2.5 text-[13px] leading-6">
              <p>
                This is to certify that <strong>{preview.studentName}</strong>, Roll No.{" "}
                <strong>{preview.roll}</strong>, son/daughter of {draft.student.guardian}, was a
                bonafide student of <strong>{preview.programme}</strong> at this institute, admitted
                in <strong>{draft.student.admissionYear}</strong> and having completed{" "}
                <strong>Semester {semesterOf(draft.student, getDepartment(draft.student.deptId))}</strong>{" "}
                of the programme, left the institute in session{" "}
                <strong>{preview.passOutSession}</strong>.
              </p>
              <p>
                {draft.type === "Transfer"
                  ? "All dues of the institute have been settled and the student is free to join any other institution. This certificate is issued on request for the purpose stated below."
                  : draft.type === "Character"
                    ? "During the period of study the conduct and character of the student have been found satisfactory and there is no disciplinary case pending against them."
                    : draft.type === "Migration"
                      ? "The student is permitted to migrate to another institution and the original records of the institute will be transferred on request."
                      : "The student was on the rolls of this institute for the programme mentioned above and this certificate is issued for official use."}
              </p>
              {draft.purpose ? (
                <p>
                  Purpose: <strong>{draft.purpose}</strong>
                </p>
              ) : null}
              <p className="text-[12px]">
                Fee status at leaving:{" "}
                <strong>
                  {(feeByStudent.get(draft.student.id)?.due ?? 0) > 0
                    ? `${inr(feeByStudent.get(draft.student.id)?.due ?? 0)} pending`
                    : "Cleared"}
                </strong>
              </p>
            </div>

            <div className="mt-8 flex items-end justify-between text-[11px]">
              <div>
                <p className="font-mono text-[10px] text-muted">
                  Issued in {preview.issueSession}
                </p>
              </div>
              <div className="text-center">
                <p className="border-t border-ink/40 pt-1 font-semibold text-ink">
                  {INSTITUTION.principal === "Office of the Director" ? "Director" : INSTITUTION.principal}
                </p>
                <p className="text-muted">Director, {INSTITUTION.name}</p>
              </div>
            </div>
          </div>
        </Modal>
      ) : null}
    </>
  );
}

function compact(value: number): string {
  return value === 0 ? "₹0" : inr(value);
}
