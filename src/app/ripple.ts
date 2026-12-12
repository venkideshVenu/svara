// Both contours share vertices, so the browser can interpolate the reveal and
// its thin leading edge together without JavaScript running on every frame.
export function rippleFrames(
  width: number,
  height: number,
  x: number,
  y: number,
  back: boolean,
) {
  const reach =
    Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) * 1.04 + 8;
  const bounds = [
    "-2px -2px",
    `${width + 2}px -2px`,
    `${width + 2}px ${height + 2}px`,
    `-2px ${height + 2}px`,
  ];
  function contour(radius: number, phase: number, amplitude: number) {
    return Array.from({ length: 48 }, (_, i) => {
      const angle = (i * 2 * Math.PI) / 48;
      const r = Math.max(
        0,
        radius +
          amplitude *
            (Math.sin(3 * angle + phase) + 0.45 * Math.sin(5 * angle - phase)),
      );
      return `${(x + r * Math.cos(angle)).toFixed(1)}px ${(y + r * Math.sin(angle)).toFixed(1)}px`;
    });
  }
  function band(outer: string[], inner: string[]) {
    return `polygon(evenodd, ${[...outer, outer[0], ...inner, inner[0], outer[0]].join(",")})`;
  }
  const reveal: Keyframe[] = [],
    crest: Keyframe[] = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6,
      progress = back ? 1 - t : t;
    const radius = reach * progress;
    const amp = Math.sin(Math.PI * progress) * Math.min(11, reach * 0.018);
    const outer = contour(radius, progress * 4, amp);
    const inner = contour(
      Math.max(0, radius - 2 - amp * 0.8),
      progress * 4,
      amp,
    );
    reveal.push({
      offset: t,
      clipPath: back ? `polygon(${outer.join(",")})` : band(bounds, outer),
    });
    crest.push({
      offset: t,
      clipPath: band(outer, inner),
      opacity: 0.42 * Math.sin(t * Math.PI),
    });
  }
  return { reveal, crest };
}
