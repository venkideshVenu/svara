import { rippleFrames } from "./ripple";
// A visual-only copy lets the outgoing page release its microphone immediately.
// Copy canvas pixels explicitly: cloneNode copies canvas elements but not their images.
export function captureScene(main: HTMLElement) {
  const layer = document.createElement("div");
  layer.className = "route-curtain";
  layer.inert = true;
  layer.setAttribute("aria-hidden", "true");
  const scene = main.cloneNode(true) as HTMLElement;
  const rect = main.getBoundingClientRect();
  Object.assign(scene.style, {
    position: "absolute",
    width: rect.width + "px",
    top: rect.top + "px",
    left: rect.left + "px",
    margin: "0",
  });
  for (const element of Array.from(scene.querySelectorAll("[id]")))
    element.removeAttribute("id");
  const canvases = scene.querySelectorAll("canvas");
  main.querySelectorAll("canvas").forEach((canvas, i) => {
    if (canvas.width && canvas.height)
      canvases[i].getContext("2d")?.drawImage(canvas, 0, 0);
  });
  layer.append(scene);
  return layer;
}

function visibleFlute(parent: HTMLElement, top: number) {
  return Array.from(
    parent.querySelectorAll<HTMLCanvasElement>(".model canvas"),
  ).find((canvas) => {
    const rect = canvas.getBoundingClientRect();
    return (
      rect.height > 0 &&
      rect.width > 0 &&
      rect.top >= top - 8 &&
      rect.bottom <= innerHeight + 8
    );
  });
}

function carryFlute(
  scene: HTMLElement,
  main: HTMLElement,
  top: number,
  timing: KeyframeAnimationOptions,
) {
  const from = visibleFlute(scene, top),
    to = visibleFlute(main, top);
  if (!from || !to) return;
  const a = from.getBoundingClientRect(),
    b = to.getBoundingClientRect();
  // The instrument is centered in its canvas and drawn with a uniform scale.
  const scale =
    Math.min(b.width / 520, b.height / 240) /
    Math.min(a.width / 520, a.height / 240);
  Object.assign(from.style, {
    position: "fixed",
    left: a.left + "px",
    top: a.top + "px",
    width: a.width + "px",
    height: a.height + "px",
    pointerEvents: "none",
    zIndex: "5",
  });
  from.setAttribute("aria-hidden", "true");
  document.body.append(from);
  to.style.visibility = "hidden";
  const dx = b.left + b.width / 2 - a.left - a.width / 2,
    dy = b.top + b.height / 2 - a.top - a.height / 2;
  const travel = from.animate(
    [
      { transform: "none" },
      {
        offset: 0.5,
        transform: `translate(${dx * 0.5}px,${dy * 0.5 - Math.min(22, Math.hypot(dx, dy) * 0.08)}px) scale(${Math.sqrt(scale)})`,
      },
      { transform: `translate(${dx}px,${dy}px) scale(${scale})` },
    ],
    { ...timing, fill: "forwards" },
  );
  return () => {
    to.style.removeProperty("visibility");
    from.remove();
    travel.cancel();
  };
}

export function revealScene(
  layer: HTMLElement,
  main: HTMLElement,
  back: boolean,
  done: () => void,
) {
  // The header remains the real, interactive header during the reveal.
  const top = Math.max(
    0,
    document.querySelector("header")!.getBoundingClientRect().bottom,
  );
  layer.style.top = top + "px";
  const scene = layer.firstElementChild as HTMLElement;
  scene.style.top = parseFloat(scene.style.top) - top + "px";
  document.body.append(layer);
  const rect = layer.getBoundingClientRect();
  const source = visibleFlute(
    back ? main : scene,
    top,
  )?.getBoundingClientRect();
  const x = source ? source.left + source.width * 0.5 : rect.width * 0.5;
  const y = source
    ? source.top + source.height * 0.5 - top
    : rect.height * 0.38;
  const frames = rippleFrames(rect.width, rect.height, x, y, back);
  const timing = {
    duration: 480,
    easing: "cubic-bezier(.35,.03,.22,1)",
    fill: "both" as const,
  };
  const releaseFlute = carryFlute(scene, main, top, timing);
  const crest = document.createElement("div");
  crest.className = "route-wave";
  crest.style.top = top + "px";
  crest.setAttribute("aria-hidden", "true");
  document.body.append(crest);
  const wipe = layer.animate(frames.reveal, timing);
  const glint = crest.animate(frames.crest, timing);
  function clear() {
    clearTimeout(deadline);
    releaseFlute?.();
    layer.remove();
    wipe.cancel();
    crest.remove();
    glint.cancel();
    done();
  }
  const deadline = window.setTimeout(clear, timing.duration + 55);
  wipe.onfinish = clear;
  return clear;
}
