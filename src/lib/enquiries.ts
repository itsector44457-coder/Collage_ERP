"use client";

/**
 * Admission enquiries submitted from the public website.
 *
 * Demo-only: they live in this browser's localStorage so the principal can see
 * the enquiry instantly in the ERP without a database.
 */

import { useSyncExternalStore } from "react";

export interface EnquiryDocument {
  name: string;
  type: string;
  size: number;
  /** Base64 data URL kept in localStorage for the demo. */
  dataUrl: string;
}

export const ENQUIRY_STATUSES = ["New", "Contacted", "Admitted", "Closed"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export interface Enquiry {
  id: string;
  reference: string;
  name: string;
  email: string;
  phone: string;
  programme: string;
  entryYear: string;
  message: string;
  createdAt: string;
  documents: EnquiryDocument[];
  /** Admission follow-up: New → Contacted → Admitted / Closed. */
  status: EnquiryStatus;
  /** Set when the enquiry was converted into a student record. */
  studentId?: string;
  /** Admission note written by the office. */
  note?: string;
  updatedAt?: string;
}

export interface EnquiryInput {
  name: string;
  email: string;
  phone: string;
  programme: string;
  entryYear: string;
  message: string;
  documents?: EnquiryDocument[];
}

const STORAGE_KEY = "esg.enquiries.v1";
const EMPTY: Enquiry[] = [];

let current: Enquiry[] | null = null;
const listeners = new Set<() => void>();

function normalise(raw: unknown): Enquiry[] {
  if (!Array.isArray(raw)) return EMPTY;
  return raw
    .filter((row): row is Enquiry => Boolean(row) && typeof row === "object")
    .map((row) => ({
      id: String(row.id ?? ""),
      reference: String(row.reference ?? ""),
      name: String(row.name ?? ""),
      email: String(row.email ?? ""),
      phone: String(row.phone ?? ""),
      programme: String(row.programme ?? ""),
      entryYear: String(row.entryYear ?? ""),
      message: String(row.message ?? ""),
      createdAt: String(row.createdAt ?? ""),
      status: ENQUIRY_STATUSES.includes(row.status as EnquiryStatus)
        ? (row.status as EnquiryStatus)
        : "New",
      studentId: typeof row.studentId === "string" ? row.studentId : undefined,
      note: typeof row.note === "string" ? row.note : undefined,
      updatedAt: typeof row.updatedAt === "string" ? row.updatedAt : undefined,
      documents: Array.isArray(row.documents)
        ? (row.documents as EnquiryDocument[])
            .filter((document) => Boolean(document) && typeof document === "object")
            .map((document) => ({
              name: String(document.name ?? "document"),
              type: String(document.type ?? ""),
              size: Number(document.size) || 0,
              dataUrl: String(document.dataUrl ?? ""),
            }))
        : [],
    }));
}

function read(): Enquiry[] {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    return normalise(JSON.parse(raw));
  } catch {
    return EMPTY;
  }
}

function persist(next: Enquiry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable — the form still confirms the enquiry in memory */
  }
}

function commit(next: Enquiry[]): void {
  current = next;
  persist(next);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getEnquiriesSnapshot(): Enquiry[] {
  if (!current) current = read();
  return current;
}

export function getEnquiriesServerSnapshot(): Enquiry[] {
  return EMPTY;
}

export function useEnquiries(): Enquiry[] {
  return useSyncExternalStore(subscribe, getEnquiriesSnapshot, getEnquiriesServerSnapshot);
}

export function addEnquiry(input: EnquiryInput): Enquiry {
  const list = getEnquiriesSnapshot();
  const year = Number(input.entryYear) || new Date().getFullYear();
  const serial = list.filter((row) => row.reference.startsWith(`ENQ-${year}-`)).length + 1;
  const enquiry: Enquiry = {
    id: `enq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    reference: `ENQ-${year}-${String(serial).padStart(3, "0")}`,
    name: input.name.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    programme: input.programme,
    entryYear: String(year),
    message: input.message.trim(),
    createdAt: new Date().toISOString(),
    documents: input.documents ?? [],
    status: "New",
    updatedAt: new Date().toISOString(),
  };
  commit([enquiry, ...list]);
  return enquiry;
}

/** Move an enquiry along the admission pipeline (or attach the admitted student). */
export function updateEnquiry(
  id: string,
  patch: Partial<Pick<Enquiry, "status" | "studentId" | "note">>,
): void {
  commit(
    getEnquiriesSnapshot().map((row) =>
      row.id === id
        ? { ...row, ...patch, updatedAt: new Date().toISOString() }
        : row,
    ),
  );
}

export function deleteEnquiry(id: string): void {
  commit(getEnquiriesSnapshot().filter((row) => row.id !== id));
}

export function clearEnquiries(): void {
  commit([]);
}
