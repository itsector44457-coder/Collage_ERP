import { IdCardButton, BonafideButton } from "@/components/download-buttons";
import {
  Badge,
  KeyValue,
  PageHeader,
  Progress,
  SectionCard,
  StatCard,
} from "@/components/ui";
import { currentStudent } from "@/lib/current-student";
import {
  classLabel,
  getClass,
  getFee,
  getStudentAttendance,
  getResults,
} from "@/lib/data";
import { attendanceTone, inr, prettyDate } from "@/lib/format";

export default async function StudentProfilePage() {
  const { student } = await currentStudent();
  const cls = getClass(student.classId);
  const attendance = getStudentAttendance(student.id);
  const fee = getFee(student.id);
  const results = getResults(student.id);
  const identity = {
    name: student.name,
    roll: student.roll,
    programme: student.deptName,
    year: student.year,
    section: student.section,
    guardian: student.guardian,
    guardianPhone: student.guardianPhone,
    email: student.email,
    phone: student.phone,
    dob: prettyDate(student.dob),
    bloodGroup: student.bloodGroup,
    address: student.address,
    admissionYear: student.admissionYear,
    category: student.category,
    gender: student.gender,
  };
  const cgpa =
    results.length === 0
      ? 0
      : Math.round((results.reduce((sum, r) => sum + r.sgpa, 0) / results.length) * 100) / 100;

  return (
    <>
      <PageHeader
        title="My Profile"
        subtitle="Personal, academic and contact details as recorded in the institute register."
        breadcrumbs={[{ label: "Home", href: "/student" }, { label: "My Profile" }]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={student.status === "Active" ? "success" : "danger"}>{student.status}</Badge>
            <IdCardButton student={identity} />
            <BonafideButton student={identity} />
          </div>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          label="Attendance"
          value={`${attendance.percent}%`}
          footer={<Progress value={attendance.percent} tone={attendanceTone(attendance.percent)} />}
        />
        <StatCard label="CGPA" value={cgpa.toFixed(2)} accent="green" hint="Across published semesters" />
        <StatCard
          label="Fee dues"
          value={fee ? inr(fee.due) : "—"}
          accent={fee && fee.due > 0 ? "danger" : "green"}
          hint={fee && fee.due > 0 ? `Pay before ${prettyDate(fee.dueDate)}` : "Cleared"}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard title="Personal details">
          <KeyValue
            columns={2}
            items={[
              { label: "Full name", value: student.name },
              { label: "Roll number", value: <span className="font-mono text-xs">{student.roll}</span> },
              { label: "Date of birth", value: prettyDate(student.dob) },
              { label: "Gender", value: student.gender },
              { label: "Category", value: student.category },
              { label: "Blood group", value: student.bloodGroup },
              { label: "Mobile", value: student.phone },
              { label: "Email", value: <span className="break-all">{student.email}</span> },
              { label: "Address", value: student.address },
            ]}
          />
        </SectionCard>

        <div className="space-y-5">
          <SectionCard title="Academic details">
            <KeyValue
              columns={2}
              items={[
                { label: "Department", value: student.deptName },
                { label: "Programme code", value: student.deptCode },
                { label: "Semester", value: `Sem ${student.semester ?? 1} of ${student.deptCode}` },
                { label: "Year", value: `Year ${student.year}` },
                { label: "Section", value: student.section },
                { label: "Class", value: classLabel(student.classId) },
                { label: "Class teacher", value: cls?.classTeacher ?? "—" },
                { label: "Room", value: cls?.room ?? "—" },
                { label: "Admission year", value: student.admissionYear },
              ]}
            />
          </SectionCard>

          <SectionCard title="Guardian & emergency contact">
            <KeyValue
              columns={2}
              items={[
                { label: "Guardian", value: student.guardian },
                { label: "Guardian mobile", value: student.guardianPhone },
                { label: "Relation", value: "Father / Guardian" },
                { label: "Emergency", value: student.guardianPhone },
              ]}
            />
          </SectionCard>
        </div>
      </div>

      <div className="mt-5">
        <SectionCard title="Documents on record" description="Verified at the time of admission">
          <div className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {[
              "Class 10th mark sheet",
              "Class 12th mark sheet",
              "Transfer certificate",
              "Migration certificate",
              "Category certificate",
              "Income certificate",
              "Aadhaar card",
              "Passport size photograph",
              "Medical fitness certificate",
            ].map((document) => (
              <div
                key={document}
                className="flex items-center justify-between rounded border border-line bg-page px-3 py-1.5"
              >
                <span className="text-ink">{document}</span>
                <Badge tone="success">Verified</Badge>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted">
            To correct any detail, apply through the department office with supporting documents.
            Changes are audited by the registrar.
          </p>
        </SectionCard>
      </div>
    </>
  );
}
