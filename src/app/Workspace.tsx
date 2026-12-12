import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { readStored, save } from "./storage";
import type { Route } from "./routes";

export const LayoutEditing = createContext(false);
interface SectionProps {
  id: string;
  label: string;
  wide?: boolean;
  children: ReactNode;
}
export function WorkspaceSection({ children }: SectionProps) {
  return <>{children}</>;
}
function reconcileOrder(ids: string[], stored: string | null) {
  let saved: unknown;
  try {
    saved = JSON.parse(stored ?? "null");
  } catch {
    return ids;
  }
  if (!Array.isArray(saved)) return ids;
  return [
    ...new Set([
      ...saved.filter((id): id is string => ids.includes(id)),
      ...ids,
    ]),
  ];
}

export function Workspace({
  page,
  children,
  className = "",
}: {
  page: Route;
  children: ReactNode;
  className?: string;
}) {
  const editing = useContext(LayoutEditing);
  const sections = Children.toArray(children).filter(
    (child): child is ReactElement<SectionProps> =>
      isValidElement<SectionProps>(child) && child.type === WorkspaceSection,
  );
  const ids = sections.map((section) => section.props.id);
  const key = "svara-layout-" + page;
  const [order, setOrder] = useState(() =>
    reconcileOrder(ids, readStored(key)),
  );
  const dragged = useRef<string | null>(null);
  const [message, announce] = useState("");
  function move(id: string, to: number) {
    const next = order.filter((item) => item !== id);
    next.splice(to, 0, id);
    setOrder(next);
    save(key, JSON.stringify(next));
    announce(
      sections.find((section) => section.props.id === id)?.props.label +
        " moved to position " +
        (to + 1),
    );
  }
  return (
    <div
      className={"workspace " + className}
      data-editing={editing || undefined}
    >
      {order.map((id, index) => {
        const section = sections.find((child) => child.props.id === id);
        if (!section) return null;
        const { wide, label } = section.props;
        return (
          <div
            key={id}
            data-section={id}
            className={"workspace-section" + (wide ? " wide" : "")}
            onDragOver={(e) => {
              if (editing && dragged.current) e.preventDefault();
            }}
            onDrop={(e) => {
              if (editing && dragged.current) {
                e.preventDefault();
                move(dragged.current, index);
                dragged.current = null;
              }
            }}
          >
            {editing && (
              <div className="move-tools">
                <span
                  draggable
                  onDragStart={(e) => {
                    dragged.current = id;
                    e.dataTransfer.setData("text/plain", id);
                    e.dataTransfer.effectAllowed = "move";
                  }}
                  onDragEnd={() => {
                    dragged.current = null;
                  }}
                >
                  ⠿ {label}
                </span>
                <button
                  disabled={index === 0}
                  aria-label={"Move " + label + " earlier"}
                  onClick={() => move(id, index - 1)}
                >
                  ←
                </button>
                <button
                  disabled={index === order.length - 1}
                  aria-label={"Move " + label + " later"}
                  onClick={() => move(id, index + 1)}
                >
                  →
                </button>
              </div>
            )}
            {section}
          </div>
        );
      })}
      <span className="sr-only" aria-live="polite">
        {message}
      </span>
    </div>
  );
}
