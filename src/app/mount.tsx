import { useState, type ComponentType } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { Icon } from "../ui/Icon";
import { useInstrument } from "../audio/useInstrument";
import { readStored, save } from "./storage";
import { legacyDestination, routes, type Route } from "./routes";
import "../style.css";
import "./motion.css";
import { enableNavigationMotion } from "./navigationMotion";
import { LayoutEditing } from "./Workspace";

export interface PracticeProps {
  audio: ReturnType<typeof useInstrument>;
  base: number;
  setBase: (midi: number) => void;
}
function PageLayout({
  id,
  Page,
}: {
  id: Route;
  Page: ComponentType<PracticeProps>;
}) {
  const audio = useInstrument();
  const [editing, setEditing] = useState(false);
  const [base, setReference] = useState(() =>
    readStored("svara-octave") === "4" ? 60 : 72,
  );
  const current = routes[id];
  function setBase(midi: number) {
    setReference(midi);
    save("svara-octave", midi === 60 ? "4" : "5");
  }
  return (
    <>
      <header>
        <div className="topbar">
          <a
            className="brand"
            href={routes.home.path}
            aria-label="Svara home"
            aria-current={id === "home" ? "page" : undefined}
          >
            <span className="brandmark">
              <Icon name="wave" size={24} />
            </span>
            Svara<span className="branddot">.</span>
          </a>
          <nav aria-label="Main navigation">
            {Object.values(routes)
              .filter((route) => route !== routes.home)
              .map((route) => (
                <a
                  key={route.path}
                  href={route.path}
                  aria-current={route === current ? "page" : undefined}
                >
                  <Icon name={route.icon} size={16} />
                  {route.label}
                </a>
              ))}
          </nav>
          {id !== "home" && (
            <button
              className="layout-toggle"
              aria-pressed={editing}
              onClick={() => setEditing(!editing)}
            >
              {editing ? "Done arranging" : "Arrange layout"}
            </button>
          )}
          <span className="keybadge">
            <i /> C natural
          </span>
        </div>
      </header>
      <main data-page={id}>
        {id !== "home" && (
          <div className="heading">
            <span className="eyebrow">
              <span className="rule" /> BANSURI STUDIO
            </span>
            <h1>{current.title}</h1>
            <p>{current.description}</p>
          </div>
        )}
        {audio.error && (
          <div role="alert" className="alert">
            {audio.error}
          </div>
        )}
        <LayoutEditing.Provider value={editing}>
          <Page audio={audio} base={base} setBase={setBase} />
        </LayoutEditing.Provider>
        <footer>
          <span>Svara · Bansuri practice studio</span>
          <span>
            <i /> Audio stays on your device
          </span>
        </footer>
      </main>
    </>
  );
}
export function mountPage(id: Route, Page: ComponentType<PracticeProps>) {
  function redirectBookmark() {
    const target = legacyDestination(location.hash);
    if (id !== "home" || !target) return false;
    location.replace(target + location.search);
    return true;
  }
  if (redirectBookmark()) return;
  window.addEventListener("hashchange", redirectBookmark);
  function mount() {
    const root = createRoot(document.getElementById("root")!);
    // Commit the destination before the browser captures its navigation snapshot.
    flushSync(() => root.render(<PageLayout id={id} Page={Page} />));
    const disposeMotion = enableNavigationMotion(
      document.querySelector("main")!,
    );
    // Release microphone tracks and audio clocks even when the browser caches this document.
    window.addEventListener(
      "pagehide",
      () => {
        disposeMotion();
        root.unmount();
      },
      { once: true },
    );
  }
  mount();
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) mount();
  });
}
