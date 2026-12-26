import { FilterBar } from "@/components/filter-bar";
import { Badge, DataTable, PageHeader, SectionCard, StatCard } from "@/components/ui";
import { CLASSES, DEPARTMENTS, getDepartment } from "@/lib/data";
import { number } from "@/lib/format";
import { first, type SearchParams } from "@/lib/query";

interface Room {
  room: string;
  type: string;
  deptId: string;
  capacity: number;
  allotted: string;
  status: "Allotted" | "Shared" | "Under maintenance";
}

const LAB_TYPES: Record<string, string[]> = {
  gd: ["Design Studio", "Print & Production Lab"],
  av: ["Animation Lab", "VFX Suite"],
  ux: ["UX Lab", "Usability Lab"],
  mp: ["Edit Suite", "Sound Studio"],
};

const ROOMS: Room[] = [
  ...CLASSES.map((cls) => ({
    room: cls.room,
    type: "Lecture Hall",
    deptId: cls.deptId,
    capacity: 60,
    allotted: `${cls.deptCode} · Year ${cls.year} · Sec ${cls.section}`,
    status: "Allotted" as const,
  })),
  ...DEPARTMENTS.flatMap((dept) =>
    (LAB_TYPES[dept.id] ?? ["Studio", "Lab"]).map((type, index) => ({
      room: `${dept.code}-LAB-${index + 1}`,
      type,
      deptId: dept.id,
      capacity: type === "Design Studio" ? 40 : 32,
      allotted: `${dept.code} studio batches`,
      status: dept.id === "av" && index === 1 ? ("Under maintenance" as const) : ("Allotted" as const),
    })),
  ),
  { room: "GAL-01", type: "Exhibition Gallery", deptId: "", capacity: 120, allotted: "Student exhibitions", status: "Shared" },
  { room: "SEM-01", type: "Seminar Hall", deptId: "", capacity: 150, allotted: "All programmes", status: "Shared" },
  { room: "MED-01", type: "Media Lab", deptId: "", capacity: 90, allotted: "Central media facility", status: "Shared" },
  { room: "AUD-01", type: "Auditorium", deptId: "", capacity: 400, allotted: "Events & screenings", status: "Shared" },
];

export default async function AdminClassroomsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = first(params.q).trim().toLowerCase();
  const type = first(params.type);
  const dept = first(params.dept);

  const filtered = ROOMS.filter((room) => {
    if (q && !`${room.room} ${room.allotted}`.toLowerCase().includes(q)) return false;
    if (type && room.type !== type) return false;
    if (dept && room.deptId !== dept) return false;
    return true;
  }).sort((a, b) => a.room.localeCompare(b.room));

  const types = Array.from(new Set(ROOMS.map((room) => room.type)));
  const totalSeats = ROOMS.reduce((sum, room) => sum + room.capacity, 0);
  const lectureHalls = ROOMS.filter((room) => room.type === "Lecture Hall").length;
  const labs = ROOMS.filter((room) => room.type.includes("Lab") || room.type === "Laboratory").length;

  return (
    <>
      <PageHeader
        title="Studios & Infrastructure"
        subtitle="Design studios, animation and media labs, gallery and auditorium mapped to programmes and capacity."
        breadcrumbs={[{ label: "Home", href: "/admin" }, { label: "Studios" }]}
      />

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total rooms" value={number(ROOMS.length)} hint="Across all buildings" />
        <StatCard label="Design studios" value={number(lectureHalls)} accent="saffron" hint="40 seats each" />
        <StatCard label="Labs & suites" value={number(labs)} accent="green" hint="Programme studios and labs" />
        <StatCard label="Total seating" value={number(totalSeats)} hint="Sum of all room capacities" />
      </div>

      <FilterBar
        defaults={params}
        fields={[
          { name: "q", label: "Search", kind: "text", placeholder: "Room number or allotment" },
          {
            name: "type",
            label: "Room type",
            kind: "select",
            options: [
              { value: "", label: "All types" },
              ...types.map((item) => ({ value: item, label: item })),
            ],
          },
          {
            name: "dept",
            label: "Department",
            kind: "select",
            options: [
              { value: "", label: "All departments" },
              ...DEPARTMENTS.map((d) => ({ value: d.id, label: d.code })),
            ],
          },
        ]}
      />

      <SectionCard
        title={`Room inventory (${filtered.length})`}
        description="Studio numbers follow the '<programme>-STU-<year><section>' convention used in the time table."
        bodyClassName="px-0 py-0"
      >
        <DataTable
          columns={[
            { label: "Room No." },
            { label: "Type" },
            { label: "Programme" },
            { label: "Capacity", align: "right" },
            { label: "Allotted to" },
            { label: "Status" },
          ]}
          rows={filtered.map((room) => [
            <span key={`${room.room}-id`} className="font-mono text-xs font-semibold text-ink">
              {room.room}
            </span>,
            room.type,
            room.deptId ? (getDepartment(room.deptId)?.code ?? room.deptId) : "Common",
            room.capacity,
            <span key={`${room.room}-allot`} className="text-muted">
              {room.allotted}
            </span>,
            <Badge
              key={`${room.room}-status`}
              tone={room.status === "Allotted" ? "success" : room.status === "Shared" ? "info" : "danger"}
            >
              {room.status}
            </Badge>,
          ])}
          empty="No room matches the selected filters."
        />
      </SectionCard>
    </>
  );
}
