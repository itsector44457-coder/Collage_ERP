"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { CLASSES } from "./data";

/**
 * Labs & classrooms inventory with live allotment.
 *
 * The room list is seeded from the classes/programmes in `data.ts` and then
 * layered with whatever the office adds, edits or allots in the browser. Rows
 * live in localStorage so allotments survive a refresh and the time table can
 * show the room that was actually allotted to a section.
 */

export type RoomKind =
  | "Classroom"
  | "Computer Lab"
  | "Programming Lab"
  | "Tally Lab"
  | "Project Lab"
  | "Library"
  | "Seminar Hall"
  | "Server Room";

export type RoomStatus = "In use" | "Available" | "Maintenance";

export interface Room {
  /** Stable key — also the room number for seeded rooms. */
  id: string;
  number: string;
  kind: RoomKind;
  building: string;
  floor: string;
  capacity: number;
  /** Computer count; 0 for classrooms and halls. */
  machines: number;
  /** Owning programme (`""` = common facility). */
  deptId: string;
  /** Allotted section (class id) — empty when free. */
  classId: string;
  status: RoomStatus;
  note?: string;
}

export const ROOM_KINDS: RoomKind[] = [
  "Classroom",
  "Computer Lab",
  "Programming Lab",
  "Tally Lab",
  "Project Lab",
  "Library",
  "Seminar Hall",
  "Server Room",
];

const STORAGE_KEY = "esg.rooms.v1";

interface RoomsState {
  added: Room[];
  edited: Record<string, Room>;
  deleted: string[];
}

const EMPTY: RoomsState = { added: [], edited: {}, deleted: [] };
const listeners = new Set<() => void>();
let current: RoomsState | null = null;

function seedRooms(): Room[] {
  const rooms: Room[] = [];

  for (const cls of CLASSES) {
    const section = cls.section === "A" ? "1" : "2";
    rooms.push({
      id: `${cls.deptCode}-CR-${cls.year}0${section}`,
      number: `${cls.deptCode}-CR-${cls.year}0${section}`,
      kind: "Classroom",
      building: "Main Block",
      floor: "Ground floor",
      capacity: 60,
      machines: 0,
      deptId: cls.deptId,
      classId: cls.id,
      status: "In use",
    });
    rooms.push({
      id: cls.room,
      number: cls.room,
      kind: "Computer Lab",
      building: "Main Block",
      floor: "First floor",
      capacity: 40,
      machines: 40,
      deptId: cls.deptId,
      classId: cls.id,
      status: "In use",
    });
  }

  rooms.push(
    {
      id: "TALLY-01",
      number: "TALLY-01",
      kind: "Tally Lab",
      building: "Annexe",
      floor: "Ground floor",
      capacity: 30,
      machines: 30,
      deptId: "dca",
      classId: "",
      status: "Available",
      note: "Tally Prime with GST, used by DCA accounting batches.",
    },
    {
      id: "PROJ-01",
      number: "PROJ-01",
      kind: "Project Lab",
      building: "Main Block",
      floor: "Second floor",
      capacity: 30,
      machines: 30,
      deptId: "pgd",
      classId: "",
      status: "Available",
      note: "Final-semester project work, mentored by programme faculty.",
    },
    {
      id: "LIB-01",
      number: "LIB-01",
      kind: "Library",
      building: "Main Block",
      floor: "Ground floor",
      capacity: 40,
      machines: 6,
      deptId: "",
      classId: "",
      status: "Available",
      note: "Reading room plus six catalogue terminals.",
    },
    {
      id: "SEM-01",
      number: "SEM-01",
      kind: "Seminar Hall",
      building: "Main Block",
      floor: "Second floor",
      capacity: 150,
      machines: 0,
      deptId: "",
      classId: "",
      status: "Available",
      note: "Seminars, guest lectures and the certificate ceremony.",
    },
    {
      id: "SRV-01",
      number: "SRV-01",
      kind: "Server Room",
      building: "Main Block",
      floor: "First floor",
      capacity: 4,
      machines: 6,
      deptId: "",
      classId: "",
      status: "Maintenance",
      note: "Switch and server rack — network upgrade in progress.",
    },
  );

  return rooms.sort((a, b) => a.number.localeCompare(b.number));
}

export const ROOM_SEED: Room[] = seedRooms();

function normalise(raw: unknown): RoomsState {
  const input = (raw ?? {}) as Partial<RoomsState>;
  return {
    added: Array.isArray(input.added) ? (input.added as Room[]) : [],
    edited: input.edited && typeof input.edited === "object" ? (input.edited as Record<string, Room>) : {},
    deleted: Array.isArray(input.deleted) ? (input.deleted as string[]) : [],
  };
}

function read(): RoomsState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    return normalise(JSON.parse(raw));
  } catch {
    return EMPTY;
  }
}

function persist(next: RoomsState): void {
  current = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable — the demo keeps working in memory */
    }
  }
  for (const listener of listeners) listener();
}

function getSnapshot(): RoomsState {
  if (current === null) current = read();
  return current;
}

function getServerSnapshot(): RoomsState {
  return EMPTY;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function mergeRooms(state: RoomsState): Room[] {
  const base = new Map(ROOM_SEED.map((room) => [room.id, room]));
  for (const [id, room] of Object.entries(state.edited)) base.set(id, room);
  for (const room of state.added) base.set(room.id, room);
  for (const id of state.deleted) base.delete(id);
  return [...base.values()].sort((a, b) => a.number.localeCompare(b.number));
}

const USE_LIKE_KINDS: RoomKind[] = ["Classroom"];

function isTeachingSpace(kind: RoomKind): boolean {
  return kind !== "Library" && kind !== "Seminar Hall" && kind !== "Server Room";
}

function sameGroup(a: RoomKind, b: RoomKind): boolean {
  if (USE_LIKE_KINDS.includes(a) || USE_LIKE_KINDS.includes(b)) {
    return USE_LIKE_KINDS.includes(a) && USE_LIKE_KINDS.includes(b);
  }
  return isTeachingSpace(a) && isTeachingSpace(b);
}

function makeId(number: string, existing: Room[]): string {
  const base = number.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "") || "ROOM";
  let id = base;
  let index = 2;
  while (existing.some((room) => room.id === id)) {
    id = `${base}-${index}`;
    index += 1;
  }
  return id;
}

/* ------------------------------------------------------------------ */
/* Pure state reducers — also used by the unit/store test              */
/* ------------------------------------------------------------------ */

export function upsertRoomInState(state: RoomsState, room: Room): RoomsState {
  const addedIndex = state.added.findIndex((item) => item.id === room.id);
  if (addedIndex >= 0) {
    const added = [...state.added];
    added[addedIndex] = room;
    return { ...state, added };
  }
  return { ...state, edited: { ...state.edited, [room.id]: room } };
}

export function removeRoomInState(state: RoomsState, id: string): RoomsState {
  const edited = { ...state.edited };
  delete edited[id];
  return {
    ...state,
    added: state.added.filter((room) => room.id !== id),
    edited,
    deleted: state.deleted.includes(id) ? state.deleted : [...state.deleted, id],
  };
}

export function allotRoomInState(state: RoomsState, roomId: string, classId: string): RoomsState {
  const rooms = mergeRooms(state);
  const target = rooms.find((room) => room.id === roomId);
  if (!target || target.status === "Maintenance") return state;

  let next = state;
  for (const room of rooms) {
    if (room.id === target.id) continue;
    if (room.classId !== classId) continue;
    if (!sameGroup(room.kind, target.kind)) continue;
    next = upsertRoomInState(next, {
      ...room,
      classId: "",
      status: room.status === "Maintenance" ? "Maintenance" : "Available",
    });
  }
  return upsertRoomInState(next, { ...target, classId, status: "In use" });
}

export function releaseRoomInState(state: RoomsState, roomId: string): RoomsState {
  const target = mergeRooms(state).find((room) => room.id === roomId);
  if (!target) return state;
  return upsertRoomInState(state, {
    ...target,
    classId: "",
    status: target.status === "Maintenance" ? "Maintenance" : "Available",
  });
}

export function setRoomStatusInState(state: RoomsState, roomId: string, status: RoomStatus): RoomsState {
  const target = mergeRooms(state).find((room) => room.id === roomId);
  if (!target) return state;
  return upsertRoomInState(state, { ...target, status });
}

/** All rooms after the browser edits, plus mutation helpers. */
export function useRooms() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const rooms = useMemo(() => mergeRooms(state), [state]);

  const add = useCallback(
    (input: Omit<Room, "id"> & { id?: string }) => {
      const snapshot = getSnapshot();
      const existing = mergeRooms(snapshot);
      const id = input.id?.trim() ? input.id.trim() : makeId(input.number, existing);
      const room: Room = { ...input, id };
      persist({ ...snapshot, added: [...snapshot.added, room] });
      return room;
    },
    [],
  );

  const update = useCallback((room: Room) => {
    persist(upsertRoomInState(getSnapshot(), room));
  }, []);

  const remove = useCallback((id: string) => {
    persist(removeRoomInState(getSnapshot(), id));
  }, []);

  /** Allot a teaching space to one section; the previous room of the same type is released. */
  const allot = useCallback((roomId: string, classId: string) => {
    persist(allotRoomInState(getSnapshot(), roomId, classId));
  }, []);

  const release = useCallback((roomId: string) => {
    persist(releaseRoomInState(getSnapshot(), roomId));
  }, []);

  const setStatus = useCallback((roomId: string, status: RoomStatus) => {
    persist(setRoomStatusInState(getSnapshot(), roomId, status));
  }, []);

  const reset = useCallback(() => {
    persist({ added: [], edited: {}, deleted: [] });
  }, []);

  return { rooms, add, update, remove, allot, release, setStatus, reset };
}

/** Clear every room change (called by the dashboard "Reset local data" button). */
export function resetRooms(): void {
  persist({ added: [], edited: {}, deleted: [] });
}

/** Room number allotted to a section, used by the time table. */
export function allottedRoomFor(rooms: Room[], classId: string, kind: "lab" | "classroom" = "lab"): string | undefined {
  const match = rooms.find(
    (room) =>
      room.classId === classId &&
      (kind === "classroom" ? room.kind === "Classroom" : room.kind !== "Classroom" && isTeachingSpace(room.kind)),
  );
  return match?.number;
}

