import { SavedAttendanceLog } from "@/components/saved-attendance-log";
import {
  Badge,
  DataTable,
  PageHeader,
  Progress,
  SectionCard,
  StatCard,
  statusTone,
} from "@/components/ui";
import { currentStudent } from "@/lib/current-student";
import { getStudentAttendance } from "@/lib/data";
import { attendanceTone } from "@/lib/format";

export default async function StudentAttendancePage() {
  const { student } = await currentStudent();
  const attendance = getStudentAttendance(student.id);
  const shortage = attendance.subjects.filter(
    (subject) => Math.round((subject.attended / subject.held) * 100) < 75,
  ).length;

  return (
    <>
      <PageHeader
        title="Attendance"
        subtitle={`${student.roll} · ${student.deptCode} · Sem ${student.semester ?? 1} · Year ${student.year} · Section ${student.section}`}
        breadcrumbs={[{ label: "Home", href: "/student" }, { label: "Attendance" }]}
      />

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Overall attendance"
          value={`${attendance.percent}%`}
          hint="All subjects combined"
          footer={<Progress value={attendance.percent} tone={attendanceTone(attendance.percent)} />}
        />
        <StatCard label="Periods held" value={attendance.held} hint="Current semester" />
        <StatCard label="Periods attended" value={attendance.attended} accent="green" hint="Marked present by faculty" />
        <StatCard
          label="Subjects with shortage"
          value={shortage}
          accent={shortage > 0 ? "danger" : "green"}
          hint="Below the 75% requirement"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionCard
            title="Subject-wise attendance"
            description="Attendance is calculated from the periods marked by the subject faculty."
            bodyClassName="px-0 py-0"
          >
            <DataTable
              columns={[
                { label: "Code" },
                { label: "Subject" },
                { label: "Held", align: "right" },
                { label: "Attended", align: "right" },
                { label: "Percentage", align: "right" },
                { label: "Status" },
              ]}
              rows={attendance.subjects.map((subject) => {
                const percent = Math.round((subject.attended / subject.held) * 1000) / 10;
                return [
                  <span key={`${subject.code}-code`} className="font-mono text-xs">{subject.code}</span>,
                  subject.name,
                  subject.held,
                  subject.attended,
                  `${percent}%`,
                  <Badge key={`${subject.code}-status`} tone={statusTone(percent >= 75 ? "Active" : "Overdue")}>
                    {percent >= 75 ? "Eligible" : "Shortage"}
                  </Badge>,
                ];
              })}
            />
          </SectionCard>

          <div className="mt-5">
            <SectionCard
              title="Recently submitted period attendance"
              description="Live records saved by your faculty from the faculty portal."
            >
              <SavedAttendanceLog classId={student.classId} studentId={student.id} />
            </SectionCard>
          </div>
        </div>

        <div className="space-y-5">
          <SectionCard title="Attendance policy">
            <ul className="space-y-2 text-sm leading-6 text-muted">
              <li>
                <strong className="text-ink">75%</strong> attendance in each subject is mandatory
                to appear in the end semester examination.
              </li>
              <li>
                Between <strong className="text-ink">60% and 75%</strong>, condonation may be
                granted by the Head of Department on medical grounds.
              </li>
              <li>
                Below <strong className="text-ink">60%</strong> the student is detained for the
                semester.
              </li>
            </ul>
          </SectionCard>

          <SectionCard title="Shortage follow-up" description="What happens next">
            <p className="text-sm leading-6 text-muted">
              If a subject falls below 75%, the class teacher informs the guardian and the student
              must attend remedial classes. A consolidated shortage list is reviewed by the
              office before hall tickets are issued.
            </p>
          </SectionCard>
        </div>
      </div>
    </>
  );
}
