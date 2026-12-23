import { CAST, MAX_PROGRAMS } from "@/sim/cast";
import type { Program } from "@/sim/engine";
import { Character } from "./Character";

/** With the final EXIT it takes 16 cells: half of the memory. */
const MAX_STEPS = 15;
const PRIORITIES = [0, 1, 2, 3, 4, 5];
const ARRIVALS = Array.from({ length: 31 }, (_, tick) => tick);

const BUTTON =
  "rounded-full border-2 border-ink px-3 py-1 text-sm font-semibold transition-colors enabled:hover:bg-ink enabled:hover:text-milk disabled:opacity-35";

export function ProgramEditor({
  programs,
  onChange,
}: {
  programs: Program[];
  onChange: (programs: Program[]) => void;
}) {
  const update = (index: number, change: Partial<Program>) =>
    onChange(programs.map((program, i) => (i === index ? { ...program, ...change } : program)));

  return (
    <section className="mt-20">
      <h2 className="font-display text-3xl uppercase text-red">Armá los programas</h2>
      <p className="mt-2 max-w-2xl">
        Cada bloque es una instrucción: usar la CPU o pedir la impresora, que tarda bastante más.
      </p>
      <ul className="mt-6 divide-y-2 divide-ink/15 border-y-2 border-ink/15">
        {programs.map(({ steps, priority, arrival }, index) => {
          const { name, color, text } = CAST[index];
          const full = steps.length >= MAX_STEPS;
          return (
            <li key={index} className="grid gap-4 py-5 md:grid-cols-[13rem_1fr_auto] md:items-center">
              <div className="flex items-center gap-3">
                <Character program={index} className="w-16" />
                <h3 className="font-display">{name}</h3>
              </div>

              <div>
                <ol className="flex flex-wrap gap-1" aria-label={`Instrucciones de ${name}`}>
                  {steps.map((step, position) => (
                    <li
                      key={position}
                      className="grid h-8 place-items-center rounded-md px-2 text-xs font-bold"
                      style={step === "IO" ? { boxShadow: `inset 0 0 0 3px ${color}` } : { background: color, color: text }}
                    >
                      {step === "IO" ? "Impresora" : "CPU"}
                    </li>
                  ))}
                </ol>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className={BUTTON} disabled={full} onClick={() => update(index, { steps: [...steps, "CPU"] })}>
                    Sumar CPU
                  </button>
                  <button type="button" className={BUTTON} disabled={full} onClick={() => update(index, { steps: [...steps, "IO"] })}>
                    Sumar impresora
                  </button>
                  <button type="button" className={BUTTON} disabled={steps.length === 1} onClick={() => update(index, { steps: steps.slice(0, -1) })}>
                    Borrar la última
                  </button>
                </div>
              </div>

              <div className="flex gap-5">
                <Choice
                  label="Prioridad"
                  value={priority}
                  options={PRIORITIES}
                  describe={(value) => (value === 0 ? "0 (la más alta)" : String(value))}
                  onChange={(value) => update(index, { priority: value })}
                />
                <Choice
                  label="Llega en el tick"
                  value={arrival}
                  options={ARRIVALS}
                  onChange={(value) => update(index, { arrival: value })}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          className={BUTTON}
          disabled={programs.length >= MAX_PROGRAMS}
          onClick={() => onChange([...programs, { steps: ["CPU", "CPU", "CPU"], priority: 2, arrival: 0 }])}
        >
          Sumar un programa
        </button>
        <button
          type="button"
          className={BUTTON}
          disabled={programs.length === 1}
          onClick={() => onChange(programs.slice(0, -1))}
        >
          Sacar el último
        </button>
      </div>
    </section>
  );
}

export function Choice({
  label,
  value,
  options,
  describe = String,
  onChange,
}: {
  label: string;
  value: number;
  options: number[];
  describe?: (value: number) => string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="text-sm font-semibold">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-1 block cursor-pointer border-b-2 border-ink bg-transparent py-1 text-base"
      >
        {options.map((option) => (
          <option key={option} value={option} className="bg-cream">
            {describe(option)}
          </option>
        ))}
      </select>
    </label>
  );
}
