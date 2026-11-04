import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { paths } from "../paths";
import { useDebateMic } from "../hooks/useDebateMic";
import { useSession } from "../state/session";
import type { RoundIndex } from "../types";

const roundClock: Record<RoundIndex, number> = { 1: 60, 2: 45, 3: 30 };

type CardId = "stat" | "hint" | "time";

export function ArenaPage() {
  const navigate = useNavigate();
  const { currentIssue, round, setRound, mode, stance, transcripts, setTranscript } = useSession();
  const current = currentIssue.rounds.find((item) => item.index === round) ?? currentIssue.rounds[0];
  const mic = useDebateMic(round);
  const [seconds, setSeconds] = useState(roundClock[round]);
  const [used, setUsed] = useState<CardId[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [typed, setTyped] = useState("");

  const aiScript = stance === "con" ? current.aiLine : current.userLine;
  const aiRole = stance === "con" ? current.aiRole : "AI CONTENDER (반대 측)";
  const myRole = stance === "pro" ? "MY TURN (찬성 측 발언)" : "MY TURN (반대 측 발언)";

  useEffect(() => {
    setSeconds(roundClock[round]);
  }, [round]);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  useEffect(() => {
    setTyped("");
    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setTyped(aiScript.slice(0, index));
      if (index >= aiScript.length) window.clearInterval(timer);
    }, 28);
    return () => window.clearInterval(timer);
  }, [aiScript, round]);

  useEffect(() => {
    if (mic.transcript) setTranscript(round, mic.transcript);
  }, [mic.transcript, round, setTranscript]);

  function useCard(id: CardId) {
    if (used.includes(id)) return;
    setUsed((currentIds) => [...currentIds, id]);
    if (id === "time") {
      setSeconds((value) => value + 15);
      setNotice("발언 시간이 15초 늘었습니다.");
    }
    if (id === "stat") setNotice(currentIssue.statsEvidence);
    if (id === "hint") setNotice(currentIssue.hintDirection);
  }

  function finishTurn() {
    mic.stop();
    if (round < 3) setRound((round + 1) as RoundIndex);
    else navigate(paths.verdict);
  }

  const spoken = mic.transcript || transcripts[round];
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const cards: Array<{ id: CardId; icon: string; name: string; detail: string }> = [
    { id: "stat", icon: "📊", name: "주제 자료", detail: "통계와 근거" },
    { id: "hint", icon: "💡", name: "발언 힌트", detail: "방향성" },
    { id: "time", icon: "⏳", name: "시간 추가", detail: "+15초" },
  ];

  return (
    <div className="stage-focus-container">
      <div className="funnel-header">
        <span className="funnel-step-badge">
          {mode === "ai" ? "AI DEBATE ARENA" : "VS 1:1 LIVE ARENA"}
        </span>
        <span className={stance === "pro" ? "stance-live pro" : "stance-live con"}>
          MY: {stance === "pro" ? "PRO (찬성)" : "CON (반대)"}
        </span>
      </div>

      <div className="battle-round-indicator">
        {currentIssue.rounds.map((item) => (
          <button
            key={item.index}
            type="button"
            className={`round-step ${item.index === round ? "current" : ""}`}
            onClick={() => {
              mic.stop();
              setRound(item.index);
            }}
          >
            R{item.index}. {item.title} ({item.seconds}s)
          </button>
        ))}
      </div>

      <div className="battle-timer">{clock}</div>

      <div className="debate-dialogue-area">
        <div className="bubble ai">
          <b className="bubble-label pro">{aiRole}</b>
          <p>
            {typed}
            {typed.length < aiScript.length ? <span className="type-cursor" /> : null}
          </p>
        </div>
        <div className="bubble user">
          <b className="bubble-label con">{myRole}</b>
          <p>{spoken || "녹음을 시작하면 말한 영어가 이 자리에 바로 옮겨집니다."}</p>
        </div>
      </div>

      <div className="recorder-bar">
        <button
          type="button"
          className={`rec-button ${mic.listening ? "live" : ""}`}
          onClick={() => (mic.listening ? mic.stop() : void mic.start())}
        >
          {mic.listening ? "녹음 중지" : "녹음 시작"}
        </button>
        <div className="mic-waves" aria-hidden>
          {mic.levels.map((height, index) => (
            <span key={index} style={{ height }} />
          ))}
        </div>
        <span className="rec-state">{mic.listening ? "마이크 듣는 중" : "대기"}</span>
      </div>
      {mic.error ? <p className="rec-error">{mic.error}</p> : null}

      {notice ? <div className="aid-panel">{notice}</div> : null}

      <p className="card-caption">보유 전략 카드</p>
      <div className="strategy-cards-deck">
        {cards.map((card) => {
          const spent = used.includes(card.id);
          return (
            <button
              key={card.id}
              type="button"
              className={`strat-card-chip ${spent ? "used" : ""}`}
              disabled={spent}
              onClick={() => useCard(card.id)}
            >
              <span>{card.icon}</span>
              {card.name}
              <small>{spent ? "사용함" : card.detail}</small>
            </button>
          );
        })}
      </div>

      <button type="button" className="btn-battle-hero" onClick={finishTurn}>
        {round < 3 ? `R${round} 발언 완료 / 다음 라운드` : "발언 완료 / 채점 받기"}
      </button>
    </div>
  );
}
