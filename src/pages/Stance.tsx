import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { paths } from "../paths";
import { useSession } from "../state/session";
import { StepFrame } from "../components/StepFrame";

export function StancePage() {
  const { currentIssue, stance, rollStance } = useSession();
  const [isFlipping, setIsFlipping] = useState(true);

  useEffect(() => {
    rollStance();
    const timer = window.setTimeout(() => setIsFlipping(false), 450);
    return () => window.clearTimeout(timer);
  }, [currentIssue.id, rollStance]);

  function triggerReroll() {
    setIsFlipping(true);
    window.setTimeout(() => {
      rollStance();
      window.setTimeout(() => setIsFlipping(false), 220);
    }, 180);
  }

  const isPro = stance === "pro";

  return (
    <div className="stage-focus-container">
      <StepFrame step="STEP 3 / 4" code="STANCE" title="RANDOM ASSIGNMENT">
        <h2 style={{ fontSize: "22px", fontWeight: 800, marginBottom: "8px" }}>
          {currentIssue.topicKo} 주제의 찬반 입장
        </h2>
        <p style={{ fontSize: "13.5px", color: "var(--ink-muted)", marginBottom: "16px" }}>
          주제를 고른 뒤에 입장이 정해집니다. 실전처럼 시스템이 찬성 또는 반대를 배정합니다.
        </p>

        <div className="stance-roulette-box">
          <div
            className={`stance-card-anim ${isPro ? "pro" : "con"}`}
            style={{
              transform: isFlipping ? "rotateY(180deg) scale(0.88)" : "rotateY(0deg) scale(1)",
            }}
          >
            <span style={{ fontSize: "40px", marginBottom: "6px" }}>⚖️</span>
            <div style={{ fontFamily: "var(--font-editorial)", fontSize: "26px", fontWeight: 900 }}>
              {isPro ? "PRO" : "CON"}
            </div>
            <div style={{ fontSize: "13.5px", fontWeight: 800, marginTop: "4px" }}>
              {isPro ? "[찬성 입장]" : "[반대 입장]"}
            </div>
          </div>

          <div
            style={{
              fontSize: "15px",
              fontWeight: 800,
              color: "var(--ink)",
              minHeight: "44px",
              lineHeight: 1.45,
            }}
          >
            {isPro
              ? `“${currentIssue.proPoint}” 쪽을 영어로 방어하세요!`
              : currentIssue.conDefense}
          </div>

          <button type="button" onClick={triggerReroll} className="ghost-button">
            입장 다시 배정
          </button>
        </div>

        <Link to={paths.arena} className="btn-battle-hero">
          배틀 룸 입장 (3라운드) ▶
        </Link>
      </StepFrame>
    </div>
  );
}
