import { useEffect, useRef, type RefObject } from "react";

type Point = [number, number, number];

// A tapered wooden case with the beat scale and pendulum on its front face.
function paint(canvas: HTMLCanvasElement, angle: number, bpm: number) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const ctx = context;
  const w = canvas.width,
    h = canvas.height;
  const scale = Math.min(w / 190, h / 205);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.translate(w * 0.5, h * 0.89);
  ctx.scale(scale, scale);
  function project([x, y, z]: Point): [number, number] {
    return [x * 0.95 + z * 0.31, -y * 0.985 + x * 0.05 - z * 0.16];
  }
  function face(points: Point[], fill: string | CanvasGradient) {
    ctx.beginPath();
    points.forEach((p, i) => {
      const [x, y] = project(p);
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function line(a: Point, b: Point, color: string, width: number) {
    ctx.beginPath();
    ctx.moveTo(...project(a));
    ctx.lineTo(...project(b));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function panel(
    lo: number,
    hi: number,
    y: number,
    height: number,
    z: number,
    color: string | CanvasGradient,
  ) {
    face(
      [
        [-lo, y, z],
        [lo, y, z],
        [hi, height, z],
        [-hi, height, z],
      ],
      color,
    );
  }
  const shadow = ctx.createRadialGradient(0, 0, 1, 0, 0, 67);
  shadow.addColorStop(0, "#45302144");
  shadow.addColorStop(1, "#45302100");
  ctx.save();
  ctx.scale(1, 0.14);
  ctx.fillStyle = shadow;
  ctx.fillRect(-70, -70, 140, 140);
  ctx.restore();
  const wood = ctx.createLinearGradient(-52, 0, 51, -60);
  wood.addColorStop(0, "#593625");
  wood.addColorStop(0.28, "#b07546");
  wood.addColorStop(0.76, "#87522f");
  wood.addColorStop(1, "#ce9660");
  face(
    [
      [51, 5, 0],
      [51, 5, 46],
      [15, 166, 33],
      [15, 166, 0],
    ],
    "#5a3829",
  );
  face(
    [
      [-15, 166, 0],
      [15, 166, 0],
      [15, 166, 33],
      [-15, 166, 33],
    ],
    "#c79264",
  );
  panel(51, 15, 5, 166, 0, wood);
  panel(40, 11, 23, 157, -1, "#c89f67");
  panel(38, 10, 25, 155, -2, "#353a32");
  for (let i = 0; i < 17; i++) {
    const y = 45 + i * 6;
    const edge = 32 - (y - 45) * 0.18;
    line(
      [-edge, y, -3],
      [-edge + (i % 4 === 0 ? 7 : 4), y, -3],
      "#cfbc8f",
      0.9,
    );
    line([edge, y, -3], [edge - (i % 4 === 0 ? 7 : 4), y, -3], "#cfbc8f", 0.9);
  }
  panel(54, 53, 0, 9, -2, "#513021");
  face(
    [
      [54, 0, -2],
      [54, 0, 46],
      [53, 9, 46],
      [53, 9, -2],
    ],
    "#392820",
  );
  line([-52, 8, -3], [52, 8, -3], "#d6a570", 1.2);
  const pivotY = 31;
  function rod(x: number, y: number, z: number): Point {
    return [
      x * Math.cos(angle) + y * Math.sin(angle),
      pivotY + y * Math.cos(angle) - x * Math.sin(angle),
      z,
    ];
  }
  face(
    [rod(-1.8, 0, -6), rod(1.8, 0, -6), rod(1.8, 136, -6), rod(-1.8, 136, -6)],
    "#d5bc83",
  );
  line(rod(-1, 1, -6), rod(-1, 134, -6), "#fff2ba", 0.85);
  const weight = 100 - (62 * (bpm - 30)) / 210;
  face(
    [
      rod(-6, weight, -7),
      rod(6, weight, -7),
      rod(5, weight + 12, -7),
      rod(-5, weight + 12, -7),
    ],
    "#c79c50",
  );
  line(rod(-5, weight + 11, -8), rod(5, weight + 11, -8), "#ffe3a3", 2);
  const [px, py] = project([0, pivotY, -7]);
  ctx.beginPath();
  ctx.arc(px, py, 4, 0, 2 * Math.PI);
  ctx.fillStyle = "#dac288";
  ctx.fill();
}

export function MetronomeModel({
  running,
  bpm,
  angle,
}: {
  running: boolean;
  bpm: number;
  angle: RefObject<() => number>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current!;
    const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function draw() {
      cancelAnimationFrame(frame);
      const animate = running && !motion?.matches;
      paint(el, animate ? angle.current() : 0, bpm);
      if (animate) frame = requestAnimationFrame(draw);
    }
    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.round(el.clientWidth * ratio);
      el.height = Math.round(el.clientHeight * ratio);
      draw();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    motion?.addEventListener("change", draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion?.removeEventListener("change", draw);
    };
  }, [running, bpm, angle]);
  return (
    <canvas
      ref={canvas}
      className="metronome-model"
      role="img"
      aria-label="Wooden metronome with a brass pendulum"
    />
  );
}
