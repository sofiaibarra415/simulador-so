import { useEffect, useRef } from "react";
import { CAST } from "@/sim/cast";
import type { Program, Snapshot } from "@/sim/engine";
import { Character } from "./Character";

/** One row per program and one column per tick, drawn as time goes by. */
export function Gantt({
  snapshots,
  tick,
  columns,
  programs,
}: {
  snapshots: Snapshot[];
  tick: number;
  /** Shared by the two machines, so their charts can be compared. */
  columns: number;
  programs: Program[];
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const now = useRef<HTMLTableCellElement>(null);

  // Keeps the current tick in view, without moving the page.
  useEffect(() => {
    const box = scroller.current;
    const cell = now.current;
    if (box && cell) box.scrollLeft = cell.offsetLeft - box.clientWidth * 0.7;
  }, [tick]);

  return (
    <div ref={scroller} className="relative overflow-x-auto pb-2" tabIndex={0} role="region" aria-label="Diagrama de Gantt">
      <table className="border-separate border-spacing-x-0 border-spacing-y-1 text-center text-xs tabular-nums">
        <thead>
          <tr>
            <th className="sticky left-0 z-10 bg-cream pr-2 text-left font-semibold">Tick</th>
            {Array.from({ length: columns }, (_, column) => (
              <th
                key={column}
                ref={column === Math.min(tick, columns - 1) ? now : undefined}
                className={`h-5 min-w-6 font-semibold ${column === tick ? "bg-ink text-milk" : ""}`}
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {programs.map(({ steps }, program) => (
            <tr key={program}>
              <th className="sticky left-0 z-10 bg-cream pr-2">
                <Character program={program} className="w-7" />
              </th>
              {Array.from({ length: columns }, (_, column) => (
                <td key={column} className="p-0">
                  {column <= tick && wasRejected(snapshots[column], program) && (
                    <span className="block w-0 whitespace-nowrap pl-1 font-semibold">No entró en la memoria</span>
                  )}
                  {column <= tick && (
                    <Cell
                      program={program}
                      process={snapshots[column]?.processes.find((process) => process.program === program)}
                      size={steps.length}
                    />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function wasRejected(snapshot: Snapshot | undefined, program: number) {
  return snapshot?.events.some((event) => event.type === "rejected" && event.program === program);
}

function Cell({
  program,
  process,
  size,
}: {
  program: number;
  process: Snapshot["processes"][number] | undefined;
  size: number;
}) {
  const { color, text } = CAST[program];
  switch (process?.state) {
    case "running":
      return (
        <div className="grid h-7 place-items-center font-bold" style={{ background: color, color: text }}>
          {size - process.pc}
        </div>
      );
    case "ready":
      return <div className="waiting-lines h-7" style={{ color }} title="Esperando la CPU" />;
    case "waiting":
      return (
        <div className="grid h-7 place-items-center border-y-3 font-semibold" style={{ borderColor: color }}>
          IO
        </div>
      );
    default:
      return null;
  }
}
