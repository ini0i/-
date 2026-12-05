import { Link, Outlet, useLocation } from "react-router-dom";
import { ProfileAvatar } from "./ProfileAvatar";
import { profile } from "../data/content";
import { readDebateRecords, summarizeRecords } from "../lib/debateRecords";
import { paths } from "../paths";
import { useSession } from "../state/session";

function isNavActive(pathname: string, targetPath: string, isHome?: boolean, isBattle?: boolean) {
  if (isHome) {
    return pathname === paths.home;
  }
  if (isBattle) {
    return (
      pathname === paths.battle ||
      pathname === paths.topic ||
      pathname === paths.briefing ||
      pathname === paths.stance ||
      pathname === paths.arena ||
      pathname === paths.verdict
    );
  }
  return pathname === targetPath || pathname.startsWith(`${targetPath}/`);
}

export function AppShell() {
  const { pathname } = useLocation();
  const { userName, level, isOnboarded, avatarUrl } = useSession();
  const isStart = pathname === paths.start;

  const isHome = isNavActive(pathname, paths.home, true);
  const isToday = isNavActive(pathname, paths.today);
  const isBattle = isNavActive(pathname, paths.battle, false, true);
  const isRank = isNavActive(pathname, paths.rank);
  const isMe = isNavActive(pathname, paths.me);

  return (
    <div className="app-viewport">
      {/* Top Global App Header (Full Width with Inner Max-Width) */}
      <header className="top-header">
        <div className="header-inner">
          <Link to={paths.home} className="brand-mark">
            ISSUE TALK <span className="accent">BATTLE</span>
          </Link>

          {/* Desktop Navigation Links (Visible on >= 768px) */}
          <nav className="desktop-nav" aria-label="데스크톱 내비게이션" hidden={isStart}>
            <Link
              to={paths.home}
              className={`desktop-nav-link ${isHome ? "active" : ""}`}
              aria-label="홈"
              aria-current={isHome ? "page" : undefined}
            >
              <svg viewBox="0 0 24 24">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
            </Link>
            <Link
              to={paths.today}
              className={`desktop-nav-link ${isToday ? "active" : ""}`}
              aria-label="투데이"
              aria-current={isToday ? "page" : undefined}
            >
              <svg viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
            </Link>
            <Link
              to={paths.battle}
              className={`desktop-nav-link battle-btn ${isBattle ? "active" : ""}`}
              aria-label="배틀"
              aria-current={isBattle ? "page" : undefined}
            >
              <svg viewBox="0 0 24 24">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
            </Link>
            <Link
              to={paths.rank}
              className={`desktop-nav-link ${isRank ? "active" : ""}`}
              aria-label="랭킹"
              aria-current={isRank ? "page" : undefined}
            >
              <svg viewBox="0 0 24 24">
                <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path>
                <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path>
                <path d="M4 22h16"></path>
                <path d="M10 14.66V17c0 .55-.45 1-1 1H7c-.55 0-1-.45-1-1v-2.34"></path>
                <path d="M18 17v-2.34"></path>
                <path d="M6 9a6 6 0 0 0 12 0V4H6v5z"></path>
              </svg>
            </Link>
            <Link
              to={paths.me}
              className={`desktop-nav-link ${isMe ? "active" : ""}`}
              aria-label="내 정보"
              aria-current={isMe ? "page" : undefined}
            >
              <svg viewBox="0 0 24 24">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </Link>
          </nav>

          {/* Right Header Stats */}
          {isOnboarded ? (
          <div className="header-stats">
            <Link
              to={paths.me}
              className="stat-pill"
              title="내 디베이터 프로필"
              style={{ textDecoration: "none", color: "var(--ink)", cursor: "pointer" }}
            >
              <ProfileAvatar name={userName} src={avatarUrl} size={26} />
              <b>{userName}</b> <span style={{ color: "var(--crimson)", fontSize: "11px" }}>[{level}]</span>
            </Link>
            <div className="stat-pill" title="연속으로 연습한 날">
              🔥 {summarizeRecords(readDebateRecords()).streak}일
            </div>
            <div className="stat-pill" style={{ background: "var(--gold)" }} title="내 리그 티어">
              🏆 {profile.tier}
            </div>
          </div>
          ) : null}
        </div>
      </header>

      {/* Main Fullscreen / Widescreen Container */}
      <main className="app-screen-container">
        <div key={pathname} className="page-stage">
          <Outlet />
        </div>
      </main>

      {isStart ? null : (
      <nav className="bottom-nav" aria-label="모바일 내비게이션">
        <Link
          to={paths.home}
          className={`nav-btn ${isHome ? "active" : ""}`}
          aria-current={isHome ? "page" : undefined}
        >
          <svg viewBox="0 0 24 24">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
          <span>HOME</span>
        </Link>

        <Link
          to={paths.today}
          className={`nav-btn nav-today ${isToday ? "active" : ""}`}
          aria-current={isToday ? "page" : undefined}
        >
          <svg viewBox="0 0 24 24">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
          <span>TODAY</span>
        </Link>

        <Link
          to={paths.battle}
          className={`nav-btn nav-battle-hero ${isBattle ? "active" : ""}`}
          aria-current={isBattle ? "page" : undefined}
        >
          <div className="battle-circle-btn">
            <svg viewBox="0 0 24 24">
              <polygon points="5 3 19 12 5 21 5 3"></polygon>
            </svg>
          </div>
          <span className="battle-hero-label">BATTLE</span>
        </Link>

        <Link
          to={paths.rank}
          className={`nav-btn ${isRank ? "active" : ""}`}
          aria-current={isRank ? "page" : undefined}
        >
          <svg viewBox="0 0 24 24">
            <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path>
            <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path>
            <path d="M4 22h16"></path>
            <path d="M10 14.66V17c0 .55-.45 1-1 1H7c-.55 0-1-.45-1-1v-2.34"></path>
            <path d="M18 17v-2.34"></path>
            <path d="M6 9a6 6 0 0 0 12 0V4H6v5z"></path>
          </svg>
          <span>RANK</span>
        </Link>

        <Link
          to={paths.me}
          className={`nav-btn ${isMe ? "active" : ""}`}
          aria-current={isMe ? "page" : undefined}
        >
          <svg viewBox="0 0 24 24">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          <span>ME</span>
        </Link>
      </nav>
      )}
    </div>
  );
}
