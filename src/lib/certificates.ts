"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { INSTITUTION } from "./data";

/**
 * Certificates issued to alumni (transfer, character, migration, bonafide).
 *
 * Nothing is thrown away: every certificate keeps its serial number, the
 * session it was issued in and the student it belongs to, so the office can
 * reprint a duplicate from the alumni register at any time.
 */

export const CERTIFICATE_TYPES = ["Transfer", "Character", "Migration", "Bonafide"] as const;
export type CertificateType = (typeof CERTIFICATE_TYPES)[number];

export interface CertificateRecord {
  id: string;
  serial: string;
  type: CertificateType;
  studentId: string;
  studentName: string;
  roll: string;
  programme: string;
  /** Session the student left in. */
  passOutSession: string;
  /** Session the certificate was issued in. */
  issueSession: string;
  issuedOn: string;
  purpose?: string;
  issuedBy: string;
}

interface CertificateState {
  records: CertificateRecord[];
}

const STORAGE_KEY = "esg.certificates.v1";
const EMPTY: CertificateState = { records: [] };
const listeners = new Set<() => void>();
let current: CertificateState | null = null;

const PREFIX: Record<CertificateType, string> = {
  Transfer: "TC",
  Character: "CC",
  Migration: "MC",
  Bonafide: "BC",
};

function normalise(raw: unknown): CertificateState {
  const input = (raw ?? {}) as Partial<CertificateState>;
  const records = Array.isArray(input.records)
    ? (input.records as CertificateRecord[]).filter(
        (item) => item && typeof item.id === "string" && typeof item.serial === "string",
      )
    : [];
  return { records };
}

function read(): CertificateState {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    return normalise(JSON.parse(raw));
  } catch {
    return EMPTY;
  }
}

function persist(next: CertificateState): void {
  current = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage blocked — issued certificates stay for this visit */
    }
  }
  listeners.forEach((listener) => listener());
}

function getSnapshot(): CertificateState {
  if (current === null) current = read();
  return current;
}

function getServerSnapshot(): CertificateState {
  return EMPTY;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** GIG/TC/2026-27/001 — next free number for that type + session. */
export function nextSerial(type: CertificateType, session: string): string {
  const issued = getSnapshot().records.filter(
    (record) => record.type === type && record.issueSession === session,
  ).length;
  const seq = String(issued + 1).padStart(3, "0");
  return `GIG/${PREFIX[type]}/${session.replace(/[–-]/g, "-")}/${seq}`;
}

/** Record a certificate. Returns the stored entry (with its serial number). */
export function issueCertificate({
  type,
  studentId,
  studentName,
  roll,
  programme,
  passOutSession,
  issueSession,
  purpose,
  issuedBy = INSTITUTION.principal,
}: Omit<CertificateRecord, "id" | "serial" | "issuedOn"> & { issuedBy?: string }): CertificateRecord {
  const record: CertificateRecord = {
    id: `cert-${Date.now().toString(36)}`,
    serial: nextSerial(type, issueSession),
    type,
    studentId,
    studentName,
    roll,
    programme,
    passOutSession,
    issueSession,
    issuedOn: new Date().toISOString().slice(0, 10),
    purpose: purpose?.trim() || undefined,
    issuedBy,
  };
  const snapshot = getSnapshot();
  persist({ records: [record, ...snapshot.records] });
  return record;
}

/** Clear the certificate register. */
export function resetCertificates(): void {
  persist(EMPTY);
}

export function revokeCertificate(id: string): void {
  const snapshot = getSnapshot();
  persist({ records: snapshot.records.filter((record) => record.id !== id) });
}

export function useCertificates() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const forStudent = useCallback(
    (studentId: string) => state.records.filter((record) => record.studentId === studentId),
    [state.records],
  );

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const record of state.records) {
      map.set(record.studentId, (map.get(record.studentId) ?? 0) + 1);
    }
    return map;
  }, [state.records]);

  return { records: state.records, forStudent, counts, issue: issueCertificate, revoke: revokeCertificate };
}
