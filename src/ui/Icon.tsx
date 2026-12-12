import type { CSSProperties } from "react";
const paths = {
  wave: "M2 11v2m4-6v10m4-14v18m4-15v12m4-10v8m4-5v2",
  book: "M3 4q5-1 9 2 4-3 9-2v15q-5-1-9 2-4-3-9-2z M12 6v15",
  grid: "M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v6H3z M14 15h7v6h-7z",
  mic: "M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0z M5 11v1a7 7 0 0 0 14 0v-1 M12 19v3m-4 0h8",
  play: "M8 4l12 8-12 8z",
  arrow: "M4 12h15m-5-5 5 5-5 5",
  sound: "M3 10h4l5-5v14l-5-5H3z M16 8q4 4 0 8m3-11q7 7 0 14",
  music:
    "M9 18V5l12-2v13 M9 8l12-2 M9 18a3 2 0 1 1-6 0 3 2 0 1 1 6 0 M21 16a3 2 0 1 1-6 0 3 2 0 1 1 6 0",
  layers: "m2 8 10-5 10 5-10 5z M3 12l9 5 9-5 M3 16l9 5 9-5",
  check: "m4 12 5 5L20 6",
  leaf: "M4 20Q3 4 20 3q0 16-13 15 M4 20 16 7",
};
export function Icon({
  name,
  size = 19,
  style,
}: {
  name: keyof typeof paths;
  size?: number;
  style?: CSSProperties;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
    >
      <path d={paths[name]} />
    </svg>
  );
}
