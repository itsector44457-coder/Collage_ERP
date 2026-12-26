"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Faculty, Notice, Student, Subject } from "./types";

/**
 * Demo-friendly local record store.
 *
 * The seeded dataset in `data.ts` stays untouched; anything the office adds,
 * edits or deletes in the browser is layered on top of it and persisted in
 * localStorage. That keeps the demo simple (no database) while still letting the
 * portal be edited live during a presentation.
 */

export interface Collection<T> {
  added: T[];
  edited: Record<string, T>;
  deleted: string[];
}

export interface RecordsState {
  students: Collection<Student>;
  faculty: Collection<Faculty>;
  notices: Collection<Notice>;
  subjects: Collection<Subject>;
}

const STORAGE_KEY = "esg.records.v2";

const EMPTY: RecordsState = {
  students: { added: [], edited: {}, deleted: [] },
  faculty: { added: [], edited: {}, deleted: [] },
  notices: { added: [], edited: {}, deleted: [] },
  subjects: { added: [], edited: {}, deleted: [] },
};

const listeners = new Set<() => void>();
let current: RecordsState | null = null;

function emptyCollection<T>(): Collection<T> {
  return { added: [], edited: {}, deleted: [] };
}

function normalise(raw: unknown): RecordsState {
  const input = (raw ?? {}) as Partial<RecordsState>;
  const collection = <T,>(value: Partial<Collection<T>> | undefined): Collection<T> => ({
    added: Array.isArray(value?.added) ? (value?.added as T[]) : [],
    edited: value?.edited && typeof value.edited === "object" ? (value.edited as Record<string, T>) : {},
    deleted: Array.isArray(value?.deleted) ? (value?.deleted as string[]) : [],
  });
  return {
    students: collection<Student>(input.students),
    faculty: collection<Faculty>(input.faculty),
    notices: collection<Notice>(input.notices),
    subjects: collection<Subject>(input.subjects),
  };
}

function read(): RecordsState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    return normalise(JSON.parse(raw));
  } catch {
    return EMPTY;
  }
}

function persist(next: RecordsState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable — the demo keeps working in memory */
  }
}

export function subscribeRecords(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getRecordsSnapshot(): RecordsState {
  if (!current) current = read();
  return current;
}

export function getRecordsServerSnapshot(): RecordsState {
  return EMPTY;
}

function commit(next: RecordsState): void {
  current = next;
  persist(next);
  listeners.forEach((listener) => listener());
}

export function useRecords(): RecordsState {
  return useSyncExternalStore(
    subscribeRecords,
    getRecordsSnapshot,
    getRecordsServerSnapshot,
  );
}

/** Base rows + local additions, with edits applied and deletions removed. */
export function mergeList<T extends { id: string }>(
  base: T[],
  collection: Collection<T>,
): T[] {
  const deleted = new Set(collection.deleted);
  const merged = base
    .filter((row) => !deleted.has(row.id))
    .map((row) => collection.edited[row.id] ?? row);
  const added = collection.added.filter((row) => !deleted.has(row.id));
  return [...merged, ...added];
}

function upsert<T extends { id: string }>(collection: Collection<T>, record: T): Collection<T> {
  if (collection.added.some((row) => row.id === record.id)) {
    return {
      ...collection,
      added: collection.added.map((row) => (row.id === record.id ? record : row)),
    };
  }
  return {
    ...collection,
    edited: { ...collection.edited, [record.id]: record },
  };
}

function remove<T extends { id: string }>(collection: Collection<T>, id: string): Collection<T> {
  const edited = { ...collection.edited };
  delete edited[id];
  return {
    added: collection.added.filter((row) => row.id !== id),
    edited,
    deleted: Array.from(new Set([...collection.deleted, id])),
  };
}

/* ------------------------------- Students -------------------------------- */

export function addStudent(record: Student): void {
  const state = getRecordsSnapshot();
  commit({
    ...state,
    students: { ...state.students, added: [...state.students.added, record] },
  });
}

export function updateStudent(record: Student): void {
  const state = getRecordsSnapshot();
  commit({ ...state, students: upsert(state.students, record) });
}

/** Bulk update used by year-end promotion — one commit for the whole batch. */
export function updateStudents(records: Student[]): void {
  if (records.length === 0) return;
  const state = getRecordsSnapshot();
  let collection = state.students;
  for (const record of records) collection = upsert(collection, record);
  commit({ ...state, students: collection });
}

export function deleteStudent(id: string): void {
  commit({ ...getRecordsSnapshot(), students: remove(getRecordsSnapshot().students, id) });
}

/* -------------------------------- Faculty -------------------------------- */

export function addFaculty(record: Faculty): void {
  const state = getRecordsSnapshot();
  commit({
    ...state,
    faculty: { ...state.faculty, added: [...state.faculty.added, record] },
  });
}

export function updateFaculty(record: Faculty): void {
  const state = getRecordsSnapshot();
  commit({ ...state, faculty: upsert(state.faculty, record) });
}

export function deleteFaculty(id: string): void {
  commit({ ...getRecordsSnapshot(), faculty: remove(getRecordsSnapshot().faculty, id) });
}

/* -------------------------------- Notices -------------------------------- */

export function addNotice(record: Notice): void {
  const state = getRecordsSnapshot();
  commit({
    ...state,
    notices: { ...state.notices, added: [...state.notices.added, record] },
  });
}

export function updateNotice(record: Notice): void {
  const state = getRecordsSnapshot();
  commit({ ...state, notices: upsert(state.notices, record) });
}

export function deleteNotice(id: string): void {
  commit({ ...getRecordsSnapshot(), notices: remove(getRecordsSnapshot().notices, id) });
}

/* -------------------------------- Subjects ------------------------------- */

/**
 * Base subjects merged with anything added / edited / deleted on the Courses &
 * Subjects screen — so new subjects immediately reach attendance, marks entry
 * and any other screen that reads the subject list.
 */
export function useSubjects(base: Subject[]): Subject[] {
  const state = useRecords();
  return useMemo(() => mergeList<Subject>(base, state.subjects), [base, state.subjects]);
}

export function addSubject(record: Subject): void {
  const state = getRecordsSnapshot();
  commit({
    ...state,
    subjects: { ...state.subjects, added: [...state.subjects.added, record] },
  });
}

export function updateSubject(record: Subject): void {
  const state = getRecordsSnapshot();
  commit({ ...state, subjects: upsert(state.subjects, record) });
}

export function deleteSubject(id: string): void {
  commit({ ...getRecordsSnapshot(), subjects: remove(getRecordsSnapshot().subjects, id) });
}

/* --------------------------------- Misc ---------------------------------- */

/** Number of local changes per collection — used by the dashboard banner. */
export function localChangeSummary(state: RecordsState) {
  const summary = (collection: Collection<{ id: string }>) => ({
    added: collection.added.length,
    edited: Object.keys(collection.edited).length,
    deleted: collection.deleted.length,
  });
  const students = summary(state.students);
  const faculty = summary(state.faculty);
  const notices = summary(state.notices);
  const subjects = summary(state.subjects);
  return {
    students,
    faculty,
    notices,
    subjects,
    total:
      students.added + students.edited + students.deleted +
      faculty.added + faculty.edited + faculty.deleted +
      notices.added + notices.edited + notices.deleted +
      subjects.added + subjects.edited + subjects.deleted,
  };
}

export function resetLocalRecords(): void {
  current = {
    students: emptyCollection(),
    faculty: emptyCollection(),
    notices: emptyCollection(),
    subjects: emptyCollection(),
  };
  persist(EMPTY);
  commit(normalise(EMPTY));
}
