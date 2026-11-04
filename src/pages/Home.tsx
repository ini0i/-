import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CategoryRail } from "../components/CategoryRail";
import { SidebarFrame } from "../components/SidebarFrame";
import { issues } from "../data/content";
import { paths } from "../paths";
import { useSession } from "../state/session";

export function HomePage() {
  const navigate = useNavigate();
  const { userName, userAge, level, currentIssue, selectIssue } = useSession();
  const [topicFilter, setTopicFilter] = useState("all");

  const filteredIssues = issues.filter(
    (issue) => topicFilter === "all" || issue.topic === topicFilter,
  );

  function handleRandomIssue() {
    const randomIdx = Math.floor(Math.random() * issues.length);
    selectIssue(issues[randomIdx].id);
  }

  return (
    <SidebarFrame
      label="쟁점 목록"
      sidebar={
        <>
          <p className="sidebar-kicker">분야</p>
          <CategoryRail active={topicFilter} onChange={setTopicFilter} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "4px 6px 0" }}>
            <p className="sidebar-kicker" style={{ margin: 0 }}>쟁점</p>
            <button
              type="button"
              onClick={handleRandomIssue}
              style={{
                fontSize: "11px",
                fontWeight: 800,
                background: "transparent",
                color: "var(--crimson)",
                border: "none",
                cursor: "pointer",
              }}
            >
              랜덤
            </button>
          </div>
          <div className="sidebar-topics">
            {filteredIssues.map((item) => {
              const isSelected = item.id === currentIssue.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`sidebar-topic ${isSelected ? "selected" : ""}`}
                  onClick={() => selectIssue(item.id)}
                  aria-pressed={isSelected}
                >
                  <span>{item.topicKo}</span>
                  <strong>{item.title}</strong>
                </button>
              );
            })}
          </div>
        </>
      }
    >
        <div className="home-main">
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-ink)",
              borderRadius: "var(--radius)",
              padding: "14px 18px",
              boxShadow: "var(--shadow-hard-sm)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
              flexWrap: "wrap",
              gap: "10px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "50%",
                  background: "var(--gold)",
                  border: "1px solid var(--border-ink)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 900,
                  fontSize: "16px",
                }}
              >
                {userName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: "15px", fontWeight: 800 }}>
                  반갑습니다, <span style={{ color: "var(--crimson)" }}>{userName}</span>님! ({userAge}세)
                </div>
                <div style={{ fontSize: "12px", color: "var(--ink-muted)", fontWeight: 700 }}>
                  현재 설정: <b>{level} 단계</b> · 옥스퍼드 룰 3라운드 실전 디베이트
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate(paths.start)}
              style={{
                padding: "6px 14px",
                fontSize: "12px",
                fontWeight: 800,
                background: "var(--bg-subtle)",
                border: "1px solid var(--border-ink)",
                borderRadius: "999px",
                cursor: "pointer",
              }}
            >
              내 정보 재설정
            </button>
          </div>
      <span className="editorial-label">TODAY'S CLASH · {currentIssue.clashLabel}</span>
      <h1 className="screen-headline">오늘의 핵심 쟁점</h1>

          <article className="today-topic-card">
            <div className="today-tag-bar">
              <span className="category-chip">
                {currentIssue.topicEn} · {currentIssue.topicKo}
              </span>
              <span className="topic-date">
                {currentIssue.date} ISSUE #{currentIssue.issueNo}
              </span>
            </div>

            <h2 className="topic-title">{currentIssue.title}</h2>
            <p className="topic-quote">"{currentIssue.prompt}"</p>

            {/* 찬반 대결 배너 */}
            <div className="versus-banner">
              <div className="side-box pro">
                PRO 찬성 {currentIssue.proPercent}%
                <br />
                <small style={{ fontSize: "11px", fontWeight: 600 }}>{currentIssue.proPoint}</small>
              </div>
              <div className="vs-circle">VS</div>
              <div className="side-box con">
                CON 반대 {currentIssue.conPercent}%
                <br />
                <small style={{ fontSize: "11px", fontWeight: 600 }}>{currentIssue.conPoint}</small>
              </div>
            </div>

            {/* 통계 요약 행 */}
            <div className="topic-stats-row" style={{ marginTop: "16px" }}>
              <span>참여 토론 {currentIssue.debateCount.toLocaleString("ko-KR")}건</span>
              <span>평균 스코어 {currentIssue.averageScore.toFixed(1)}pt</span>
            </div>

            {/* 배틀 스타트 버튼 */}
            <Link to={paths.topic} className="btn-battle-hero">
              ▶ 주제 고르고 배틀 시작
            </Link>
          </article>
        </div>
    </SidebarFrame>
  );
}
