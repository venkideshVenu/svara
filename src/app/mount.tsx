import { useState, type ComponentType } from "react";
import { Icon } from "../ui/Icon";
import { useInstrument } from "../audio/useInstrument";
import { readStored, save } from "./storage";
import { routes, type Route } from "./routes";
import "../style.css";
import "./motion.css";
import { LayoutEditing } from "./Workspace";

export interface PracticeProps {
  audio: ReturnType<typeof useInstrument>;
  base: number;
  setBase: (midi: number) => void;
}
export function PageLayout({
  id,
  Page,
}: {
  id: Route;
  Page: ComponentType<PracticeProps>;
}) {
  const [editingId, setEditingId] = useState<Route | null>(null);
  const editing = editingId === id;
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
                  aria-current={route === routes[id] ? "page" : undefined}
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
              onClick={() => setEditingId(editing ? null : id)}
            >
              {editing ? "Done arranging" : "Arrange layout"}
            </button>
          )}
          <span className="keybadge">
            <i /> C natural
          </span>
        </div>
      </header>
      <PageSession key={id} id={id} Page={Page} editing={editing} />
    </>
  );
}

function PageSession({
  id,
  Page,
  editing,
}: {
  id: Route;
  Page: ComponentType<PracticeProps>;
  editing: boolean;
}) {
  const audio = useInstrument();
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
      <a className="skip-link" href="#main-content">Skip to content</a>
      <main id="main-content" data-page={id} tabIndex={-1}>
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
