import { useState } from "react";
import { Link } from "react-router-dom";
import { issues, levels } from "../data/content";
import { paths } from "../paths";
import { useSession } from "../state/session";
import { StepFrame } from "../components/StepFrame";

export function BriefingPage() {
  const { currentIssue, level, setLevel, selectIssue } = useSession();
  const [showTopicPicker, setShowTopicPicker] = useState(false);

  return (
    <div className="stage-focus-container">
      <StepFrame step="STEP 2 / 4" code="BRIEFING" title="ISSUE BRIEFING">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px", flexWrap: "wrap" }}>
          <div>
            <span
              className="category-chip"
              style={{ marginBottom: "6px", display: "inline-block" }}
            >
              {currentIssue.topicEn} · {currentIssue.topicKo}
            </span>
            <h2 style={{ fontSize: "22px", fontWeight: 800, lineHeight: 1.3, marginBottom: "8px" }}>
              {currentIssue.briefingTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowTopicPicker((prev) => !prev)}
            style={{
              padding: "6px 12px",
              fontSize: "12px",
              fontWeight: 800,
              background: "var(--bg-subtle)",
              border: "1.5px solid var(--border-ink)",
              borderRadius: "6px",
              cursor: "pointer",
              boxShadow: "var(--shadow-hard-sm)",
            }}
          >
            {showTopicPicker ? "주제 목록 닫기 ▲" : "다른 주제로 변경 ↺"}
          </button>
        </div>

        {/* 토론 주제 변경 서랍 */}
        {showTopicPicker && (
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-ink)",
              borderRadius: "10px",
              padding: "14px",
              marginBottom: "16px",
              boxShadow: "var(--shadow-hard-sm)",
              animation: "fadeIn 0.2s ease-out",
            }}
          >
            <div style={{ fontSize: "12.5px", fontWeight: 800, marginBottom: "8px", color: "var(--ink)" }}>
              🎯 토론할 주제를 선택하세요:
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                gap: "8px",
                maxHeight: "260px",
                overflowY: "auto",
              }}
            >
              {issues.map((item) => {
                const isSelected = item.id === currentIssue.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      selectIssue(item.id);
                      setShowTopicPicker(false);
                    }}
                    style={{
                      background: isSelected ? "var(--gold)" : "var(--bg-paper)",
                      border: "1.5px solid var(--border-ink)",
                      borderRadius: "6px",
                      padding: "8px 10px",
                      textAlign: "left",
                      cursor: "pointer",
                      fontSize: "12px",
                      fontWeight: 800,
                    }}
                  >
                    <span style={{ fontSize: "10px", color: "var(--crimson)", display: "block" }}>
                      [{item.topicKo}]
                    </span>
                    {item.title}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <p style={{ fontSize: "13.5px", color: "var(--ink-muted)", marginBottom: "12px" }}>
          원활한 영어 토론을 위해 배경지식과 필수 표현을 사전 숙지하세요.
        </p>

        {/* 난이도 선택 */}
        <div className="level-pills">
          {levels.map((item) => {
            const isSelected = item.code === level;
            return (
              <button
                key={item.code}
                type="button"
                className={`level-pill ${isSelected ? "active" : ""}`}
                onClick={() => setLevel(item.code)}
              >
                {item.label} ({item.code})
              </button>
            );
          })}
        </div>

        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-ink)",
            borderRadius: "12px",
            padding: "18px",
            fontSize: "13.5px",
            lineHeight: 1.55,
            marginBottom: "16px",
            boxShadow: "var(--shadow-hard)",
          }}
        >
          <b>핵심 쟁점 요약:</b>
          <br />
          {currentIssue.summary[level]}
          <div
            style={{
              marginTop: "12px",
              paddingTop: "10px",
              borderTop: "1px dashed var(--border-light)",
              fontWeight: 700,
              color: "var(--crimson)",
            }}
          >
            📌 필수 키워드: {currentIssue.keywords.join(", ")}
          </div>
        </div>

        <Link to={paths.stance} className="btn-battle-hero">
          찬반 입장 배정받기 →
        </Link>
      </StepFrame>
    </div>
  );
}
