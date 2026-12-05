import { useEffect, useState, type ReactNode } from "react";

const STORAGE_KEY = "issuetalk_sidebar_open";

export function SidebarFrame({
  sidebar,
  children,
}: {
  label?: string;
  sidebar: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) !== "0";
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, open ? "1" : "0");
    } catch {
      // 저장을 못 해도 화면은 그대로 둡니다.
    }
  }, [open]);

  return (
    <div className={`with-sidebar ${open ? "" : "is-collapsed"}`}>
      {open ? <aside className="topic-sidebar">{sidebar}</aside> : null}
      <button
        type="button"
        className={`sidebar-toggle ${open ? "is-open" : ""}`}
        aria-expanded={open}
        aria-label={open ? "목록 닫기" : "목록 열기"}
        onClick={() => setOpen((value) => !value)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      <div className="sidebar-main">{children}</div>
    </div>
  );
}
