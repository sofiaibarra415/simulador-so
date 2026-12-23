import type { Program, SchedulerId } from "./engine.ts";

export type Preset = {
  name: string;
  /** What to look at while it runs. */
  hint: string;
  programs: Program[];
  /** The two schedulers it compares. */
  machines: [SchedulerId, SchedulerId];
  quantum: number;
};

const CPU = (times: number): Program["steps"] => Array(times).fill("CPU");
const IO: Program["steps"] = ["IO"];

export const PRESETS: Preset[] = [
  {
    name: "El del trabajo práctico",
    hint: "Los tres programas que usábamos en la materia. Dos piden la impresora en el medio.",
    programs: [
      { steps: [...CPU(2), ...IO, ...CPU(3), ...IO, ...CPU(2)], priority: 1, arrival: 0 },
      { steps: CPU(7), priority: 2, arrival: 0 },
      { steps: [...CPU(4), ...IO, ...CPU(1)], priority: 3, arrival: 0 },
    ],
    machines: ["fcfs", "round-robin"],
    quantum: 3,
  },
  {
    name: "Uno largo adelante",
    hint: "El pato llega primero y tiene para rato. Mirá cuánto esperan los cortitos de atrás.",
    programs: [
      { steps: CPU(14), priority: 3, arrival: 0 },
      { steps: CPU(2), priority: 3, arrival: 0 },
      { steps: CPU(3), priority: 3, arrival: 0 },
    ],
    machines: ["fcfs", "round-robin"],
    quantum: 2,
  },
  {
    name: "Llega uno urgente",
    hint: "La rana llega tarde, pero es la más importante. ¿Espera o pasa adelante?",
    programs: [
      { steps: CPU(10), priority: 4, arrival: 0 },
      { steps: CPU(6), priority: 3, arrival: 1 },
      { steps: CPU(3), priority: 0, arrival: 4 },
    ],
    machines: ["priority", "priority-preemptive"],
    quantum: 3,
  },
  {
    name: "Memoria llena",
    hint: "No entran todos: hay que esperar a que alguien termine y libere su lugar.",
    programs: [
      { steps: CPU(11), priority: 2, arrival: 0 },
      { steps: [...CPU(5), ...IO, ...CPU(5)], priority: 2, arrival: 0 },
      { steps: CPU(6), priority: 2, arrival: 0 },
      { steps: CPU(5), priority: 2, arrival: 3 },
      { steps: CPU(4), priority: 2, arrival: 22 },
    ],
    machines: ["fcfs", "round-robin"],
    quantum: 3,
  },
];
