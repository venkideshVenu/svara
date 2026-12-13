import { Children, isValidElement, type ReactElement, type ReactNode } from "react";

interface SectionProps {
  id: string;
  label: string;
  wide?: boolean;
  children: ReactNode;
}

export function WorkspaceSection({ children }: SectionProps) {
  return <>{children}</>;
}

export function Workspace({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const sections = Children.toArray(children).filter(
    (child): child is ReactElement<SectionProps> =>
      isValidElement<SectionProps>(child) && child.type === WorkspaceSection,
  );

  return (
    <div className={"workspace " + className}>
      {sections.map(({ props }) => (
        <div
          key={props.id}
          data-section={props.id}
          className={"workspace-section" + (props.wide ? " wide" : "")}
          role="group"
          aria-label={props.label}
        >
          {props.children}
        </div>
      ))}
    </div>
  );
}
