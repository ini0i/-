import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { paths } from "../paths";
import { useSession } from "../state/session";

type DebateAnalysis = {
  verdict: "승리" | "패배" | "무승부";
  score: number;
  logic: number;
  fluency: number;
  persuasion: number;
  rankNote: string;
  comment: string;
  tip: string;
  model: string;
  usedRecording: boolean;
};

export function VerdictPage() {
  const { userName, level, currentIssue, stance, transcripts } = useSession();
  const [analysis, setAnalysis] = useState<DebateAnalysis | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    const rounds = currentIssue.rounds.map((round) => {
      const spoken = transcripts[round.index].trim();
      const learnerSample = stance === "pro" ? round.aiLine : round.userLine;
      const opponent = stance === "con" ? round.aiLine : round.userLine;
      return {
        index: round.index,
        title: round.title,
        opponent,
        learner: spoken || learnerSample,
        fromRecording: Boolean(spoken),
      };
    });

    fetch("/api/gemini/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        userName,
        level,
        stance,
        topicKo: currentIssue.topicKo,
        title: currentIssue.title,
        rounds,
      }),
    })
      .then(async (response) => {
        const payload = (await response.json()) as DebateAnalysis & { error?: string };
        if (!response.ok) throw new Error(payload.error || "채점에 실패했습니다.");
        setAnalysis(payload);
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;
        setAnalysis(null);
        setError(reason instanceof Error ? reason.message : "채점에 실패했습니다.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [attempt, currentIssue, level, stance, transcripts, userName]);

  const rows = analysis
    ? [
        { label: "논리력 (Logic & Rebuttal)", value: analysis.logic },
        { label: "유창성 (Fluency & Speed)", value: analysis.fluency },
        { label: "설득력 (Persuasiveness)", value: analysis.persuasion },
      ]
    : [];

  return (
    <div className="stage-focus-container">
      <div className="funnel-header">
        <span className="funnel-step-badge">FINAL VERDICT</span>
        <Link to={paths.home} className="close-funnel-btn" aria-label="홈으로">
          ×
        </Link>
      </div>

      <div className="result-score-hero">
        {loading ? (
          <>
            <div className="victory-badge">GEMINI JUDGING</div>
            <div style={{ fontSize: "15px", fontWeight: 800, marginTop: "12px" }}>
              제미나이가 토론 발언을 채점하고 있습니다
            </div>
          </>
        ) : null}

        {error ? (
          <>
            <div className="victory-badge">연결 확인</div>
            <p style={{ fontSize: "14px", lineHeight: 1.6, margin: "14px 0" }}>{error}</p>
            <button type="button" className="btn-battle-hero" onClick={() => setAttempt((value) => value + 1)}>
              다시 채점하기
            </button>
          </>
        ) : null}

        {analysis ? (
          <>
            <div className="victory-badge">
              {analysis.verdict === "승리" ? "VICTORY 승리!" : analysis.verdict === "패배" ? "DEFEAT 패배" : "DRAW 무승부"}
            </div>
            <div style={{ fontSize: "13px", fontWeight: 800, color: "var(--ink-muted)" }}>
              Gemini 심사 · {analysis.model}
            </div>
            <div className="big-score">
              {analysis.score}
              <span className="score-grade">pt</span>
            </div>
            <div style={{ fontSize: "14px", fontWeight: 800, color: "var(--pro-color)" }}>
              {analysis.rankNote}
            </div>
            <div className="score-breakdown-table">
              {rows.map((item) => (
                <div key={item.label} className="breakdown-row">
                  <span style={{ fontSize: "13px", textAlign: "left", width: "180px" }}>{item.label}</span>
                  <div className="bar-wrap">
                    <div className="bar-fill" style={{ width: `${item.value}%` }} />
                  </div>
                  <span style={{ minWidth: "36px", textAlign: "right" }}>{item.value}점</span>
                </div>
              ))}
            </div>
          </>
        ) : null}
      </div>

      {analysis ? (
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-ink)",
            borderRadius: "12px",
            padding: "18px",
            fontSize: "13.5px",
            lineHeight: 1.55,
            boxShadow: "var(--shadow-hard)",
            marginBottom: "18px",
          }}
        >
          <b style={{ color: "var(--crimson)", display: "block", marginBottom: "6px" }}>Gemini 판정관 코멘트</b>
          {analysis.comment}
          <p style={{ margin: "12px 0 0", color: "var(--ink-muted)" }}>{analysis.tip}</p>
          {analysis.usedRecording ? null : (
            <p style={{ margin: "12px 0 0", color: "var(--ink-muted)" }}>
              이번 채점은 녹음된 발언이 없어, 이 주제의 예시 영어 발언으로 진행했습니다.
            </p>
          )}
        </div>
      ) : null}

      <Link to={paths.home} className="btn-battle-hero">
        홈으로 복귀하기 (Complete)
      </Link>
    </div>
  );
}
