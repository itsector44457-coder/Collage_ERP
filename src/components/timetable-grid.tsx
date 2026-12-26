import { DAYS, PERIODS } from "@/lib/timetable";
import type { TimetableCell, TimetableRow } from "@/lib/types";
import { Badge } from "./ui";

export function TimetableGrid({
  rows,
  onEdit,
  editedSlots,
}: {
  rows: TimetableRow[];
  /** When provided every period becomes clickable for editing. */
  onEdit?: (day: number, period: number, cell: TimetableCell | null) => void;
  editedSlots?: Set<string>;
}) {
  if (rows.length === 0) {
    return (
      <p className="rounded border border-dashed border-line bg-page px-3 py-6 text-center text-sm text-muted">
        Time table not published for this class yet.
      </p>
    );
  }

  const editable = Boolean(onEdit);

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
          {rows.map((row, rowIndex) =>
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
                {row.cells.map((cell, index) => {
                  const period = PERIODS[rowIndex]?.period ?? 0;
                  const edited = editedSlots?.has(`${index}:${period}`) ?? false;
                  const content = cell ? (
                    <div
                      className={`rounded border px-2 py-1.5 text-left ${
                        cell.kind === "Lab"
                          ? "border-saffron/40 bg-saffron/5"
                          : "border-line bg-surface"
                      } ${editable ? "hover:border-navy/50 hover:bg-page" : ""}`}
                    >
                      <p className="text-xs leading-4 font-semibold text-ink">{cell.subject}</p>
                      <p className="mt-0.5 text-[11px] text-muted">{cell.faculty}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-1">
                        <span className="font-mono text-[10px] text-muted">{cell.room}</span>
                        {cell.kind === "Lab" ? <Badge tone="warning">Lab</Badge> : null}
                        {edited ? <Badge tone="info">Edited</Badge> : null}
                      </div>
                    </div>
                  ) : (
                    <span
                      className={`block px-2 py-1.5 text-center text-xs ${
                        editable
                          ? "rounded border border-dashed border-line text-muted hover:border-navy/50 hover:text-navy"
                          : "text-muted"
                      }`}
                    >
                      {editable ? "+ Add period" : "—"}
                    </span>
                  );

                  return (
                    <td key={index} className="px-2 py-2 align-top">
                      {editable ? (
                        <button
                          type="button"
                          onClick={() => onEdit?.(index, period, cell)}
                          className="block w-full cursor-pointer"
                          aria-label={`Edit ${DAYS[index]} ${row.label}`}
                        >
                          {content}
                        </button>
                      ) : (
                        content
                      )}
                    </td>
                  );
                })}
              </tr>
            ),
          )}
        </tbody>
      </table>
    </div>
  );
}
