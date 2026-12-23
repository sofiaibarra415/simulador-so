"use client";

import { MotionConfig } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { metricsAt, simulate, type Program, type SchedulerId } from "@/sim/engine";
import { PRESETS } from "@/sim/presets";
import { SCHEDULERS } from "@/sim/schedulers";
import { formatNumber, Machine } from "./Machine";
import { Choice, ProgramEditor } from "./ProgramEditor";

const SPEEDS = [
  { name: "Lenta", delay: 1600 },
  { name: "Normal", delay: 900 },
  { name: "Rápida", delay: 350 },
];

type Setup = { programs: Program[]; machines: [SchedulerId, SchedulerId]; quantum: number };

export function Simulator() {
  const [setup, setSetup] = useState<Setup>(PRESETS[0]);
  /** Null once the programs are edited by hand. */
  const [preset, setPreset] = useState<number | null>(0);
  const [comparing, setComparing] = useState(true);
  const [tick, setTick] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [delay, setDelay] = useState(SPEEDS[1].delay);

  const { programs, machines, quantum } = setup;
  const runs = useMemo(
    () => machines.map((scheduler) => simulate({ programs, scheduler, quantum })),
    [programs, machines, quantum],
  );
  const visible = comparing ? runs : runs.slice(0, 1);
  const columns = Math.max(...visible.map((run) => run.length));
  const lastTick = columns - 1;
  const running = playing && tick < lastTick;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setTick((value) => value + 1), delay);
    return () => clearInterval(timer);
  }, [running, delay]);

  function change(next: Partial<Setup>) {
    setSetup((value) => ({ ...value, ...next }));
    setTick(0);
    setPlaying(false);
  }

  function goTo(next: number) {
    setTick(Math.min(lastTick, Math.max(0, next)));
    setPlaying(false);
  }

  function togglePlay() {
    if (tick >= lastTick) setTick(0);
    setPlaying(!running);
  }

  function toggleComparing() {
    setComparing(!comparing);
    // The other machine may finish earlier than the current tick.
    if (comparing) setTick(Math.min(tick, runs[0].length - 1));
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-wrap items-end gap-x-3 gap-y-3" role="group" aria-label="Situaciones de ejemplo">
        {PRESETS.map(({ name }, index) => (
          <button
            key={name}
            type="button"
            aria-pressed={preset === index}
            onClick={() => {
              setPreset(index);
              change(PRESETS[index]);
            }}
            className="rounded-full border-2 border-ink px-4 py-1.5 font-semibold transition-colors hover:bg-pink aria-pressed:bg-red aria-pressed:text-milk"
          >
            {name}
          </button>
        ))}
      </div>
      <p className="mt-3 min-h-12 max-w-2xl sm:min-h-6">
        {preset === null ? "Tus propios programas, tal como los armaste." : PRESETS[preset].hint}
      </p>

      <div className={`mt-8 grid gap-x-12 gap-y-16 ${comparing ? "lg:grid-cols-2" : "mx-auto max-w-4xl"}`}>
        {visible.map((snapshots, index) => (
          <Machine
            key={index}
            label={comparing ? `Computadora ${index + 1}` : "La computadora"}
            scheduler={machines[index]}
            onScheduler={(scheduler) =>
              change({ machines: index === 0 ? [scheduler, machines[1]] : [machines[0], scheduler] })
            }
            snapshots={snapshots}
            tick={tick}
            columns={columns}
            programs={programs}
          />
        ))}
      </div>

      <p className="mt-6 text-sm">
        En el diagrama, el número son las instrucciones que le quedan, las rayitas son tiempo de espera
        en la cola e IO es tiempo en la impresora. En la memoria, C es usar la CPU, I pedir la impresora
        y E terminar.
      </p>

      {comparing && tick >= lastTick && (
        <p className="mt-10 max-w-4xl font-display text-2xl leading-snug text-red sm:text-3xl">
          {verdict(machines, runs.map((run) => metricsAt(run, run.length - 1).averageWait))}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-end gap-6">
        <button
          type="button"
          onClick={toggleComparing}
          className="rounded-full border-2 border-ink px-4 py-1.5 font-semibold transition-colors hover:bg-ink hover:text-milk"
        >
          {comparing ? "Ver una sola computadora" : "Comparar dos computadoras"}
        </button>
        {machines.slice(0, visible.length).includes("round-robin") && (
          <Choice
            label="Ticks por turno (quantum)"
            value={quantum}
            options={[1, 2, 3, 4, 5, 6]}
            onChange={(value) => change({ quantum: value })}
          />
        )}
      </div>

      <ProgramEditor
        programs={programs}
        onChange={(next) => {
          setPreset(null);
          change({ programs: next });
        }}
      />

      <div className="fixed inset-x-0 bottom-0 z-30 bg-ink text-milk">
        <div className="mx-auto flex max-w-[92rem] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-8">
          <button
            type="button"
            onClick={togglePlay}
            className="w-28 rounded-full bg-mustard py-2 font-display text-ink transition-colors hover:bg-milk"
          >
            {running ? "Pausa" : tick >= lastTick ? "De nuevo" : "Play"}
          </button>
          <Step disabled={tick === 0} onClick={() => goTo(tick - 1)}>
            Anterior
          </Step>
          <Step disabled={tick >= lastTick} onClick={() => goTo(tick + 1)}>
            Siguiente
          </Step>
          <label className="order-last flex w-full items-center gap-3 sm:order-none sm:w-auto sm:flex-1">
            <span className="w-24 shrink-0 text-sm font-semibold tabular-nums">
              Tick {tick} de {lastTick}
            </span>
            <input
              type="range"
              min={0}
              max={lastTick}
              value={tick}
              onChange={(event) => goTo(Number(event.target.value))}
              className="w-full accent-mustard"
            />
          </label>
          <label className="ml-auto text-sm font-semibold max-sm:hidden">
            Velocidad{" "}
            <select
              value={delay}
              onChange={(event) => setDelay(Number(event.target.value))}
              className="cursor-pointer bg-ink py-1"
            >
              {SPEEDS.map((speed) => (
                <option key={speed.name} value={speed.delay}>
                  {speed.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </MotionConfig>
  );
}

function Step(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className="rounded-full px-2 py-2 text-sm font-semibold underline-offset-4 enabled:hover:underline disabled:opacity-40"
      {...props}
    />
  );
}

function verdict([first, second]: [SchedulerId, SchedulerId], [a, b]: number[]) {
  if (first === second) return "Las dos computadoras reparten igual. Probá cambiar una.";
  if (Math.abs(a - b) < 0.05) {
    return `Con estos programas dio lo mismo: ${formatNumber(a)} ticks de espera promedio en las dos.`;
  }
  const [winner, loser] = a < b ? [first, second] : [second, first];
  return `Con estos programas conviene repartir ${lower(winner)}: esperan ${formatNumber(
    Math.min(a, b),
  )} ticks en promedio, contra ${formatNumber(Math.max(a, b))} ${lower(loser)}.`;
}

const lower = (id: SchedulerId) => SCHEDULERS[id].name.toLowerCase();
