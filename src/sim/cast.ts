/** Who plays each program. The position is the program's index. */
export const CAST = [
  { name: "pato.exe", the: "el pato", color: "#f08a24", text: "#2b1512" },
  { name: "gato.exe", the: "el gato", color: "#1f6f68", text: "#fdeed6" },
  { name: "rana.exe", the: "la rana", color: "#a9b84a", text: "#2b1512" },
  { name: "perro.exe", the: "el perro", color: "#cf2418", text: "#fdeed6" },
  { name: "flor.exe", the: "la flor", color: "#f5a3bd", text: "#2b1512" },
] as const;

export const MAX_PROGRAMS = CAST.length;
