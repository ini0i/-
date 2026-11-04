import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { paths } from "../paths";

export function StepFrame({
  step,
  code,
  title,
  children,
}: {
  step: string;
  code?: string;
  title?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-4">
      <div className="funnel-header">
        <span className="funnel-step-badge">
          {code ? `${step} · ${code}` : step}
        </span>
        <Link
          to={paths.battle}
          aria-label="닫기"
          className="close-funnel-btn"
        >
          ×
        </Link>
      </div>
      {title ? <span className="editorial-label">{title}</span> : null}
      {children}
    </div>
  );
}
