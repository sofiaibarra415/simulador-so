import { CAST } from "@/sim/cast";
import { FRAME_COUNT, FRAME_SIZE, type Program, type Snapshot } from "@/sim/engine";

/** The physical memory: 8 frames of 4 cells, painted with the color of who uses them. */
export function Memory({ snapshot, programs }: { snapshot: Snapshot; programs: Program[] }) {
  const inUse = new Map<number, { program: number; page: number }>();
  let current: { page: number; frame: number; offset: number } | null = null;

  for (const { program, state, pc, pageTable } of snapshot.processes) {
    if (state === "terminated") continue;
    pageTable.forEach((frame, page) => inUse.set(frame, { program, page }));
    if (state === "running") {
      const page = Math.floor(pc / FRAME_SIZE);
      current = { page, frame: pageTable[page], offset: pc % FRAME_SIZE };
    }
  }

  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="font-display text-base uppercase">Memoria</h3>
        <p className="text-sm">
          {current
            ? `La CPU lee la página ${current.page}, que está en el frame ${current.frame}.`
            : `${snapshot.freeFrames.length} de ${FRAME_COUNT} frames libres.`}
        </p>
      </div>
      <ol className="mt-2 grid grid-cols-4 gap-x-2 gap-y-1 sm:grid-cols-8">
        {Array.from({ length: FRAME_COUNT }, (_, frame) => {
          const owner = inUse.get(frame);
          return (
            <li key={frame} className="text-xs tabular-nums">
              <div className="grid grid-cols-4 overflow-hidden rounded-md bg-ink/10">
                {Array.from({ length: FRAME_SIZE }, (_, offset) => {
                  const reading = current?.frame === frame && current.offset === offset;
                  return (
                    <span
                      key={offset}
                      className="grid h-7 place-items-center font-semibold transition-colors duration-300"
                      style={
                        owner && {
                          background: reading ? "var(--color-ink)" : CAST[owner.program].color,
                          color: reading ? "var(--color-milk)" : CAST[owner.program].text,
                        }
                      }
                    >
                      {owner && letterAt(programs[owner.program], owner.page * FRAME_SIZE + offset)}
                    </span>
                  );
                })}
              </div>
              <span className="mt-0.5 block text-center">
                {owner ? `${frame}: pág. ${owner.page}` : `${frame}: libre`}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** C uses the CPU, I asks for the printer, E ends the program. */
function letterAt({ steps }: Program, address: number) {
  if (address < steps.length) return steps[address] === "IO" ? "I" : "C";
  return address === steps.length ? "E" : "";
}
