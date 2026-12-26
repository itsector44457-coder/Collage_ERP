"use client";

import { allottedRoomFor, useRooms } from "@/lib/rooms";

/**
 * Shows the lab allotted to a section on Labs & Classrooms, falling back to the
 * room recorded on the class when nothing has been allotted yet.
 */
export function AllottedRoom({ classId, fallback }: { classId?: string; fallback: string }) {
  const { rooms } = useRooms();
  if (!classId) return <>{fallback}</>;
  return <>{allottedRoomFor(rooms, classId, "lab") ?? fallback}</>;
}
