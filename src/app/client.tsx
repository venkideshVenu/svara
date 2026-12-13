import { createRoot, type Root } from "react-dom/client";
import { flushSync } from "react-dom";
import { PageLayout } from "./mount";
import PlayFlute from "../pages/PlayFlute";
import Home from "../pages/Home";
import Studio from "../pages/Studio";
import LiveListen from "../pages/LiveListen";
import Lessons from "../pages/Lessons";
import Instrument from "../pages/Instrument";
import { routes, legacyDestination, type Route } from "./routes";

const pages = {
  home: Home,
  "play-flute": PlayFlute,
  studio: Studio,
  "live-listen": LiveListen,
  lessons: Lessons,
  instrument: Instrument,
} satisfies Record<Route, typeof Studio>;

function routeAt(url: URL) {
  return (Object.keys(routes) as Route[]).find(
    (id) =>
      routes[id].path ===
      url.pathname.replace(/(?:index\.html|\/?)$/, "/").replace(/\/+/g, "/"),
  );
}

function visibleFlute(main: HTMLElement) {
  return Array.from(
    main.querySelectorAll<HTMLCanvasElement>(
      ".model:not(.metronome-model) canvas",
    ),
  ).find((canvas) => {
    const rect = canvas.getBoundingClientRect();
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      rect.bottom > 0 &&
      rect.top < window.innerHeight
    );
  });
}

const bookmark = location.pathname === "/" && legacyDestination(location.hash);
if (bookmark) location.replace(bookmark + location.search);
else start();

function start() {
  let root: Root;
  let current = routeAt(new URL(location.href)) ?? "home";
  let index = Number(history.state?.svaraIndex) || 0;
  const positions = new Map<number, number>();
  let clearTransition: (() => void) | undefined;
  let transitionSequence = 0;
  history.replaceState({ ...history.state, svaraIndex: index }, "");
  history.scrollRestoration = "manual";

  function render(id: Route) {
    const Page = pages[id];
    flushSync(() => root.render(<PageLayout id={id} Page={Page} />));
    document.title = routes[id].label + " · Svara";
  }

  function mount() {
    root = createRoot(document.getElementById("root")!);
    render(current);
  }

  mount();

  function navigate(id: Route, url: URL, traverse: boolean) {
    clearTransition?.();
    clearTransition = undefined;
    const sequence = ++transitionSequence;
    const main = document.querySelector("main")!;
    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const supportsTransition =
      !reduceMotion && typeof document.startViewTransition === "function";

    positions.set(index, window.scrollY);
    const next = traverse ? Number(history.state?.svaraIndex) || 0 : index + 1;
    const back = next < index;
    if (!traverse) history.pushState({ svaraIndex: next }, "", url.href);
    index = next;
    current = id;

    const oldFlute = supportsTransition ? visibleFlute(main) : undefined;
    if (oldFlute) oldFlute.style.viewTransitionName = "bansuri";

    let newFlute: HTMLCanvasElement | undefined;
    const update = () => {
      render(id);
      const incoming = document.querySelector("main")!;
      incoming.focus({ preventScroll: true });
      window.scrollTo(0, traverse ? (positions.get(index) ?? 0) : 0);
      newFlute = oldFlute ? visibleFlute(incoming) : undefined;
      if (newFlute) newFlute.style.viewTransitionName = "bansuri";
    };

    if (!supportsTransition) {
      update();
      return;
    }

    const rootElement = document.documentElement;
    rootElement.dataset.transitionDirection = back ? "back" : "forward";
    const transition = document.startViewTransition(update);
    const cleanup = () => {
      oldFlute?.style.removeProperty("view-transition-name");
      newFlute?.style.removeProperty("view-transition-name");
      if (sequence !== transitionSequence) return;
      delete rootElement.dataset.transitionDirection;
      clearTransition = undefined;
    };
    clearTransition = cleanup;
    void transition.finished.then(cleanup, cleanup);
  }

  document.addEventListener("click", (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey ||
      event.metaKey
    )
      return;
    const link =
      event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>("a[href]")
        : null;
    if (
      !link ||
      link.hasAttribute("download") ||
      (link.target && link.target !== "_self") ||
      link.origin !== location.origin
    )
      return;
    const url = new URL(link.href),
      id = routeAt(url);
    if (!id || url.hash) return;
    event.preventDefault();
    if (id !== current || url.href !== location.href) navigate(id, url, false);
    else window.scrollTo(0, 0);
  });

  window.addEventListener("popstate", () => {
    const url = new URL(location.href),
      id = routeAt(url);
    if (id && (id !== current || history.state?.svaraIndex !== index))
      navigate(id, url, true);
  });

  window.addEventListener("hashchange", () => {
    const target =
      location.pathname === "/" && legacyDestination(location.hash);
    if (target) location.replace(target + location.search);
  });

  window.addEventListener("pagehide", () => {
    clearTransition?.();
    root.unmount();
  });

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) mount();
  });
}
