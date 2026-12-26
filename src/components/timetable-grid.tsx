import { DAYS } from "@/lib/timetable";
import type { TimetableRow } from "@/lib/types";
import { Badge } from "./ui";

export function TimetableGrid({ rows }: { rows: TimetableRow[] }) {
  if (rows.length === 0) {
    return (
      <p className="rounded border border-dashed border-line bg-page px-3 py-6 text-center text-sm text-muted">
        Time table not published for this class yet.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-line bg-page">
            <th className="w-32 px-3 py-2 text-left text-xs font-semibold tracking-wide text-navy uppercase">
              Period
            </th>
            {DAYS.map((day) => (
              <th
                key={day}
                className="px-3 py-2 text-left text-xs font-semibold tracking-wide text-navy uppercase"
              >
                {day}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) =>
            row.isBreak ? (
              <tr key={row.label} className="border-b border-line bg-page/70">
                <td colSpan={DAYS.length + 1} className="px-3 py-1.5">
                  <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">
                    {row.label} · {row.time}
                  </span>
                </td>
              </tr>
            ) : (
              <tr key={row.label} className="border-b border-line last:border-0">
                <th scope="row" className="border-r border-line bg-page/40 px-3 py-2 text-left align-top">
                  <span className="block text-xs font-semibold text-ink">{row.label}</span>
                  <span className="block text-[11px] text-muted">{row.time}</span>
                </th>
                {row.cells.map((cell, index) => (
                  <td key={index} className="px-2 py-2 align-top">
                    {cell ? (
                      <div
                        className={`rounded border px-2 py-1.5 ${
                          cell.kind === "Lab"
                            ? "border-saffron/40 bg-saffron/5"
                            : "border-line bg-surface"
                        }`}
                      >
                        <p className="text-xs leading-4 font-semibold text-ink">{cell.subject}</p>
                        <p className="mt-0.5 text-[11px] text-muted">{cell.faculty}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-1">
                          <span className="font-mono text-[10px] text-muted">{cell.room}</span>
                          {cell.kind === "Lab" ? (
                            <Badge tone="warning">Lab</Badge>
                          ) : null}
                        </div>
                      </div>
                    ) : (
                      <span className="block px-2 py-1.5 text-center text-xs text-muted">—</span>
                    )}
                  </td>
                ))}
              </tr>
            ),
          )}
        </tbody>
      </table>
    </div>
  );
}
