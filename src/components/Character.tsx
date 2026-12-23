import type { ReactNode } from "react";
import { CAST } from "@/sim/cast";

/** Asleep while they wait, awake while they work, happy when they finish. */
export type Mood = "awake" | "asleep" | "happy";

const INK = "#2b1512";
const MILK = "#fff8ea";
const RED = "#cf2418";
const MUSTARD = "#f2b632";

function Eyes({
  mood,
  x,
  y,
  color = INK,
}: {
  mood: Mood;
  x: [number, number];
  y: number;
  color?: string;
}) {
  if (mood === "awake") {
    return x.map((cx) => <circle key={cx} cx={cx} cy={y} r={3.2} fill={color} />);
  }
  const bend = mood === "asleep" ? 5 : -6;
  return x.map((cx) => (
    <path
      key={cx}
      d={`M${cx - 4.5} ${y}q4.5 ${bend} 9 0`}
      fill="none"
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
    />
  ));
}

function Stripes({ color }: { color: string }) {
  return [0, 20, 40, 60, 80].map((x) => (
    <rect key={x} x={x} width={10} height={100} fill={color} />
  ));
}

const DRAWINGS: ((mood: Mood) => ReactNode)[] = [
  // Duck, with a red scarf
  (mood) => (
    <>
      <Stripes color="#e27414" />
      <path
        d="M20 100C20 82 34 76 38 66 32 57 31 45 33 36 37 17 63 17 67 36 69 45 68 57 62 66 66 76 80 82 80 100Z"
        fill={MILK}
      />
      <Eyes mood={mood} x={[41, 59]} y={34} />
      <path d="M43 42C46 39 54 39 57 42 60 48 68 51 66 56 63 62 37 62 34 56 32 51 40 48 43 42Z" fill={MUSTARD} />
      <path d="M34 56q16 7 32 0" fill="none" stroke="#c98a12" strokeWidth={2} strokeLinecap="round" />
      <path d="M46.5 47v2M53.5 47v2" stroke={INK} strokeWidth={2} strokeLinecap="round" />
      <path d="M33 68q17 9 34 0l3 8q-20 11-40 0Z" fill={RED} />
      <path d="M59 77l12 3-3 15-11-3Z" fill={RED} />
    </>
  ),
  // Black cat, in a striped sweater
  (mood) => (
    <>
      <circle cx={50} cy={50} r={41} fill="#2f8a80" />
      <path d="M15 100C15 78 32 70 50 70 68 70 85 78 85 100Z" fill={MILK} />
      {[27, 39, 50, 61, 73].map((x) => (
        <path key={x} d={`M${x} ${x === 27 || x === 73 ? 81 : 74}V100`} stroke={RED} strokeWidth={3.5} />
      ))}
      <path d="M23 46 25 13 46 28H54L75 13 77 46C78 64 65 73 50 73 35 73 22 64 23 46Z" fill="#241a1b" />
      <Eyes mood={mood} x={[38, 62]} y={46} color={MUSTARD} />
      <path d="M46 55h8l-4 5Z" fill="#f5a3bd" />
      <path
        d="M33 57 17 54M33 61 18 64M67 57 83 54M67 61 82 64"
        stroke={MILK}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    </>
  ),
  // Frog, with a mustard bow tie
  (mood) => (
    <>
      <Stripes color="#bcc968" />
      <path d="M20 100C20 80 34 72 50 72 66 72 80 80 80 100Z" fill="#44763a" />
      <path d="M35 100C35 86 42 80 50 80 58 80 65 86 65 100Z" fill="#dfe3a0" />
      <circle cx={33} cy={29} r={12} fill="#44763a" />
      <circle cx={67} cy={29} r={12} fill="#44763a" />
      <circle cx={33} cy={28} r={7.5} fill={MILK} />
      <circle cx={67} cy={28} r={7.5} fill={MILK} />
      <ellipse cx={50} cy={52} rx={33} ry={23} fill="#44763a" />
      <Eyes mood={mood} x={[33, 67]} y={28} />
      <path d="M29 54q21 15 42 0" fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
      <circle cx={26} cy={48} r={4.5} fill="#f5a3bd" />
      <circle cx={74} cy={48} r={4.5} fill="#f5a3bd" />
      <path d="M50 80 34 73V89ZM50 80 66 73V89Z" fill={MUSTARD} />
      <circle cx={50} cy={80} r={3.5} fill={RED} />
    </>
  ),
  // Dog, with round glasses and a turtleneck
  (mood) => (
    <>
      <path d="M0 0H50V50H0ZM50 50H100V100H50Z" fill="#e4574b" />
      <path d="M17 100C17 82 34 77 50 77 66 77 83 82 83 100Z" fill={MILK} />
      <rect x={35} y={69} width={30} height={14} rx={6} fill="#f3dcb6" />
      <path d="M27 38C27 18 73 18 73 38L69 62C64 76 36 76 31 62Z" fill="#a8632f" />
      <path d="M31 26C15 25 11 45 15 62 18 71 30 69 31 57Z" fill="#6d3a1b" />
      <path d="M69 26C85 25 89 45 85 62 82 71 70 69 69 57Z" fill="#6d3a1b" />
      <ellipse cx={50} cy={60} rx={14} ry={12} fill={MILK} />
      <path d="M43 53q7-4 14 0-2 7-7 7t-7-7Z" fill={INK} />
      <path d="M50 60v4m-6 0q6 5 12 0" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
      <g fill={MILK} stroke={MUSTARD} strokeWidth={3}>
        <circle cx={39} cy={41} r={9} />
        <circle cx={61} cy={41} r={9} />
        <path d="M48 40h4" />
      </g>
      <Eyes mood={mood} x={[39, 61]} y={41} />
    </>
  ),
  // Daisy
  (mood) => (
    <>
      <circle cx={50} cy={44} r={40} fill="#ee7fa2" />
      <path d="M50 58C48 76 52 88 50 100" fill="none" stroke="#3c5b36" strokeWidth={5} />
      <path d="M50 88C37 88 29 81 27 72 40 72 49 78 50 88ZM51 94C63 93 71 87 74 78 61 78 53 84 51 94Z" fill="#3c5b36" />
      {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((angle) => (
        <ellipse
          key={angle}
          cx={50}
          cy={21}
          rx={8.5}
          ry={14}
          fill={MILK}
          transform={`rotate(${angle} 50 44)`}
        />
      ))}
      <circle cx={50} cy={44} r={16.5} fill={MUSTARD} />
      <Eyes mood={mood} x={[43.5, 56.5]} y={41} />
      <path d="M43 49q7 7 14 0" fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
    </>
  ),
];

export function Character({
  program,
  mood = "awake",
  className = "",
}: {
  program: number;
  mood?: Mood;
  className?: string;
}) {
  const { name, color } = CAST[program];
  return (
    <svg
      viewBox="0 0 100 100"
      role="img"
      aria-label={name}
      className={`block aspect-square overflow-hidden rounded-[18%] ${className}`}
      style={{ background: color }}
    >
      {DRAWINGS[program](mood)}
    </svg>
  );
}
