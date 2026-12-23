import type { SchedulerId } from "./engine.ts";

export const SCHEDULERS: Record<SchedulerId, { name: string; rule: string }> = {
  fcfs: {
    name: "Por orden de llegada",
    rule: "FCFS. El primero que llega usa la CPU hasta que termina o pide la impresora.",
  },
  priority: {
    name: "Por prioridad",
    rule: "Cuando la CPU se libera, entra el más importante. A nadie lo sacan antes de tiempo.",
  },
  "priority-preemptive": {
    name: "Por prioridad, con expropiación",
    rule: "Si llega alguien más importante, le saca la CPU al que estaba.",
  },
  "round-robin": {
    name: "Por turnos",
    rule: "Round Robin. Cada uno usa la CPU un ratito y vuelve a la cola.",
  },
};
