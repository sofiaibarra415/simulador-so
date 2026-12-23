import { CAST } from "./cast.ts";
import type { SimEvent, Snapshot } from "./engine.ts";

const the = (program: number) => CAST[program].the;
/** "de el pato" is written "del pato", and "a el pato" is written "al pato". */
const contract = (text: string) => text.replace(/\b(de|a) el /g, (_, word) => (word === "de" ? "del " : "al "));
const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);
const frames = (count: number) => (count === 1 ? "1 frame" : `${count} frames`);

function tell(event: SimEvent): string {
  const who = the(event.program);
  switch (event.type) {
    case "new":
      return `llega ${who} y ocupa ${frames(event.frames)} de memoria.`;
    case "rejected":
      return `${who} no entra en la memoria: necesita ${frames(event.frames)} y ${
        event.free === 1 ? "queda 1 libre" : `quedan ${event.free} libres`
      }.`;
    case "dispatch":
      return `${who} pasa a la CPU.`;
    case "enqueue":
      return `la CPU está ocupada, así que ${who} hace la cola.`;
    case "preempt":
      return `${the(event.by)} es más importante y le saca la CPU a ${who}.`;
    case "timeout":
      return `se terminó el turno de ${who}.`;
    case "aging":
      return `${who} esperó tanto que sube a prioridad ${event.priority}.`;
    case "io-in":
      return `${who} pide la impresora y deja la CPU.`;
    case "io-out":
      return `la impresora terminó con ${who}.`;
    case "kill":
      return `${who} terminó y libera ${frames(event.frames)}.`;
  }
}

/** The tick in words, one sentence per thing that happened. */
export function narrate(snapshot: Snapshot): string[] {
  const { events, running, printing, processes } = snapshot;
  // Being taken out of the CPU already says who goes in.
  const preempted = events.some((event) => event.type === "preempt");
  const told = events.filter((event) => !(preempted && event.type === "dispatch"));
  if (told.length > 0) return told.map((event) => capitalize(contract(tell(event))));

  if (running !== null) return [capitalize(contract(`${the(running)} está usando la CPU.`))];
  if (printing) return [contract(`La CPU no tiene nada para hacer: espera a ${the(printing.program)}.`)];
  if (processes.length > 0 && processes.every((process) => process.state === "terminated")) {
    return ["Terminaron todos."];
  }
  return ["La CPU no tiene nada para hacer."];
}
