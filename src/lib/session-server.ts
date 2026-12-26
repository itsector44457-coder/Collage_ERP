import { cookies } from "next/headers";
import { INSTITUTION } from "./data";

/**
 * Same name as `ACADEMIC_SESSION_COOKIE` in `academic.ts` (a client module, so
 * cannot be imported here). The promotion console writes it, the server reads it.
 */
const ACADEMIC_SESSION_COOKIE = "esg_academic_session";

export interface LiveSession {
  /** e.g. "2026–27" */
  label: string;
  /** e.g. "Odd Semester 2026–27" — the label printed on documents. */
  term: string;
  /** e.g. "2027–28" */
  next: string;
}

function nextLabel(label: string): string {
  const match = label.match(/(\d{4})\s*[–-]\s*(\d{2,4})/);
  if (!match) return label;
  return `${Number(match[1]) + 1}–${String(Number(match[2]) + 1).slice(-2)}`;
}

/**
 * Session label for server components.
 *
 * The promotion console stores the session in localStorage and mirrors it into
 * a cookie, so a server page can print the live academic year instead of the
 * seeded one. Falls back to the seeded session when nothing has been promoted.
 */
export async function getLiveSession(): Promise<LiveSession> {
  let label = INSTITUTION.academicYear;
  try {
    const store = await cookies();
    const raw = store.get(ACADEMIC_SESSION_COOKIE)?.value;
    if (raw) label = decodeURIComponent(raw);
  } catch {
    /* no request context — use the seeded session */
  }
  return { label, term: `${INSTITUTION.term} ${label}`, next: nextLabel(label) };
}
