import { Link } from "react-router-dom";
import { issueByDay, profile } from "../data/content";
import { paths } from "../paths";
import { useSession } from "../state/session";

export function BattleSetupPage() {
  const { day, mode, setMode } = useSession();
  const issue = issueByDay(day);
  const equipped = profile.cards.filter((card) => card.equipped);

  return (
    <div className="stage-focus-container">
      <span className="editorial-label">COMPETITIVE ARENA</span>
      <h1 className="screen-headline">배틀 모드 설정</h1>

      {/* VS Battle <-> AI Debate 전환 토글 */}
      <div className="mode-toggle-container">
        <button
          type="button"
          className={`mode-tab-btn ${mode === "ai" ? "active" : ""}`}
          onClick={() => setMode("ai")}
        >
          🤖 AI DEBATE 모드
        </button>
        <button
          type="button"
          className={`mode-tab-btn ${mode === "vs" ? "active" : ""}`}
          onClick={() => setMode("vs")}
        >
          ⚔️ VS BATTLE (1:1 PvP)
        </button>
      </div>

      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-ink)",
          borderRadius: "var(--radius)",
          padding: "24px",
          boxShadow: "var(--shadow-hard)",
          marginBottom: "20px",
        }}
      >
        <h3 style={{ fontSize: "18px", fontWeight: 800, marginBottom: "8px" }}>
          {mode === "ai" ? "AI 디베이트 모드 (옥스퍼드 3라운드)" : "실시간 VS Battle (1:1 매칭)"}
        </h3>
        <p
          style={{
            fontSize: "13.5px",
            color: "var(--ink-muted)",
            lineHeight: 1.5,
            marginBottom: "16px",
          }}
        >
          {mode === "ai"
            ? "옥스퍼드 룰 기반 3라운드 AI 심층 대결. 논리적 허점을 실시간으로 파고드는 AI 논객과 스파링을 진행합니다."
            : `${issue.clashLabel} 쟁점으로 전국 대학생/취준생과 실시간 음성 매칭. 레이팅 점수(RP)가 걸린 정규 시즌 승급전입니다.`}
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
          <div
            style={{
              fontSize: "12.5px",
              fontWeight: 700,
              background: "var(--bg-paper)",
              padding: "10px 12px",
              borderRadius: "8px",
              border: "1px solid var(--border-ink)",
            }}
          >
            <div style={{ color: "var(--ink-muted)", marginBottom: "2px" }}>🎯 매칭 알고리즘</div>
            <div style={{ color: "var(--crimson)", fontWeight: 800 }}>
              MMR {profile.mmr.toLocaleString("ko-KR")} 맞춤 난이도
            </div>
          </div>
          <div
            style={{
              fontSize: "12.5px",
              fontWeight: 700,
              background: "var(--bg-paper)",
              padding: "10px 12px",
              borderRadius: "8px",
              border: "1px solid var(--border-ink)",
            }}
          >
            <div style={{ color: "var(--ink-muted)", marginBottom: "2px" }}>🃏 보유 전략 카드</div>
            <div style={{ fontWeight: 800 }}>
              {equipped.map((c) => c.icon).join(" ")} {equipped.length}장 장착 완료
            </div>
          </div>
        </div>

        <Link to={paths.topic} className="btn-battle-hero">
          ▶ START BATTLE (주제 고르기)
        </Link>
      </div>

      {/* 3라운드 진행 규칙 인포 */}
      <div
        style={{
          background: "var(--bg-subtle)",
          border: "1.5px solid var(--border-ink)",
          borderRadius: "var(--radius)",
          padding: "18px",
        }}
      >
        <div
          style={{
            fontSize: "12.5px",
            fontWeight: 800,
            marginBottom: "10px",
            color: "var(--ink)",
          }}
        >
          3-ROUND DEBATE RULES (토론 규칙)
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: "8px",
            textAlign: "center",
            fontSize: "12px",
          }}
        >
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-ink)",
              borderRadius: "8px",
              padding: "12px 6px",
            }}
          >
            <b style={{ color: "var(--crimson)", fontSize: "13px" }}>R1. 주장</b>
            <div style={{ color: "var(--ink-muted)", marginTop: "4px" }}>60초 입론</div>
          </div>
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-ink)",
              borderRadius: "8px",
              padding: "12px 6px",
            }}
          >
            <b style={{ color: "var(--crimson)", fontSize: "13px" }}>R2. 반박</b>
            <div style={{ color: "var(--ink-muted)", marginTop: "4px" }}>45초 상호공방</div>
          </div>
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-ink)",
              borderRadius: "8px",
              padding: "12px 6px",
            }}
          >
            <b style={{ color: "var(--crimson)", fontSize: "13px" }}>R3. 마무리</b>
            <div style={{ color: "var(--ink-muted)", marginTop: "4px" }}>30초 요약</div>
          </div>
        </div>
      </div>
    </div>
  );
}
