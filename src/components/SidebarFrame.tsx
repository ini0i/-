import { useEffect, useState, type ReactNode } from "react";

const STORAGE_KEY = "issuetalk_sidebar_open";

export function SidebarFrame({
  label,
  sidebar,
  children,
}: {
  label: string;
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
      /* 저장이 막혀 있어도 화면 전환은 그대로 동작합니다. */
    }
  }, [open]);

  return (
    <div className={`with-sidebar${open ? "" : " is-collapsed"}`}>
      {open ? (
        <aside className="topic-sidebar" aria-label={label}>
          <div className="sidebar-toolbar">
            <button type="button" className="sidebar-hide-btn" onClick={() => setOpen(false)}>
              사이드바 숨기기
            </button>
          </div>
          {sidebar}
        </aside>
      ) : null}
      <div className="sidebar-main">
        {open ? null : (
          <button
            type="button"
            className="sidebar-show-btn"
            onClick={() => setOpen(true)}
            aria-expanded={false}
          >
            사이드바 열기
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
