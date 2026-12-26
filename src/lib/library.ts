"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

/**
 * Library: book catalogue + issue / return register.
 *
 * Kept in this browser (`esg.library.v1`) like the rest of the demo data. Fines
 * are calculated from the due date at ₹2 per late day, so the reading room
 * ledger is always current.
 */

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  programme: string;
  copies: number;
  shelf: string;
}

export interface IssueRecord {
  id: string;
  bookId: string;
  bookTitle: string;
  memberName: string;
  roll: string;
  studentId?: string;
  issuedOn: string;
  dueOn: string;
  returnedOn?: string;
  remarks?: string;
}

interface LibraryState {
  books: Book[];
  issues: IssueRecord[];
  added: string[];
}

const STORAGE_KEY = "esg.library.v1";
export const FINE_PER_DAY = 2;

const today = () => new Date().toISOString().slice(0, 10);

function addDays(date: string, days: number): string {
  const value = new Date(`${date}T00:00:00`);
  value.setDate(value.getDate() + days);
  return value.toISOString().slice(0, 10);
}

const SEED_BOOKS: Book[] = [
  { id: "bk-01", title: "Programming in ANSI C", author: "E. Balagurusamy", isbn: "978-93-392-2301-7", programme: "BCA", copies: 12, shelf: "A-1" },
  { id: "bk-02", title: "Data Structures Using C", author: "Reema Thareja", isbn: "978-01-9148-032-1", programme: "BCA", copies: 8, shelf: "A-2" },
  { id: "bk-03", title: "Database System Concepts", author: "Silberschatz, Korth", isbn: "978-93-392-2194-1", programme: "BCA", copies: 6, shelf: "B-1" },
  { id: "bk-04", title: "Operating System Concepts", author: "Galvin, Silberschatz", isbn: "978-81-265-2051-0", programme: "BCA", copies: 6, shelf: "B-2" },
  { id: "bk-05", title: "Java: The Complete Reference", author: "Herbert Schildt", isbn: "978-93-5316-394-0", programme: "PGDCA", copies: 8, shelf: "C-1" },
  { id: "bk-06", title: "Web Technologies (HTML5/CSS3/JS)", author: "Uttam Roy", isbn: "978-93-8507-514-3", programme: "BCA", copies: 10, shelf: "C-2" },
  { id: "bk-07", title: "Software Engineering: A Practitioner's Approach", author: "Roger Pressman", isbn: "978-93-392-2246-4", programme: "BCA", copies: 5, shelf: "D-1" },
  { id: "bk-08", title: "Computer Networks", author: "Andrew S. Tanenbaum", isbn: "978-93-325-5025-0", programme: "BCA", copies: 5, shelf: "D-2" },
  { id: "bk-09", title: "MS Office 2019 Complete Guide", author: "John Walkenbach", isbn: "978-81-265-7004-6", programme: "DCA", copies: 15, shelf: "E-1" },
  { id: "bk-10", title: "Tally ERP 9 with GST", author: "A. K. Sinha", isbn: "978-93-5296-118-5", programme: "DCA", copies: 10, shelf: "E-2" },
  { id: "bk-11", title: "Python Programming for Beginners", author: "Mark Lutz", isbn: "978-93-5110-753-2", programme: "PGDCA", copies: 8, shelf: "F-1" },
  { id: "bk-12", title: "Mathematics for Computer Science", author: "S. K. Yadav", isbn: "978-81-9002-118-0", programme: "BCA", copies: 7, shelf: "F-2" },
  { id: "bk-13", title: "Communication Skills in English", author: "Meenakshi Raman", isbn: "978-01-9100-070-2", programme: "Common", copies: 12, shelf: "G-1" },
  { id: "bk-14", title: "Digital Electronics & Logic Design", author: "M. Morris Mano", isbn: "978-93-325-4894-4", programme: "BCA", copies: 6, shelf: "G-2" },
];

const EMPTY: LibraryState = { books: SEED_BOOKS, issues: [], added: [] };

const listeners = new Set<() => void>();
let current: LibraryState | null = null;

function normalise(raw: unknown): LibraryState {
  const input = (raw ?? {}) as Partial<LibraryState>;
  const baseById = new Map(SEED_BOOKS.map((book) => [book.id, book]));
  const added = Array.isArray(input.added) ? input.added.map(String) : [];
  const edited = Array.isArray(input.books) ? (input.books as Book[]) : [];

  const books: Book[] = [];
  for (const book of edited) {
    if (!book || typeof book.id !== "string") continue;
    books.push({ ...baseById.get(book.id), ...book } as Book);
  }
  for (const seed of SEED_BOOKS) {
    if (!books.some((book) => book.id === seed.id)) books.push(seed);
  }
  for (const id of added) {
    if (id && !books.some((book) => book.id === id)) {
      const local = edited.find((book) => book.id === id);
      if (local) books.push(local);
    }
  }

  const issues = Array.isArray(input.issues)
    ? (input.issues as IssueRecord[]).filter((row) => row && typeof row.id === "string" && typeof row.bookId === "string")
    : [];

  return { books, issues, added };
}

function read(): LibraryState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    return normalise(JSON.parse(raw));
  } catch {
    return EMPTY;
  }
}

function persist(next: LibraryState): void {
  current = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage blocked — the register still works for this visit */
    }
  }
  listeners.forEach((listener) => listener());
}

function getSnapshot(): LibraryState {
  if (current === null) current = read();
  return current;
}

function getServerSnapshot(): LibraryState {
  return EMPTY;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function resetLibrary(): void {
  persist(EMPTY);
}

/** ₹2 per late day, counted up to the return date (or today). */
export function fineFor(record: IssueRecord, on = today()): number {
  if (record.returnedOn) {
    const late = daysBetween(record.dueOn, record.returnedOn);
    return late > 0 ? late * FINE_PER_DAY : 0;
  }
  const late = daysBetween(record.dueOn, on);
  return late > 0 ? late * FINE_PER_DAY : 0;
}

function daysBetween(from: string, to: string): number {
  const start = new Date(`${from}T00:00:00`).getTime();
  const end = new Date(`${to}T00:00:00`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.floor((end - start) / 86_400_000);
}

export function useLibrary() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const availableCopies = useCallback(
    (bookId: string) =>
      state.books.find((book) => book.id === bookId)?.copies ?? 0,
    [state.books],
  );

  const issuedFor = useCallback(
    (bookId: string) => state.issues.filter((row) => row.bookId === bookId && !row.returnedOn),
    [state.issues],
  );

  const addBook = useCallback((input: Omit<Book, "id">) => {
    const snapshot = getSnapshot();
    const book: Book = { ...input, id: `bk-${Date.now().toString(36)}` };
    persist({ ...snapshot, books: [...snapshot.books, book], added: [...snapshot.added, book.id] });
    return book;
  }, []);

  const updateBook = useCallback((record: Book) => {
    const snapshot = getSnapshot();
    const exists = snapshot.books.some((book) => book.id === record.id);
    persist({
      ...snapshot,
      books: exists
        ? snapshot.books.map((book) => (book.id === record.id ? record : book))
        : [...snapshot.books, record],
    });
  }, []);

  const removeBook = useCallback((id: string) => {
    const snapshot = getSnapshot();
    persist({
      books: snapshot.books.filter((book) => book.id !== id),
      issues: snapshot.issues.filter((row) => row.bookId !== id),
      added: snapshot.added.filter((bookId) => bookId !== id),
    });
  }, []);

  const issueBook = useCallback(
    ({
      bookId,
      memberName,
      roll,
      studentId,
      days = 14,
    }: {
      bookId: string;
      memberName: string;
      roll: string;
      studentId?: string;
      days?: number;
    }) => {
      const snapshot = getSnapshot();
      const book = snapshot.books.find((item) => item.id === bookId);
      if (!book) return null;
      const onLoan = snapshot.issues.filter((row) => row.bookId === bookId && !row.returnedOn);
      if (onLoan.length >= book.copies) return null;
      const issuedOn = today();
      const record: IssueRecord = {
        id: `iss-${Date.now().toString(36)}`,
        bookId,
        bookTitle: book.title,
        memberName: memberName.trim(),
        roll: roll.trim().toUpperCase(),
        studentId,
        issuedOn,
        dueOn: addDays(issuedOn, days),
      };
      persist({ ...snapshot, issues: [record, ...snapshot.issues] });
      return record;
    },
    [],
  );

  const returnBook = useCallback((id: string, remarks?: string) => {
    const snapshot = getSnapshot();
    persist({
      ...snapshot,
      issues: snapshot.issues.map((row) =>
        row.id === id
          ? { ...row, returnedOn: today(), remarks: remarks?.trim() || row.remarks }
          : row,
      ),
    });
  }, []);

  const counts = useMemo(() => {
    const onLoan = state.issues.filter((row) => !row.returnedOn);
    const overdue = onLoan.filter((row) => fineFor(row) > 0);
    return {
      titles: state.books.length,
      copies: state.books.reduce((sum, book) => sum + book.copies, 0),
      issued: onLoan.length,
      overdue: overdue.length,
      fine: overdue.reduce((sum, row) => sum + fineFor(row), 0),
    };
  }, [state.books, state.issues]);

  return {
    books: state.books,
    issues: state.issues,
    counts,
    availableCopies,
    issuedFor,
    addBook,
    updateBook,
    removeBook,
    issueBook,
    returnBook,
  };
}
