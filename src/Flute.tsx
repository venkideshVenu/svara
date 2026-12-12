import { useEffect, useRef, useState } from "react";

import { describeHoles } from "./swaras";

// Orthographically project a tapered cylinder and its surface details.
function draw(canvas: HTMLCanvasElement, rotation: number, pattern?: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  const scale = Math.min(w / 520, h / 240);
  ctx.translate(w / 2, h / 2);
  ctx.rotate(-0.3);
  ctx.scale(scale, scale);
  const length = 493;
  function radius(x: number) {
    return 13.3 - (1.9 * x) / length;
  }
  function point(x: number, a: number, r = radius(x)) {
    return [x - length / 2 + 2.4 * Math.cos(a), r * Math.sin(a)] as const;
  }
  const wood = ctx.createLinearGradient(0, -14, 0, 14);
  for (const [pos, color] of [
    [0, "#76471e"],
    [0.09, "#dbad64"],
    [0.23, "#f8d69a"],
    [0.45, "#e7ad5b"],
    [0.75, "#b97931"],
    [0.97, "#76431d"],
    [1, "#543315"],
  ] as const)
    wood.addColorStop(pos, color);
  ctx.beginPath();
  ctx.moveTo(-length / 2, -radius(0));
  ctx.lineTo(length / 2, -radius(length));
  ctx.lineTo(length / 2, radius(length));
  ctx.lineTo(-length / 2, radius(0));
  ctx.closePath();
  ctx.shadowColor = "#041c18aa";
  ctx.shadowBlur = 13;
  ctx.shadowOffsetY = 13;
  ctx.fillStyle = wood;
  ctx.fill();
  ctx.shadowColor = "transparent";
  for (let i = 0; i < 95; i++) {
    const x = (i * 119.37) % length;
    const a = i * 3.79 + rotation;
    if (Math.cos(a) < 0) continue;
    ctx.beginPath();
    ctx.moveTo(...point(x, a));
    ctx.lineTo(...point(Math.min(length, x + 15 + (i % 6) * 7), a + 0.03));
    ctx.strokeStyle = i % 2 ? "#703e1d40" : "#fff2be77";
    ctx.lineWidth = 0.6;
    ctx.stroke();
  }
  for (const [x, span] of [
    [3, 20],
    [76, 10],
    [429, 12],
    [465, 23],
  ]) {
    const r = radius(x);
    const silk = ctx.createLinearGradient(0, -r, 0, r);
    silk.addColorStop(0, "#3a2622");
    silk.addColorStop(0.3, "#965442");
    silk.addColorStop(0.7, "#633427");
    silk.addColorStop(1, "#36251d");
    ctx.fillStyle = silk;
    ctx.fillRect(x - length / 2, -r - 0.8, span, r * 2 + 1.6);
    for (let j = 0; j < span; j += 2) {
      ctx.fillStyle = j === 2 || j >= span - 3 ? "#dfbb6f" : "#35251e70";
      ctx.fillRect(x + j - length / 2, -r, 0.85, r * 2);
    }
  }
  for (const [i, x] of [47, 205, 242, 278, 321, 358, 395].entries()) {
    const a = rotation - 0.3;
    if (Math.cos(a) < 0) continue;
    const [cx, cy] = point(x, a);
    ctx.beginPath();
    ctx.ellipse(
      cx,
      cy,
      i === 0 ? 8 : 6.4,
      Math.max(0.1, 5.8 * Math.cos(a)),
      0,
      0,
      2 * Math.PI,
    );
    ctx.fillStyle = "#332419";
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = "#c08c4e";
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(
      cx - 0.7,
      cy - 0.5,
      i === 0 ? 6.5 : 5,
      Math.max(0.1, 4 * Math.cos(a)),
      0,
      Math.PI,
      2 * Math.PI,
    );
    ctx.strokeStyle = "#181914";
    ctx.stroke();
    if (i && pattern) {
      const hole = pattern[i - 1];
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, Math.max(0.04, Math.cos(a)));
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, 2 * Math.PI);
      ctx.fillStyle = "#244537";
      ctx.fill();
      ctx.strokeStyle = "#fff4bf";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.clip();
      ctx.fillStyle = "#fff4bf";
      if (hole === "c") ctx.fillRect(-9, -9, 18, 18);
      if (hole === "h") ctx.fillRect(-9, -9, 9, 18);
      ctx.restore();
    }
  }
  ctx.beginPath();
  ctx.ellipse(length / 2, 0, 2.7, radius(length), 0, 0, 2 * Math.PI);
  ctx.fillStyle = "#976c3c";
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(
    length / 2 + 0.3,
    0,
    1.65,
    radius(length) - 2.7,
    0,
    0,
    2 * Math.PI,
  );
  ctx.fillStyle = "#33271c";
  ctx.fill();
}

export function Flute({ pattern }: { pattern?: string } = {}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [angle, setAngle] = useState(0);
  const drag = useRef<number | null>(null);
  useEffect(() => {
    const el = ref.current!;
    const observer = new ResizeObserver(() => draw(el, angle, pattern));
    observer.observe(el);
    draw(el, angle, pattern);
    return () => observer.disconnect();
  }, [angle, pattern]);
  return (
    <div className="model">
      <canvas
        ref={ref}
        tabIndex={0}
        aria-label={[
          "Bamboo bansuri model.",
          pattern && describeHoles(pattern),
          "Drag or use left and right arrow keys to rotate.",
        ]
          .filter(Boolean)
          .join(" ")}
        onKeyDown={(e) => {
          if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
            e.preventDefault();
            setAngle((a) => a + (e.key === "ArrowLeft" ? -0.2 : 0.2));
          }
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = e.clientX;
        }}
        onPointerMove={(e) => {
          if (drag.current !== null) {
            const delta = e.clientX - drag.current;
            setAngle((a) => a + delta * 0.02);
            drag.current = e.clientX;
          }
        }}
        onLostPointerCapture={() => (drag.current = null)}
      />
      <span className="model-caption">⟳ &nbsp; Drag to rotate</span>
    </div>
  );
}
