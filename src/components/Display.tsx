import type { ReactNode } from "react";

/** Figma "Chip/Outlined": a status label, colored by tone. */
export function Chip({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "success" | "warning" | "error" | "info" }) {
  return <span className={`ac-chip ac-chip--${tone}`}>{children}</span>;
}

/** Initials avatar used in the View Invitation table ("MS", "SB" …). */
export function Avatar({ name }: { name: string }) {
  const initials = name
    .split(/[.\s@]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  return (
    <span className="ac-avatar" aria-hidden="true">
      {initials}
    </span>
  );
}
