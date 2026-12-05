import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AudioClip } from "../components/AudioClip";
import { PartnerMark } from "../components/PartnerMark";
import { ProfileAvatar } from "../components/ProfileAvatar";
import { partnerById, partnerImage, type PartnerMotion } from "../data/partners";
import { paths } from "../paths";
import { useDebateMic } from "../hooks/useDebateMic";
import { formatClock, saveRecording, TAKE_GROUP_KEY } from "../lib/recordingStore";
import { useSession } from "../state/session";
import type { RoundIndex } from "../types";

const roundClock: Record<RoundIndex, number> = { 1: 60, 2: 45, 3: 30 };

type CardId = "stat" | "hint" | "time";

function shorten(line: string, level: string) {
  const sentence = line.split(/(?<=[.!?])\s+/)[0] || line;
  if (level === "B1") return sentence;
  if (level === "C1" && !line.includes("?")) return `${line} What do you say?`;
  return line;
}

export function ArenaPage() {
  const navigate = useNavigate();
  const { currentIssue, round, setRound, stance, transcripts, setTranscript, partnerId, userName, avatarUrl } =
    useSession();
  const partner = partnerById(partnerId);
  const current = currentIssue.rounds.find((item) => item.index === round) ?? currentIssue.rounds[0];
  const mic = useDebateMic(round);
  const [seconds, setSeconds] = useState(roundClock[round]);
  const [used, setUsed] = useState<CardId[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [script, setScript] = useState("");
  const [typed, setTyped] = useState("");
  const [mineTyped, setMineTyped] = useState("");
  const takeGroup = useRef(crypto.randomUUID());
  const storedBlob = useRef<Blob | null>(null);

  useEffect(() => {
    sessionStorage.setItem(TAKE_GROUP_KEY, takeGroup.current);
  }, []);

  const sourceLine = stance === "con" ? current.aiLine : current.userLine;
  const mySide = stance === "pro" ? "찬성" : "반대";

  useEffect(() => {
    setSeconds(roundClock[round]);
  }, [round]);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  useEffect(() => {
    const controller = new AbortController();
    const backup = shorten(sourceLine, partner.level);
    setScript("");
    setTyped("");
    fetch("/api/gemini/line", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        partner: partner.name,
        level: partner.level,
        stance,
        title: currentIssue.title,
        source: sourceLine,
      }),
    })
      .then(async (response) => {
        const payload = (await response.json()) as { line?: string };
        setScript((payload.line || "").trim() || backup);
      })
      .catch(() => {
        if (!controller.signal.aborted) setScript(backup);
      });
    return () => controller.abort();
  }, [currentIssue.title, partner.level, partner.name, round, sourceLine, stance]);

  useEffect(() => {
    if (!script) return;
    setTyped("");
    let index = 0;
    const pace = partner.level === "B1" ? 42 : partner.level === "C1" ? 16 : 28;
    const timer = window.setInterval(() => {
      index += 1;
      setTyped(script.slice(0, index));
      if (index >= script.length) window.clearInterval(timer);
    }, pace);
    return () => window.clearInterval(timer);
  }, [partner.level, script]);

  useEffect(() => {
    if (mic.transcript) setTranscript(round, mic.transcript);
  }, [mic.transcript, round, setTranscript]);

  useEffect(() => {
    setMineTyped("");
  }, [round]);

  useEffect(() => {
    if (mic.transcribing) setMineTyped("");
  }, [mic.transcribing]);

  useEffect(() => {
    if (mic.listening || mic.transcribing || !mic.transcript) return;
    const full = mic.transcript;
    let index = 0;
    setMineTyped("");
    const timer = window.setInterval(() => {
      index += 1;
      setMineTyped(full.slice(0, index));
      if (index >= full.length) window.clearInterval(timer);
    }, 22);
    return () => window.clearInterval(timer);
  }, [mic.listening, mic.transcribing, mic.transcript, round]);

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

  async function finishTurn() {
    const text = await mic.stop();
    if (text) setTranscript(round, text);
    const blob = mic.clipBlob();
    if (blob && blob !== storedBlob.current) {
      try {
        await saveRecording({
          authorName: userName,
          debateId: takeGroup.current,
          round,
          issueId: currentIssue.id,
          topic: currentIssue.topic,
          topicKo: currentIssue.topicKo,
          title: currentIssue.title,
          stance: stance === "pro" ? "pro" : "con",
          transcript: text,
          durationSec: mic.clipDuration(),
          published: false,
          blob,
        });
        storedBlob.current = blob;
        sessionStorage.setItem(TAKE_GROUP_KEY, takeGroup.current);
      } catch (error) {
        setNotice(error instanceof Error ? error.message : "녹음을 저장하지 못했습니다. 다시 넘어가면 저장을 재시도합니다.");
        return;
      }
    }
    if (round < 3) setRound((round + 1) as RoundIndex);
    else navigate(paths.verdict);
  }

  const spoken = mic.transcript || transcripts[round];
  const typingMine =
    !mic.listening && !mic.transcribing && Boolean(mic.transcript) && mineTyped.length < mic.transcript.length;
  const mineLine = mic.transcribing
    ? "말한 내용을 글로 옮기는 중..."
    : mic.listening
      ? mic.transcript || `녹음 중 ${mic.elapsed}초. 영어로 말한 뒤 중지해 주세요.`
      : mic.transcript
        ? mineTyped
        : mic.error
          ? mic.error
          : spoken || "대답하기를 누르고 영어로 말하면, 중지한 뒤 여기 받아 적힙니다.";
  const speaking = Boolean(script) && typed.length < script.length;
  const speakingMotion: PartnerMotion = round === 2 ? "disagree" : round === 3 ? "conclude" : "talk";
  const motion: PartnerMotion = mic.listening
    ? "listen"
    : !script
      ? "think"
      : speaking
        ? speakingMotion
        : notice
          ? "point"
          : spoken
            ? "cheer"
            : "idle";
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const cards: Array<{ id: CardId; icon: string; name: string; detail: string }> = [
    { id: "stat", icon: "📊", name: "주제 자료", detail: "통계와 근거" },
    { id: "hint", icon: "💡", name: "발언 힌트", detail: "방향성" },
    { id: "time", icon: "⏳", name: "시간 추가", detail: "+15초" },
  ];

  return (
    <div className="stage-focus-container talk-stage">
      <p className="talk-round">{round}라운드</p>
      <div className="talk-head">
        <PartnerMark id={partner.id} name={partner.name} color={partner.color} size={52} motion={motion} />
        <div>
          <strong>{partner.name}</strong>
          <span>
            {partner.rank} · {partner.level} · 내 입장 {mySide}
          </span>
        </div>
        <b className="talk-clock">{clock}</b>
      </div>

      <figure className="talk-actor">
        <img src={partnerImage(partner.id, motion)} alt="" />
      </figure>

      <div className="talk-log" aria-live="polite">
        <div className="talk-row partner">
          <PartnerMark id={partner.id} name={partner.name} color={partner.color} size={36} motion={motion} />
          <div className="talk-bubble">
            <b>{partner.name}</b>
            <p>
              {typed || "말을 고르는 중..."}
              {script && typed.length < script.length ? <span className="type-cursor" /> : null}
            </p>
          </div>
        </div>
        <div className="talk-row me">
          <div className="talk-bubble mine">
            <b>{userName || "나"}</b>
            <p>
              {mineLine}
              {typingMine || (mic.listening && mic.transcript) ? <span className="type-cursor" /> : null}
            </p>
          </div>
          <ProfileAvatar name={userName} src={avatarUrl} size={36} />
        </div>
      </div>

      <div className="recorder-bar">
        <button
          type="button"
          className={`rec-button ${mic.listening ? "live" : ""}`}
          disabled={mic.transcribing}
          onClick={() => (mic.listening ? void mic.stop() : void mic.start())}
        >
          {mic.transcribing ? "글로 옮기는 중" : mic.listening ? "말하기 중지" : "대답하기"}
        </button>
        <div className="mic-waves" aria-hidden>
          {mic.levels.map((height, index) => (
            <span key={index} style={{ height }} />
          ))}
        </div>
        <span className="rec-state">
          {mic.transcribing ? "받아 적는 중" : mic.listening ? `녹음 ${mic.elapsed}초` : "대기"}
        </span>
      </div>
      {mic.error ? <p className="rec-error">{mic.error}</p> : null}
      {mic.clipUrl && !mic.listening && !mic.transcribing ? (
        <div className="recorder-replay">
          <AudioClip src={mic.clipUrl} label="방금 녹음 듣기" duration={formatClock(mic.clipSeconds)} labeled />
        </div>
      ) : null}
      {notice ? <div className="aid-panel">{notice}</div> : null}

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

      <button type="button" className="btn-battle-hero" onClick={() => void finishTurn()} disabled={mic.transcribing}>
        {round < 3 ? "다음 말로 넘어가기" : "대화 마치고 채점 받기"}
      </button>
    </div>
  );
}
