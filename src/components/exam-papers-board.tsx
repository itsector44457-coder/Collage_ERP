"use client";

import { useMemo } from "react";
import { Badge, DataTable, SectionCard } from "@/components/ui";
import { useSubjects } from "@/lib/records";
import type { Subject } from "@/lib/types";

export interface ExamRef {
  id: string;
  title: string;
  type: string;
  deptId: string;
  deptCode: string;
  year: number;
  startDate: string;
  endDate: string;
}

interface Paper {
  code: string;
  name: string;
  credits: number;
  faculty: string;
  date: string;
  day: string;
  time: string;
  isNew: boolean;
}

const SLOTS = ["09:30 – 12:30", "14:00 – 17:00"];

function buildPapers(exam: ExamRef, subjects: Subject[]): Paper[] {
  const forExam = subjects.filter(
    (subject) => subject.deptId === exam.deptId && subject.year === exam.year,
  );
  if (forExam.length === 0) return [];

  const papers: Paper[] = [];
  const cursor = new Date(`${exam.startDate}T09:00:00`);
  let guard = 0;

  while (papers.length < forExam.length && guard < 90) {
    guard += 1;
    if (cursor.getDay() !== 0) {
      const subject = forExam[papers.length];
      papers.push({
        code: subject.code,
        name: subject.name,
        credits: subject.credits,
        faculty: subject.facultyName,
        date: cursor.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
        day: cursor.toLocaleDateString("en-IN", { weekday: "short" }),
        time: SLOTS[papers.length % 2],
        isNew: subject.id.startsWith("local-"),
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return papers;
}

/**
 * Paper-wise dates for each examination. Subjects added on Courses & Subjects are
 * scheduled automatically here (marked "New") without touching the exam records.
 */
export function ExamPapersBoard({
  exams,
  baseSubjects,
}: {
  exams: ExamRef[];
  baseSubjects: Subject[];
}) {
  const subjects = useSubjects(baseSubjects);

  const boards = useMemo(
    () =>
      exams.map((exam) => ({
        exam,
        papers: buildPapers(exam, subjects),
      })),
    [exams, subjects],
  );

  if (boards.length === 0) {
    return (
      <SectionCard title="Paper-wise dates" description="No examination matches the filters">
        <p className="text-sm text-muted">Change the programme or type filter to see the schedule.</p>
      </SectionCard>
    );
  }

  return (
    <div className="space-y-4">
      {boards.map(({ exam, papers }) => {
        const added = papers.filter((paper) => paper.isNew).length;
        return (
          <SectionCard
            key={exam.id}
            title={`${exam.deptCode} · ${exam.type}`}
            description={`${papers.length} papers · ${exam.title}`}
            action={
              added > 0 ? (
                <Badge tone="info">
                  {added} newly added subject{added > 1 ? "s" : ""}
                </Badge>
              ) : undefined
            }
            bodyClassName="px-0 py-0"
          >
            <DataTable
              columns={[
                { label: "Date" },
                { label: "Day" },
                { label: "Time" },
                { label: "Code" },
                { label: "Paper" },
                { label: "Credits", align: "center" },
                { label: "Invigilator" },
              ]}
              rows={papers.map((paper) => [
                <span key={`${paper.code}-date`} className="whitespace-nowrap font-medium text-ink">
                  {paper.date}
                </span>,
                paper.day,
                <span key={`${paper.code}-time`} className="whitespace-nowrap font-mono text-xs text-muted">
                  {paper.time}
                </span>,
                <span key={`${paper.code}-code`} className="font-mono text-xs">
                  {paper.code}
                </span>,
                <span key={`${paper.code}-name`} className="flex flex-wrap items-center gap-1.5">
                  {paper.name}
                  {paper.isNew ? <Badge tone="info">New</Badge> : null}
                </span>,
                paper.credits,
                <span key={`${paper.code}-fac`} className="text-xs text-muted">
                  {paper.faculty}
                </span>,
              ])}
              empty="No subject is mapped to this programme and year yet."
              footer={
                <span>
                  Dates run from the exam start date, skipping Sundays · two papers per day ·
                  subjects added on Courses &amp; Subjects are picked up automatically
                </span>
              }
            />
          </SectionCard>
        );
      })}
    </div>
  );
}
