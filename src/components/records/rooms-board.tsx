"use client";

import { useMemo, useState } from "react";
import { Badge, InlineNote, SectionCard, StatCard } from "@/components/ui";
import {
  DANGER_BUTTON,
  Field,
  LINK_BUTTON,
  Modal,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  SelectInput,
  TextArea,
  TextInput,
} from "@/components/records/form-kit";
import { number } from "@/lib/format";
import {
  allottedRoomFor,
  ROOM_KINDS,
  useRooms,
  type Room,
  type RoomKind,
  type RoomStatus,
} from "@/lib/rooms";

export interface ClassOption {
  id: string;
  label: string;
  short: string;
  deptId: string;
  deptCode: string;
}

export interface DepartmentOption {
  id: string;
  code: string;
  name: string;
}

type FormState = {
  number: string;
  kind: RoomKind;
  building: string;
  floor: string;
  capacity: string;
  machines: string;
  deptId: string;
  status: RoomStatus;
  note: string;
};

const EMPTY_FORM: FormState = {
  number: "",
  kind: "Computer Lab",
  building: "Main Block",
  floor: "Ground floor",
  capacity: "40",
  machines: "40",
  deptId: "",
  status: "Available",
  note: "",
};

const STATUS_TONE: Record<RoomStatus, "success" | "info" | "danger"> = {
  "In use": "success",
  Available: "info",
  Maintenance: "danger",
};

/** Full labs & classrooms register: add, edit, delete, allot and release rooms. */
export function RoomsBoard({
  classes,
  departments,
}: {
  classes: ClassOption[];
  departments: DepartmentOption[];
}) {
  const { rooms, add, update, remove, allot, release, setStatus, reset } = useRooms();

  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [editing, setEditing] = useState<Room | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  const [allotting, setAllotting] = useState<Room | null>(null);
  const [allotClass, setAllotClass] = useState("");

  const classById = useMemo(() => new Map(classes.map((item) => [item.id, item])), [classes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rooms.filter((room) => {
      if (kindFilter && room.kind !== kindFilter) return false;
      if (deptFilter && room.deptId !== deptFilter) return false;
      if (statusFilter && room.status !== statusFilter) return false;
      if (!q) return true;
      const allotted = room.classId ? classById.get(room.classId)?.label ?? room.classId : "";
      return `${room.number} ${room.kind} ${room.building} ${room.floor} ${allotted} ${room.note ?? ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [rooms, query, kindFilter, deptFilter, statusFilter, classById]);

  const classrooms = rooms.filter((room) => room.kind === "Classroom");
  const labs = rooms.filter((room) => room.kind !== "Classroom" && room.kind !== "Library" && room.kind !== "Seminar Hall" && room.kind !== "Server Room");
  const allotted = rooms.filter((room) => room.classId);
  const available = rooms.filter((room) => !room.classId && room.status !== "Maintenance");
  const maintenance = rooms.filter((room) => room.status === "Maintenance");
  const totalSeats = rooms.reduce((sum, room) => sum + room.capacity, 0);
  const totalMachines = rooms.reduce((sum, room) => sum + room.machines, 0);

  const sectionsWithoutLab = classes.filter((cls) => !allottedRoomFor(rooms, cls.id, "lab"));
  const sectionsWithoutClassroom = classes.filter((cls) => !allottedRoomFor(rooms, cls.id, "classroom"));

  function openCreate() {
    setForm(EMPTY_FORM);
    setFormError("");
    setEditing(null);
    setCreating(true);
  }

  function openEdit(room: Room) {
    setForm({
      number: room.number,
      kind: room.kind,
      building: room.building,
      floor: room.floor,
      capacity: String(room.capacity),
      machines: String(room.machines),
      deptId: room.deptId,
      status: room.status,
      note: room.note ?? "",
    });
    setFormError("");
    setCreating(false);
    setEditing(room);
  }

  function closeForm() {
    setCreating(false);
    setEditing(null);
    setFormError("");
  }

  function submitForm() {
    const roomNumber = form.number.trim().toUpperCase();
    if (!roomNumber) {
      setFormError("Room number is required.");
      return;
    }
    const clash = rooms.some((room) => room.number.toUpperCase() === roomNumber && room.id !== editing?.id);
    if (clash) {
      setFormError(`Room ${roomNumber} already exists in the register.`);
      return;
    }
    const capacity = Number(form.capacity);
    const machines = Number(form.machines);
    if (!Number.isFinite(capacity) || capacity <= 0) {
      setFormError("Capacity must be a positive number.");
      return;
    }

    if (editing) {
      update({
        ...editing,
        number: roomNumber,
        kind: form.kind,
        building: form.building.trim() || "Main Block",
        floor: form.floor.trim() || "Ground floor",
        capacity,
        machines: Number.isFinite(machines) && machines >= 0 ? machines : 0,
        deptId: form.deptId,
        status: form.status,
        note: form.note.trim() || undefined,
      });
    } else {
      add({
        number: roomNumber,
        kind: form.kind,
        building: form.building.trim() || "Main Block",
        floor: form.floor.trim() || "Ground floor",
        capacity,
        machines: Number.isFinite(machines) && machines >= 0 ? machines : 0,
        deptId: form.deptId,
        classId: "",
        status: form.status,
        note: form.note.trim() || undefined,
      });
    }
    closeForm();
  }

  function openAllot(room: Room) {
    setAllotting(room);
    setAllotClass(room.classId || sectionsWithoutLab[0]?.id || classes[0]?.id || "");
  }

  function submitAllot() {
    if (!allotting || !allotClass) return;
    allot(allotting.id, allotClass);
    setAllotting(null);
  }

  function confirmDelete(room: Room) {
    if (typeof window !== "undefined" && !window.confirm(`Remove room ${room.number} from the register?`)) {
      return;
    }
    remove(room.id);
  }

  const canAllot = (room: Room) =>
    room.kind !== "Library" && room.kind !== "Seminar Hall" && room.kind !== "Server Room";

  return (
    <>
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total rooms" value={number(rooms.length)} hint={`${classrooms.length} classrooms · ${labs.length} labs`} />
        <StatCard label="Allotted" value={number(allotted.length)} accent="green" hint="Linked to a section" />
        <StatCard label="Available" value={number(available.length)} accent="saffron" hint="Free for allotment" />
        <StatCard label="Maintenance" value={number(maintenance.length)} accent="danger" hint="Cannot be allotted" />
        <StatCard label="Seats / machines" value={`${number(totalSeats)} / ${number(totalMachines)}`} hint="Capacity across rooms" />
      </div>

      <SectionCard
        title="Section allotment status"
        description="Every section should have one classroom and one lab. Allot a room below and the time table picks the room number up automatically."
        action={
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={openCreate} className={PRIMARY_BUTTON}>
              + Add room
            </button>
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined" && window.confirm("Reset all room edits and allotments?")) reset();
              }}
              className={SECONDARY_BUTTON}
            >
              Reset allotments
            </button>
          </div>
        }
      >
        <div className="grid gap-2 sm:grid-cols-2">
          {classes.map((cls) => {
            const lab = allottedRoomFor(rooms, cls.id, "lab");
            const classroom = allottedRoomFor(rooms, cls.id, "classroom");
            const labRoom = rooms.find((room) => room.number === lab);
            return (
              <div
                key={cls.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded border border-line bg-page px-3 py-2"
              >
                <div>
                  <p className="text-sm font-semibold text-ink">{cls.short}</p>
                  <p className="text-[11px] text-muted">
                    Classroom {classroom ?? "—"} · Lab {lab ?? "—"}
                  </p>
                </div>
                {labRoom ? (
                  <button type="button" onClick={() => openAllot(labRoom)} className={LINK_BUTTON}>
                    Change lab
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const free = rooms.find((room) => !room.classId && canAllot(room) && room.kind !== "Classroom");
                      if (free) openAllot(free);
                      else openCreate();
                    }}
                    className={LINK_BUTTON}
                  >
                    Allot lab
                  </button>
                )}
              </div>
            );
          })}
        </div>
        <InlineNote>
          {sectionsWithoutLab.length === 0 && sectionsWithoutClassroom.length === 0
            ? "All sections have a classroom and a lab allotted."
            : `${sectionsWithoutLab.length} section(s) without a lab · ${sectionsWithoutClassroom.length} without a classroom.`}
        </InlineNote>
      </SectionCard>

      <SectionCard
        title={`Room inventory (${filtered.length} of ${rooms.length})`}
        description="Search, filter, edit capacity or put a room under maintenance. Allotment drives the room shown on the class time table."
        bodyClassName="px-0 py-0"
      >
        <div className="grid gap-3 border-b border-line bg-page px-4 py-3 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="Search">
            <TextInput
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Room no., section or note"
            />
          </Field>
          <Field label="Room type">
            <SelectInput value={kindFilter} onChange={(event) => setKindFilter(event.target.value)}>
              <option value="">All types</option>
              {ROOM_KINDS.map((kind) => (
                <option key={kind} value={kind}>
                  {kind}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Programme">
            <SelectInput value={deptFilter} onChange={(event) => setDeptFilter(event.target.value)}>
              <option value="">All programmes</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.code}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Status">
            <SelectInput value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="">All statuses</option>
              <option value="In use">In use</option>
              <option value="Available">Available</option>
              <option value="Maintenance">Maintenance</option>
            </SelectInput>
          </Field>
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setKindFilter("");
                setDeptFilter("");
                setStatusFilter("");
              }}
              className={`${SECONDARY_BUTTON} w-full`}
            >
              Clear filters
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-page text-[11px] tracking-wide text-muted uppercase">
              <tr>
                <th className="px-4 py-2 font-semibold">Room no.</th>
                <th className="px-4 py-2 font-semibold">Type</th>
                <th className="px-4 py-2 font-semibold">Building / floor</th>
                <th className="px-4 py-2 text-right font-semibold">Capacity</th>
                <th className="px-4 py-2 text-right font-semibold">Machines</th>
                <th className="px-4 py-2 font-semibold">Programme</th>
                <th className="px-4 py-2 font-semibold">Allotted to</th>
                <th className="px-4 py-2 font-semibold">Status</th>
                <th className="px-4 py-2 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((room) => {
                const section = room.classId ? classById.get(room.classId) : undefined;
                return (
                  <tr key={room.id} className="align-top">
                    <td className="px-4 py-2">
                      <span className="font-mono text-xs font-semibold text-ink">{room.number}</span>
                      {room.note ? <p className="mt-0.5 max-w-[220px] text-[11px] text-muted">{room.note}</p> : null}
                    </td>
                    <td className="px-4 py-2 text-ink">{room.kind}</td>
                    <td className="px-4 py-2 text-muted">
                      {room.building}
                      <span className="block text-[11px]">{room.floor}</span>
                    </td>
                    <td className="px-4 py-2 text-right text-ink">{number(room.capacity)}</td>
                    <td className="px-4 py-2 text-right text-muted">{room.machines ? number(room.machines) : "—"}</td>
                    <td className="px-4 py-2">
                      {room.deptId ? (
                        <span className="text-ink">{departments.find((d) => d.id === room.deptId)?.code ?? room.deptId}</span>
                      ) : (
                        <span className="text-muted">Common</span>
                      )}
                    </td>
                    <td className="px-4 py-2">
                      {section ? (
                        <span className="text-ink">{section.label}</span>
                      ) : (
                        <span className="text-muted">Not allotted</span>
                      )}
                    </td>
                    <td className="px-4 py-2">
                      <Badge tone={STATUS_TONE[room.status]}>{room.status}</Badge>
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {canAllot(room) && room.status !== "Maintenance" ? (
                          <button type="button" onClick={() => openAllot(room)} className={LINK_BUTTON}>
                            {room.classId ? "Re-allot" : "Allot"}
                          </button>
                        ) : null}
                        {room.classId ? (
                          <button
                            type="button"
                            onClick={() => release(room.id)}
                            className="rounded border border-line bg-surface px-2 py-1 text-xs font-semibold text-ink hover:bg-page"
                          >
                            Release
                          </button>
                        ) : null}
                        {room.status !== "Maintenance" ? (
                          <button
                            type="button"
                            onClick={() => setStatus(room.id, "Maintenance")}
                            className="rounded border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                          >
                            Maintenance
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setStatus(room.id, "Available")}
                            className="rounded border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                          >
                            Mark free
                          </button>
                        )}
                        <button type="button" onClick={() => openEdit(room)} className={LINK_BUTTON}>
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => confirmDelete(room)}
                          className="rounded border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-muted">No room matches the selected filters.</p>
        ) : null}
      </SectionCard>

      {creating || editing ? (
        <Modal
          title={editing ? `Edit room ${editing.number}` : "Add a room"}
          description="Capacity and machine count are used on the dashboard and in the master data export."
          onClose={closeForm}
          footer={
            <>
              <button type="button" onClick={closeForm} className={SECONDARY_BUTTON}>
                Cancel
              </button>
              <button type="button" onClick={submitForm} className={PRIMARY_BUTTON}>
                {editing ? "Save changes" : "Add room"}
              </button>
            </>
          }
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Room number">
              <TextInput
                value={form.number}
                onChange={(event) => setForm({ ...form, number: event.target.value.toUpperCase() })}
                placeholder="BCA-LAB-101"
              />
            </Field>
            <Field label="Room type">
              <SelectInput
                value={form.kind}
                onChange={(event) => setForm({ ...form, kind: event.target.value as RoomKind })}
              >
                {ROOM_KINDS.map((kind) => (
                  <option key={kind} value={kind}>
                    {kind}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Building">
              <TextInput
                value={form.building}
                onChange={(event) => setForm({ ...form, building: event.target.value })}
              />
            </Field>
            <Field label="Floor">
              <TextInput value={form.floor} onChange={(event) => setForm({ ...form, floor: event.target.value })} />
            </Field>
            <Field label="Capacity">
              <TextInput
                type="number"
                min={1}
                value={form.capacity}
                onChange={(event) => setForm({ ...form, capacity: event.target.value })}
              />
            </Field>
            <Field label="Computers" hint="0 for a classroom or hall">
              <TextInput
                type="number"
                min={0}
                value={form.machines}
                onChange={(event) => setForm({ ...form, machines: event.target.value })}
              />
            </Field>
            <Field label="Programme">
              <SelectInput value={form.deptId} onChange={(event) => setForm({ ...form, deptId: event.target.value })}>
                <option value="">Common facility</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.code} — {dept.name}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Status">
              <SelectInput
                value={form.status}
                onChange={(event) => setForm({ ...form, status: event.target.value as RoomStatus })}
              >
                <option value="Available">Available</option>
                <option value="In use">In use</option>
                <option value="Maintenance">Maintenance</option>
              </SelectInput>
            </Field>
            <Field label="Note" className="sm:col-span-2" hint="Optional — visible in the register">
              <TextArea
                value={form.note}
                onChange={(event) => setForm({ ...form, note: event.target.value })}
                placeholder="Tally Prime with GST, DCA accounting batches"
              />
            </Field>
          </div>
          {formError ? <p className="mt-2 text-xs font-medium text-rose-700">{formError}</p> : null}
        </Modal>
      ) : null}

      {allotting ? (
        <Modal
          title={`Allot ${allotting.number}`}
          description="Pick the section that will use this room. A section keeps one classroom and one lab — allotting a new lab releases the old one. Rooms under maintenance cannot be allotted."
          onClose={() => setAllotting(null)}
          footer={
            <>
              <button type="button" onClick={() => setAllotting(null)} className={SECONDARY_BUTTON}>
                Cancel
              </button>
              {allotting.classId ? (
                <button
                  type="button"
                  onClick={() => {
                    release(allotting.id);
                    setAllotting(null);
                  }}
                  className={DANGER_BUTTON}
                >
                  Release room
                </button>
              ) : null}
              <button
                type="button"
                onClick={submitAllot}
                className={PRIMARY_BUTTON}
                disabled={!allotClass || allotting.status === "Maintenance"}
              >
                Allot room
              </button>
            </>
          }
        >
          <div className="grid gap-3">
            <Field label="Section">
              <SelectInput value={allotClass} onChange={(event) => setAllotClass(event.target.value)}>
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.label}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <div className="rounded border border-line bg-page px-3 py-2 text-xs text-muted">
              <p>
                Room: <span className="font-semibold text-ink">{allotting.number}</span> · {allotting.kind} ·{" "}
                {allotting.capacity} seats
                {allotting.machines ? ` · ${allotting.machines} machines` : ""}
              </p>
              {allotting.status === "Maintenance" ? (
                <p className="mt-1 font-semibold text-rose-700">
                  This room is under maintenance — mark it free before allotting.
                </p>
              ) : null}
              <p className="mt-1">
                Currently:{" "}
                <span className="font-semibold text-ink">
                  {allotting.classId ? classById.get(allotting.classId)?.label ?? "Allotted" : "Not allotted"}
                </span>
              </p>
            </div>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
