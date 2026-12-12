// Six-hole Hindustani bansuri, from the blowing end: closed, half, open.
export const swaras = [
  { sa: "Sa", name: "C", pattern: "cccooo" },
  { sa: "komal Re", name: "D♭", pattern: "cchooo" },
  { sa: "Re", name: "D", pattern: "ccoooo" },
  { sa: "komal Ga", name: "E♭", pattern: "choooo" },
  { sa: "Ga", name: "E", pattern: "cooooo" },
  { sa: "Ma", name: "F", pattern: "hooooo" },
  { sa: "Ma♯", name: "F♯", pattern: "oooooo" },
  { sa: "Pa", name: "G", pattern: "cccccc" },
  { sa: "komal Dha", name: "A♭", pattern: "ccccch" },
  { sa: "Dha", name: "A", pattern: "ccccco" },
  { sa: "komal Ni", name: "B♭", pattern: "ccccho" },
  { sa: "Ni", name: "B", pattern: "ccccoo" },
] as const;

export function fingeringFor(midi: number, base: number) {
  const interval = midi - base;
  return interval >= -5 && interval <= 18
    ? swaras[midi % 12].pattern
    : undefined;
}
export function describeHoles(pattern: string) {
  const labels: Record<string, string> = {
    c: "closed",
    h: "half-covered",
    o: "open",
  };
  return Array.from(pattern, (hole, i) => i + 1 + " " + labels[hole]).join(
    ", ",
  );
}
