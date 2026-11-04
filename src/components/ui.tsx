import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`editorial-label ${className}`}>{children}</span>;
}

export function GoldLink({
  to,
  children,
  className = "",
}: {
  to: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link to={to} className={`btn-battle-hero ${className}`}>
      {children}
    </Link>
  );
}

export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`bg-[var(--bg-card)] border border-[var(--border-ink)] rounded-[var(--radius)] p-[18px] shadow-[var(--shadow-hard)] ${className}`}
    >
      {children}
    </section>
  );
}
