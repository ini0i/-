import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { partnerById } from "../data/partners";
import { createDebateRecord, saveDebateRecord } from "../lib/debateRecords";
import { formatClock, listRecordings, noteRecordings, TAKE_GROUP_KEY, type RecordingClip } from "../lib/recordingStore";
import { BlobAudio } from "../components/AudioClip";
import { paths } from "../paths";
import { useSession } from "../state/session";

type DebateAnalysis = {
  verdict: "승리" | "패배" | "무승부";
  score: number;
  logic: number;
  fluency: number;
  persuasion: number;
  relevance: number | null;
  substance: number | null;
  coherence: number | null;
  rankNote: string;
  comment: string;
  tip: string;
  model: string;
  usedRecording: boolean;
  missedRounds: number[];
};

export function VerdictPage() {
  const { userName, level, currentIssue, stance, transcripts, partnerId } = useSession();
  const [analysis, setAnalysis] = useState<DebateAnalysis | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [saved, setSaved] = useState(false);
  const [clips, setClips] = useState<RecordingClip[]>([]);
  const practiceId = useRef(crypto.randomUUID());
  const takeGroup = useRef(sessionStorage.getItem(TAKE_GROUP_KEY) || "");

  useEffect(() => {
    const group = takeGroup.current;
    if (!group) return;
    let alive = true;
    void listRecordings()
      .then((rows) => {
        if (!alive) return;
        setClips(rows.filter((clip) => clip.debateId === group).sort((left, right) => (left.round ?? 9) - (right.round ?? 9)));
      })
      .catch(() => {
        if (alive) setClips([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    const rounds = currentIssue.rounds.map((round) => {
      const spoken = transcripts[round.index].trim();
      const opponent = stance === "con" ? round.aiLine : round.userLine;
      return {
        index: round.index,
        title: round.title,
        opponent,
        learner: spoken,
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
        if (controller.signal.aborted) return;
        const payload = (await response.json()) as DebateAnalysis & { error?: string };
        if (!response.ok) throw new Error(payload.error || "채점에 실패했습니다.");
        const lines = [1, 2, 3].map((index) => transcripts[index as 1 | 2 | 3].trim()) as [
          string,
          string,
          string,
        ];
        try {
          const group = takeGroup.current || practiceId.current;
          saveDebateRecord(
            createDebateRecord({
              id: `${practiceId.current}-${attempt}`,
              issueId: currentIssue.id,
              topicKo: currentIssue.topicKo,
              title: currentIssue.title,
              partnerName: partnerById(partnerId).name,
              level,
              stance: stance === "pro" ? "pro" : "con",
              lines,
              verdict: payload.verdict,
              score: payload.score,
              logic: payload.logic,
              fluency: payload.fluency,
              persuasion: payload.persuasion,
              comment: payload.comment,
              tip: payload.tip,
              usedRecording: lines.some(Boolean),
              takeGroup: group,
            }),
          );
          const review = [payload.comment, payload.tip].filter(Boolean).join("\n");
          void noteRecordings(group, review);
          setSaved(true);
        } catch {
          setSaved(false);
        }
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
  }, [attempt, currentIssue, level, partnerId, stance, transcripts, userName]);

  const rows = analysis
    ? [
        { label: "주제 적합성", value: analysis.relevance },
        { label: "내용 충분성", value: analysis.substance },
        { label: "개연성", value: analysis.coherence },
        { label: "논리력", value: analysis.logic },
        { label: "유창성", value: analysis.fluency },
        { label: "설득력", value: analysis.persuasion },
      ].filter((item) => item.value !== null)
    : [];
  const missedLabel = analysis?.missedRounds?.length
    ? `${analysis.missedRounds.join(", ")}라운드는 전사가 없어 채점에서 빠졌고, 승리로 인정하지 않습니다.`
    : "";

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
            <div className="victory-badge">AI JUDGING</div>
            <div style={{ fontSize: "15px", fontWeight: 800, marginTop: "12px" }}>
              AI가 토론 발언을 채점하고 있습니다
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
              AI 심사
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
          <b style={{ color: "var(--crimson)", display: "block", marginBottom: "6px" }}>AI 판정관 코멘트</b>
          {analysis.comment}
          <p style={{ margin: "12px 0 0", color: "var(--ink-muted)" }}>{analysis.tip}</p>
          {clips.length ? (
            <div className="verdict-clips">
              <b style={{ display: "block", margin: "14px 0 8px" }}>내 녹음 다시 듣기</b>
              {clips.map((clip) => (
                <div key={clip.id} className="verdict-clip">
                  <span>{clip.round ? `${clip.round}라운드` : "녹음"}</span>
                  <BlobAudio blob={clip.blob} label="다시 듣기" duration={formatClock(clip.durationSec)} />
                </div>
              ))}
            </div>
          ) : null}
          {analysis.usedRecording && missedLabel ? (
            <p style={{ margin: "12px 0 0", color: "var(--ink-muted)" }}>{missedLabel}</p>
          ) : null}
          {analysis.usedRecording ? null : (
            <p style={{ margin: "12px 0 0", color: "var(--ink-muted)" }}>
              말한 영어가 없어 예시 문장으로는 점수를 주지 않았습니다.
            </p>
          )}
          <p style={{ margin: "12px 0 0", color: "var(--ink-muted)" }}>
            {saved ? "이 브라우저의 내 정보에 연습 기록을 저장했습니다." : "연습 기록을 저장하지 못했습니다."}
          </p>
        </div>
      ) : null}

      <Link to={paths.home} className="btn-battle-hero">
        홈으로 복귀하기 (Complete)
      </Link>
    </div>
  );
}
