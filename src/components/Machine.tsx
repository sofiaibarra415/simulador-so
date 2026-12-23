import { metricsAt, type Program, type SchedulerId, type Snapshot } from "@/sim/engine";
import { narrate } from "@/sim/narrate";
import { SCHEDULERS } from "@/sim/schedulers";
import { Gantt } from "./Gantt";
import { Memory } from "./Memory";
import { Stage } from "./Stage";

export const formatNumber = (value: number) =>
  value.toLocaleString("es-AR", { maximumFractionDigits: 1 });

/** One computer, with its own scheduler. */
export function Machine({
  label,
  scheduler,
  onScheduler,
  snapshots,
  tick,
  columns,
  programs,
}: {
  label: string;
  scheduler: SchedulerId;
  onScheduler: (scheduler: SchedulerId) => void;
  snapshots: Snapshot[];
  tick: number;
  columns: number;
  programs: Program[];
}) {
  const lastTick = snapshots.length - 1;
  const snapshot = snapshots[Math.min(tick, lastTick)];
  const finished = tick >= lastTick;
  const { averageWait, cpuUse } = metricsAt(snapshots, tick);

  return (
    <article className="min-w-0 space-y-3">
      <header>
        <label className="block">
          <span className="text-sm font-semibold">{label}: ¿cómo reparte la CPU?</span>
          <select
            value={scheduler}
            onChange={(event) => onScheduler(event.target.value as SchedulerId)}
            className="mt-1 block w-full cursor-pointer border-b-3 border-ink bg-transparent py-1 font-display text-lg sm:text-xl"
          >
            {Object.entries(SCHEDULERS).map(([id, { name }]) => (
              <option key={id} value={id} className="bg-cream font-sans text-base">
                {name}
              </option>
            ))}
          </select>
        </label>
        <p className="mt-2 text-sm sm:min-h-10 xl:min-h-5">{SCHEDULERS[scheduler].rule}</p>
      </header>

      <Stage snapshot={snapshot} />

      <p className="min-h-14 text-lg font-semibold leading-snug">
        {tick > lastTick ? `Terminaron todos en el tick ${lastTick}.` : narrate(snapshot).join(" ")}
      </p>

      <dl className="flex flex-wrap gap-x-8 gap-y-2">
        <Metric name="Espera promedio" value={`${formatNumber(averageWait)} ticks`} />
        <Metric name="Uso de la CPU" value={`${Math.round(cpuUse * 100)}%`} />
        <Metric name="Terminó" value={finished ? `Tick ${lastTick}` : "Todavía no"} />
      </dl>

      <Memory snapshot={snapshot} programs={programs} />
      <Gantt snapshots={snapshots} tick={tick} columns={columns} programs={programs} />
    </article>
  );
}

function Metric({ name, value }: { name: string; value: string }) {
  return (
    <div>
      <dt className="text-sm">{name}</dt>
      <dd className="font-display text-xl tabular-nums">{value}</dd>
    </div>
  );
}
