import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CategoryRail } from "../components/CategoryRail";
import { SidebarFrame } from "../components/SidebarFrame";
import { issues } from "../data/content";
import { paths } from "../paths";
import { useSession } from "../state/session";
import { StepFrame } from "../components/StepFrame";

export function TopicSelectPage() {
  const navigate = useNavigate();
  const { currentIssue, selectIssue } = useSession();
  const [filter, setFilter] = useState("all");
  const visible = issues.filter((issue) => filter === "all" || issue.topic === filter);

  return (
    <SidebarFrame
      label="분야"
      sidebar={
        <>
          <p className="sidebar-kicker">분야</p>
          <CategoryRail active={filter} onChange={setFilter} />
        </>
      }
    >
      <StepFrame step="STEP 1 / 4" code="TOPIC" title="CHOOSE THE CLASH">
        <h1 className="screen-headline" style={{ fontSize: "24px" }}>
          찬반을 정하기 전에 주제를 고르세요
        </h1>
        <p style={{ fontSize: "13.5px", color: "var(--ink-muted)", marginBottom: "14px" }}>
          사이드바에서 분야를 고르면 그 안의 논쟁만 남습니다. 주제를 정한 뒤 브리핑으로 넘어갑니다.
        </p>
        <div className="topic-pick-list">
          {visible.map((issue) => {
            const selected = issue.id === currentIssue.id;
            return (
              <button
                key={issue.id}
                type="button"
                className={`topic-pick ${selected ? "selected" : ""}`}
                onClick={() => selectIssue(issue.id)}
                aria-pressed={selected}
              >
                <span>{issue.topicKo}</span>
                <strong>{issue.title}</strong>
              </button>
            );
          })}
        </div>
        <button type="button" className="btn-battle-hero" onClick={() => navigate(paths.briefing)}>
          이 주제로 브리핑 보기 →
        </button>
      </StepFrame>
    </SidebarFrame>
  );
}
