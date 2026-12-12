import { routes } from "./routes";

const pages = new Set<string>(Object.values(routes).map((route) => route.path));

// Preserve native document navigation and its history, scroll and audio lifecycle.
// Engines without cross-document transitions get a short exit before following a link.
export function enableNavigationMotion(main: HTMLElement) {
  if ("PageSwapEvent" in window && "PageRevealEvent" in window) return () => {};
  let pending: Animation | undefined;
  let target = "";
  let recoveryTimer = 0;
  function follow(event: MouseEvent) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
    const link =
      event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>("a[href]")
        : null;
    if (
      !link ||
      link.hasAttribute("download") ||
      (link.target && link.target !== "_self")
    )
      return;
    if (
      link.origin !== location.origin ||
      !pages.has(link.pathname) ||
      link.pathname === location.pathname
    )
      return;
    if (
      !window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches ||
      typeof main.animate !== "function"
    )
      return;
    event.preventDefault();
    target = link.href;
    if (pending && pending.playState !== "finished") return;
    window.clearTimeout(recoveryTimer);
    pending?.cancel();
    pending = main.animate(
      [
        {
          opacity: getComputedStyle(main).opacity,
          transform: getComputedStyle(main).transform,
        },
        { opacity: 0.1, transform: "translateY(-9px)" },
      ],
      { duration: 160, easing: "ease-in", fill: "forwards" },
    );
    pending.onfinish = () => {
      location.assign(target);
      // Hold the exit frame until pagehide; restore it if navigation was abandoned.
      recoveryTimer = window.setTimeout(() => {
        pending?.cancel();
        pending = undefined;
      }, 2000);
    };
  }
  document.addEventListener("click", follow);
  return () => {
    document.removeEventListener("click", follow);
    window.clearTimeout(recoveryTimer);
    pending?.cancel();
  };
}
