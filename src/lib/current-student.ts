import { requireRole } from "./auth";
import { getStudent, STUDENTS } from "./data";
import type { Session, Student } from "./types";

export async function currentStudent(): Promise<{ session: Session; student: Student }> {
  const session = await requireRole("student");
  const student = getStudent(session.id) ?? STUDENTS[0];
  return { session, student };
}
