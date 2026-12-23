import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { metricsAt, simulate, type Config, type Program, type Snapshot } from "./engine.ts";
import { narrate } from "./narrate.ts";
import { PRESETS } from "./presets.ts";

type Case = {
  programs: { code: string; priority: number; arrival: number }[];
  scheduler: Config["scheduler"];
  quantum: number;
  ticks: string[];
};

/** Saved from the original kernel, in Python. */
const cases: Case[] = JSON.parse(
  readFileSync(new URL("./fixtures/python.json", import.meta.url), "utf8"),
);

const program = (code: string, priority = 1, arrival = 0): Program => ({
  steps: [...code].map((letter) => (letter === "I" ? "IO" : "CPU")),
  priority,
  arrival,
});

/** Writes a run the way the fixtures do: gantt/ready queue/page tables/free frames. */
function pack(snapshots: Snapshot[], programs: Program[]) {
  // The original numbers the processes as they arrive, counting the rejected ones.
  const order: number[] = [];
  for (const { events } of snapshots) {
    for (const event of events) {
      if (event.type === "new" || event.type === "rejected") order.push(event.program);
    }
  }
  const pid = (index: number) => order.indexOf(index) + 1;
  return snapshots.map(({ processes, ready, freeFrames }) => {
    const cells = processes.map((process) => {
      const limit = programs[process.program].steps.length;
      const cell = {
        running: limit - process.pc,
        ready: "rq",
        waiting: "IO",
        terminated: "",
      }[process.state];
      return `${pid(process.program)}:${cell}`;
    });
    const queue = ready.map((index) => {
      const { priority } = processes.find((process) => process.program === index)!;
      return `${pid(index)}:${priority}`;
    });
    const frames = processes
      .filter((process) => process.state !== "terminated")
      .map((process) => `${pid(process.program)}:${process.pageTable.join(".")}`);
    return [cells.join(), queue.join(), frames.join(), freeFrames.join(".")].join("/");
  });
}

test("does exactly the same as the original kernel in Python", () => {
  assert.ok(cases.length > 80);
  for (const { programs: specs, scheduler, quantum, ticks } of cases) {
    const programs = specs.map(({ code, priority, arrival }) => program(code, priority, arrival));
    const name = `${scheduler} ${quantum} ${JSON.stringify(specs)}`;
    assert.deepEqual(pack(simulate({ programs, scheduler, quantum }), programs), ticks, name);
  }
});

test("rejects a program that does not fit in memory and keeps going", () => {
  const programs = [program("C".repeat(15)), program("C".repeat(15)), program("C")];
  const snapshots = simulate({ programs, scheduler: "fcfs", quantum: 1 });
  assert.deepEqual(snapshots[0].events.at(-1), { type: "rejected", program: 2, frames: 1, free: 0 });
  assert.equal(snapshots.at(-1)!.processes.length, 2);
});

test("measures the wait and the use of the CPU", () => {
  // The second one waits for the 3 ticks of the first (2 CPU and the EXIT).
  const snapshots = simulate({ programs: [program("CC"), program("C")], scheduler: "fcfs", quantum: 1 });
  assert.deepEqual(metricsAt(snapshots, snapshots.length - 1), { averageWait: 1.5, cpuUse: 1 });
});

test("every preset finishes and has something to tell in every tick", () => {
  for (const { name, programs, machines, quantum } of PRESETS) {
    for (const scheduler of machines) {
      const snapshots = simulate({ programs, scheduler, quantum });
      const last = snapshots.at(-1)!;
      assert.ok(last.processes.every((process) => process.state === "terminated"), name);
      for (const snapshot of snapshots) assert.ok(narrate(snapshot).length > 0, name);
    }
  }
});
