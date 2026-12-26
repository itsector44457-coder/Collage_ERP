import { PageHeader } from "@/components/ui";
import { RoomsBoard, type ClassOption } from "@/components/records/rooms-board";
import { CLASSES, DEPARTMENTS } from "@/lib/data";

export default function AdminClassroomsPage() {
  const classes: ClassOption[] = CLASSES.map((cls) => ({
    id: cls.id,
    label: `${cls.deptCode} · Year ${cls.year} · Section ${cls.section}`,
    short: `${cls.deptCode} ${cls.year}${cls.section}`,
    deptId: cls.deptId,
    deptCode: cls.deptCode,
  }));

  const departments = DEPARTMENTS.map((dept) => ({ id: dept.id, code: dept.code, name: dept.name }));

  return (
    <>
      <PageHeader
        title="Labs & Classrooms"
        subtitle="Room register with live allotment — add rooms, allot a lab or classroom to a section, put a room under maintenance, and the class time table follows the allotted room."
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Labs" }]}
      />
      <RoomsBoard classes={classes} departments={departments} />
    </>
  );
}
