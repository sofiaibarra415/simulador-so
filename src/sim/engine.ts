/**
 * The kernel of our operating systems course, ported from Python. The rules and
 * the order in which things happen are the same as in the original (`so.py` and
 * `hardware.py`): engine.test.ts compares both, tick by tick.
 *
 * Instead of running in real time, it computes the whole run at once and keeps
 * a picture of every tick, so the page can go back and forth.
 */

export type Instruction = "CPU" | "IO" | "EXIT";
export type ProcessState = "ready" | "running" | "waiting" | "terminated";
export type SchedulerId = "fcfs" | "priority" | "priority-preemptive" | "round-robin";

export type Program = {
  /** Without the final EXIT: the kernel adds it, as a compiler would. */
  steps: Exclude<Instruction, "EXIT">[];
  /** Lower number, higher priority. */
  priority: number;
  /** Tick in which someone opens it. */
  arrival: number;
};

export type Config = {
  programs: Program[];
  scheduler: SchedulerId;
  /** Only used by round robin. */
  quantum: number;
};

/** `program` is always the position of the program in the config. */
export type SimEvent =
  | { type: "new"; program: number; frames: number }
  | { type: "rejected"; program: number; frames: number; free: number }
  | { type: "dispatch"; program: number }
  | { type: "enqueue"; program: number }
  | { type: "preempt"; program: number; by: number }
  | { type: "timeout"; program: number }
  | { type: "aging"; program: number; priority: number }
  | { type: "io-in"; program: number }
  | { type: "io-out"; program: number }
  | { type: "kill"; program: number; frames: number };

export type ProcessView = {
  program: number;
  state: ProcessState;
  /** Next instruction to run. */
  pc: number;
  priority: number;
  /** Position: page. Value: frame of the physical memory. */
  pageTable: number[];
};

export type Snapshot = {
  tick: number;
  /** In order of arrival. Programs that did not fit in memory are not here. */
  processes: ProcessView[];
  running: number | null;
  ready: number[];
  printing: { program: number; done: number } | null;
  printerQueue: number[];
  freeFrames: number[];
  /** What happened in this tick, in order. */
  events: SimEvent[];
};

export const MEMORY_SIZE = 32;
export const FRAME_SIZE = 4;
export const FRAME_COUNT = MEMORY_SIZE / FRAME_SIZE;
export const PRINTER_TICKS = 3;
const AGING_TICKS = 10;
/** Only a safety net: the longest run the page allows is far shorter. */
const MAX_TICKS = 1000;

type Pcb = {
  program: number;
  instructions: Instruction[];
  state: ProcessState;
  pc: number;
  priority: number;
  basePriority: number;
  /** Since when it waits without getting older. */
  readySince: number;
  pageTable: number[];
};

class Kernel {
  private readonly config: Config;
  private tick = 0;
  private pcbs: Pcb[] = [];
  private readyQueue: Pcb[] = [];
  private running: Pcb | null = null;
  private quantumUsed = 0;
  private printing: { pcb: Pcb; ticks: number } | null = null;
  private printerQueue: Pcb[] = [];
  private freeFrames = Array.from({ length: FRAME_COUNT }, (_, frame) => frame);
  private events: SimEvent[] = [];

  constructor(config: Config) {
    this.config = config;
  }

  run(): Snapshot[] {
    const snapshots: Snapshot[] = [];
    const { programs } = this.config;
    for (let tick = 0; tick < MAX_TICKS; tick++) {
      this.events = [];
      programs.forEach((program, index) => {
        if (program.arrival === tick) this.handleNew(program, index);
      });
      this.tick = tick;
      this.tickPrinter();
      this.tickTimer();
      this.age();
      const snapshot = this.snapshot();
      snapshots.push(snapshot);
      this.tickCpu();

      const allArrived = programs.every((program) => program.arrival <= tick);
      const allDone = snapshot.processes.every((process) => process.state === "terminated");
      if (allArrived && allDone) break;
    }
    return snapshots;
  }

  // Hardware

  private tickPrinter() {
    if (!this.printing) return;
    this.printing.ticks++;
    if (this.printing.ticks > PRINTER_TICKS) this.handleIoOut(this.printing.pcb);
  }

  private tickTimer() {
    const { scheduler, quantum } = this.config;
    if (scheduler === "round-robin" && this.running && this.quantumUsed >= quantum) {
      this.handleTimeout(this.running);
    }
    this.quantumUsed++;
  }

  private tickCpu() {
    const pcb = this.running;
    if (!pcb) return;
    const instruction = pcb.instructions[pcb.pc];
    pcb.pc++;
    if (instruction === "EXIT") this.handleKill(pcb);
    else if (instruction === "IO") this.handleIoIn(pcb);
  }

  // Interruptions

  private handleNew(program: Program, index: number) {
    const instructions: Instruction[] = [...program.steps, "EXIT"];
    const pages = Math.ceil(instructions.length / FRAME_SIZE);
    if (pages > this.freeFrames.length) {
      const free = this.freeFrames.length;
      this.events.push({ type: "rejected", program: index, frames: pages, free });
      return;
    }
    const pcb: Pcb = {
      program: index,
      instructions,
      state: "ready",
      pc: 0,
      priority: program.priority,
      basePriority: program.priority,
      readySince: this.tick,
      pageTable: this.freeFrames.splice(0, pages),
    };
    this.pcbs.push(pcb);
    this.events.push({ type: "new", program: index, frames: pages });
    this.runOrEnqueue(pcb);
  }

  private handleIoIn(pcb: Pcb) {
    pcb.state = "waiting";
    this.events.push({ type: "io-in", program: pcb.program });
    this.dispatchNextOrIdle();
    this.printerQueue.push(pcb);
    this.printNext();
  }

  private handleIoOut(pcb: Pcb) {
    this.printing = null;
    this.events.push({ type: "io-out", program: pcb.program });
    this.printNext();
    this.runOrEnqueue(pcb);
  }

  private handleTimeout(pcb: Pcb) {
    this.events.push({ type: "timeout", program: pcb.program });
    this.enqueue(pcb);
    this.dispatchNextOrIdle();
  }

  private handleKill(pcb: Pcb) {
    pcb.state = "terminated";
    this.freeFrames.push(...pcb.pageTable);
    this.events.push({ type: "kill", program: pcb.program, frames: pcb.pageTable.length });
    this.dispatchNextOrIdle();
  }

  private printNext() {
    if (this.printing) return;
    const pcb = this.printerQueue.shift();
    if (pcb) this.printing = { pcb, ticks: 0 };
  }

  // Dispatcher

  private runOrEnqueue(pcb: Pcb) {
    if (!this.running) {
      this.dispatch(pcb);
    } else if (this.mustPreempt(this.running, pcb)) {
      this.events.push({ type: "preempt", program: this.running.program, by: pcb.program });
      this.enqueue(this.running);
      this.dispatch(pcb);
    } else {
      this.enqueue(pcb);
      this.events.push({ type: "enqueue", program: pcb.program });
    }
  }

  private dispatchNextOrIdle() {
    this.running = null;
    const next = this.readyQueue.shift();
    if (!next) return;
    // Leaving the queue takes away what it gained by waiting.
    if (this.usesPriority) next.priority = next.basePriority;
    this.dispatch(next);
  }

  private dispatch(pcb: Pcb) {
    pcb.state = "running";
    this.running = pcb;
    this.quantumUsed = 0;
    this.events.push({ type: "dispatch", program: pcb.program });
  }

  // Scheduler

  private get usesPriority() {
    return this.config.scheduler.startsWith("priority");
  }

  private mustPreempt(inCpu: Pcb, arriving: Pcb) {
    return this.config.scheduler === "priority-preemptive" && arriving.priority < inCpu.priority;
  }

  private enqueue(pcb: Pcb) {
    pcb.state = "ready";
    pcb.readySince = this.tick;
    if (this.usesPriority) this.insertByPriority(pcb);
    else this.readyQueue.push(pcb);
  }

  /** Before the first one with a worse priority. Ties keep the arrival order. */
  private insertByPriority(pcb: Pcb) {
    const position = this.readyQueue.findIndex((other) => other.priority > pcb.priority);
    if (position === -1) this.readyQueue.push(pcb);
    else this.readyQueue.splice(position, 0, pcb);
  }

  /** Who waits for too long gains priority, so nobody waits forever. */
  private age() {
    if (!this.usesPriority) return;
    for (const pcb of this.readyQueue) {
      if (this.tick - pcb.readySince < AGING_TICKS) continue;
      if (pcb.priority > 0) {
        pcb.priority--;
        this.events.push({ type: "aging", program: pcb.program, priority: pcb.priority });
      }
      pcb.readySince = this.tick;
    }
    const queue = this.readyQueue;
    this.readyQueue = [];
    queue.forEach((pcb) => this.insertByPriority(pcb));
  }

  private snapshot(): Snapshot {
    return {
      tick: this.tick,
      processes: this.pcbs.map(({ program, state, pc, priority, pageTable }) => ({
        program,
        state,
        pc,
        priority,
        pageTable,
      })),
      running: this.running?.program ?? null,
      ready: this.readyQueue.map((pcb) => pcb.program),
      printing: this.printing && {
        program: this.printing.pcb.program,
        done: this.printing.ticks,
      },
      printerQueue: this.printerQueue.map((pcb) => pcb.program),
      freeFrames: [...this.freeFrames],
      // Shared on purpose: the CPU still has to add what it does in this tick.
      events: this.events,
    };
  }
}

export function simulate(config: Config): Snapshot[] {
  return new Kernel(config).run();
}

export type Metrics = {
  /** Average ticks each program spent ready, waiting for its turn. */
  averageWait: number;
  /** Share of the time the CPU was doing something, from 0 to 1. */
  cpuUse: number;
};

/** Numbers up to a tick, that one included. */
export function metricsAt(snapshots: Snapshot[], tick: number): Metrics {
  const seen = snapshots.slice(0, tick + 1);
  const processes = seen.at(-1)?.processes.length ?? 0;
  const waited = seen.reduce((total, snapshot) => total + snapshot.ready.length, 0);
  // In the last tick there is nothing left to run, so it does not count.
  const working = seen.filter((_, index) => index < snapshots.length - 1);
  const busy = working.filter((snapshot) => snapshot.running !== null).length;
  return {
    averageWait: processes ? waited / processes : 0,
    cpuUse: working.length ? busy / working.length : 0,
  };
}
