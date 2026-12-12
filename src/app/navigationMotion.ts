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
  const start = "polygon(0% 0%,100% 0%,100% 100%,0% 100%)";
  const end = back
    ? "polygon(100% 0%,100% 0%,100% 100%,108% 100%)"
    : "polygon(0% 0%,-8% 0%,0% 100%,0% 100%)";
  const timing = { duration: 420, easing: "cubic-bezier(.45,0,.2,1)" };
  const releaseFlute = carryFlute(scene, main, top, timing);
  const wipe = layer.animate([{ clipPath: start }, { clipPath: end }], {
    ...timing,
    fill: "forwards",
  });
  const drift = scene.animate(
    [{ transform: "none" }, { transform: `translateX(${back ? 16 : -16}px)` }],
    timing,
  );
  const arrive = main.animate(
    [
      { transform: `translateY(6px) translateX(${back ? -12 : 12}px)` },
      { transform: "none" },
    ],
    timing,
  );
  function clear() {
    clearTimeout(deadline);
    releaseFlute?.();
    layer.remove();
    wipe.cancel();
    drift.cancel();
    arrive.cancel();
    done();
  }
  const deadline = window.setTimeout(clear, timing.duration + 90);
  wipe.onfinish = clear;
  return clear;
}
