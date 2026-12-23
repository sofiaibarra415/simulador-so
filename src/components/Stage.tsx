import { LayoutGroup, motion } from "motion/react";
import { useId } from "react";
import { PRINTER_TICKS, type Snapshot } from "@/sim/engine";
import { Character, type Mood } from "./Character";

/** The computer as a collage: each poster is a place where a program can be. */
export function Stage({ snapshot }: { snapshot: Snapshot }) {
  const group = useId();
  const { ready, running, printing, printerQueue, processes } = snapshot;
  const done = processes.filter((process) => process.state === "terminated");

  // Same layoutId in every place, so it travels instead of jumping.
  const actor = (program: number, mood: Mood, size: string) => (
    <motion.div
      key={program}
      layoutId={`${group}-${program}`}
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
      className={`relative z-10 shrink-0 ${size}`}
    >
      <Character
        program={program}
        mood={mood}
        className="w-full shadow-[0_0_0_3px_var(--color-milk)]"
      />
    </motion.div>
  );

  return (
    <LayoutGroup id={group}>
      <div className="grid h-64 grid-cols-3 grid-rows-2 gap-2">
        <Poster title="Cola" paper="paper-stripes-olive" className="row-span-2">
          {ready.map((program) => actor(program, "asleep", "w-11 sm:w-16"))}
        </Poster>

        <Poster title="CPU" paper="paper-checks" className="row-span-2">
          {running === null ? (
            <Empty>Libre</Empty>
          ) : (
            <div className="w-[88%] max-w-40 animate-working">{actor(running, "awake", "w-full")}</div>
          )}
        </Poster>

        <Poster title="Impresora" paper="paper-stripes-orange">
          {printing && (
            <div className="flex flex-col items-center gap-1.5">
              {actor(printing.program, "awake", "w-10 sm:w-14")}
              <div
                className="flex gap-1"
                role="img"
                aria-label={`${printing.done} de ${PRINTER_TICKS} ticks impresos`}
              >
                {Array.from({ length: PRINTER_TICKS }, (_, index) => (
                  <span
                    key={index}
                    className={`h-2 w-3 rounded-sm sm:w-4 ${index < printing.done ? "bg-ink" : "bg-milk"}`}
                  />
                ))}
              </div>
            </div>
          )}
          {printerQueue.map((program) => actor(program, "asleep", "w-7 sm:w-10"))}
        </Poster>

        <Poster title="Listo" paper="paper-dots">
          {done.map(({ program }) => actor(program, "happy", "w-7 sm:w-11"))}
        </Poster>
      </div>
    </LayoutGroup>
  );
}

function Poster({
  title,
  paper,
  className = "",
  children,
}: {
  title: string;
  paper: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`${paper} ${className} flex min-w-0 flex-col p-2`}>
      <h3 className="w-fit bg-cream px-2 py-0.5 font-display text-xs uppercase leading-tight sm:text-base">
        {title}
      </h3>
      <div className="flex min-h-0 flex-1 flex-wrap content-center items-center justify-center gap-2">
        {children}
      </div>
    </section>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="bg-cream px-3 py-1 text-sm font-semibold">{children}</p>;
}
