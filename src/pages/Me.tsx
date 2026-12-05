import { useEffect, useState } from "react";
import { AvatarPicker } from "../components/AvatarPicker";
import { BlobAudio } from "../components/AudioClip";
import { profile } from "../data/content";
import { readDebateRecords, summarizeRecords } from "../lib/debateRecords";
import { formatClock, listRecordings, type RecordingClip } from "../lib/recordingStore";
import { useSession } from "../state/session";

type MenuSection = "history" | "weakness" | "cards" | "settings";

export function MePage() {
  const { userName, userAge, level, avatarUrl, setAvatar } = useSession();
  const [openSection, setOpenSection] = useState<MenuSection | null>("history");
  const [alerts, setAlerts] = useState(true);
  const [audioSfx, setAudioSfx] = useState(true);
  const [clips, setClips] = useState<RecordingClip[]>([]);

  useEffect(() => {
    let alive = true;
    void listRecordings()
      .then((rows) => {
        if (alive) setClips(rows);
      })
      .catch(() => {
        if (alive) setClips([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  const unlockedCount = profile.cards.filter((c) => c.unlocked).length;
  const records = readDebateRecords();
  const summary = summarizeRecords(records);
  const latest = records[0];
  const skillBars = summary.played
    ? [
        { label: "논리 (Logic)", value: summary.logic },
        { label: "유창 (Fluency)", value: summary.fluency },
        { label: "설득 (Persuasion)", value: summary.persuasion },
      ]
    : [];

  function toggle(section: MenuSection) {
    setOpenSection((prev) => (prev === section ? null : section));
  }

  return (
    <div>
      <span className="editorial-label">MY DOSSIER · 내 정보</span>
      <h1 className="screen-headline">디베이터 프로필</h1>

      {/* 프로필 헤더 카드 */}
      <div className="profile-summary-box">
        <AvatarPicker name={userName} src={avatarUrl} onChange={setAvatar} size={64} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "19px", fontWeight: 800 }}>
            {userName} · {userAge}세 · {level}
          </div>
          <div style={{ fontSize: "13px", color: "var(--crimson)", fontWeight: 800, marginTop: "2px" }}>
            Tier: {profile.tier} (MMR {profile.mmr.toLocaleString("ko-KR")})
          </div>
          <div className="user-record-badges">
            <span className="record-pill">
              전적 {summary.played}전 {summary.wins}승 {summary.losses}패
              {summary.draws > 0 ? ` ${summary.draws}무` : ""}
            </span>
            <span className="record-pill" style={{ background: "var(--gold)" }}>
              최고 {summary.played ? `${summary.best}pt` : "—"}
            </span>
            <span className="record-pill">🔥 연습 {summary.streak}일</span>
          </div>
        </div>
      </div>

      <div className="me-layout-grid">
        {/* Left Column: Speaking 능력치 요약 카드 */}
        <div>
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border-ink)",
              borderRadius: "14px",
              padding: "20px",
              boxShadow: "var(--shadow-hard)",
              marginBottom: "16px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                marginBottom: "14px",
              }}
            >
              <h3 style={{ fontSize: "15px", fontWeight: 800 }}>Speaking 5각 능력치</h3>
              <span style={{ fontSize: "12px", fontWeight: 800, color: "var(--crimson)" }}>
                {summary.played ? `평균 ${Math.round((summary.logic + summary.fluency + summary.persuasion) / 3)}` : "기록 대기"}
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {skillBars.length ? (
                skillBars.map((stat) => (
                  <div key={stat.label}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "12.5px",
                        fontWeight: 700,
                        marginBottom: "6px",
                      }}
                    >
                      <span>{stat.label}</span>
                      <span>{stat.value}%</span>
                    </div>
                    <div className="bar-wrap" style={{ margin: 0 }}>
                      <div className="bar-fill" style={{ width: `${stat.value}%` }} />
                    </div>
                  </div>
                ))
              ) : (
                <p style={{ margin: 0, fontSize: "13px", lineHeight: 1.5, color: "var(--ink-muted)" }}>
                  배틀을 채점하면 논리, 유창, 설득 평균이 여기에 쌓입니다.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: 내 정보 목록형 리스트 (Menu Group) */}
        <div>
          <div className="menu-group-card">
            {/* Battle History */}
            <div>
              <button
                type="button"
                className="menu-item-row"
                onClick={() => toggle("history")}
              >
                <span>📜 Battle History (배틀 전적 기록)</span>
                <div className="menu-item-right">
                  <span>{summary.played}건</span>
                  <span>{openSection === "history" ? "▼" : ">"}</span>
                </div>
              </button>
              {openSection === "history" && (
                <div
                  style={{
                    background: "var(--bg-paper)",
                    padding: "14px 18px",
                    borderBottom: "1px solid var(--border-light)",
                    fontSize: "13px",
                    animation: "fadeIn 0.2s ease",
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {records.length ? (
                      records.map((item) => {
                        const spoken = item.lines.find(Boolean) || "";
                        const when = new Date(item.savedAt).toLocaleString("ko-KR", {
                          month: "numeric",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        });
                        return (
                          <div
                            key={item.id}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: "12px",
                              background: "var(--bg-card)",
                              padding: "10px 12px",
                              borderRadius: "8px",
                              border: "1px solid var(--border-ink)",
                            }}
                          >
                            <div>
                              <b>[{item.topicKo}]</b> {item.title}
                              <div style={{ marginTop: "4px", color: "var(--ink-muted)", fontSize: "12px" }}>
                                {when} · {item.partnerName} · {spoken || "말한 내용 없음"}
                              </div>
                              {item.takeGroup ? (
                                <HistoryAudio
                                  clips={clips.filter((clip) => clip.debateId === item.takeGroup)}
                                  note={item.tip || item.comment}
                                />
                              ) : null}
                            </div>
                            <div
                              style={{
                                flex: "0 0 auto",
                                fontWeight: 800,
                                color:
                                  item.verdict === "승리"
                                    ? "var(--pro-color)"
                                    : item.verdict === "패배"
                                      ? "var(--con-color)"
                                      : "var(--ink-muted)",
                              }}
                            >
                              {item.verdict} {item.score}pt
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p style={{ margin: 0, color: "var(--ink-muted)", lineHeight: 1.5 }}>
                        아직 끝낸 연습이 없습니다. 배틀을 채점하면 여기에 남습니다.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Weakness Report */}
            <div>
              <button
                type="button"
                className="menu-item-row"
                onClick={() => toggle("weakness")}
              >
                <span>🔍 Weakness Report (취약점 리포트)</span>
                <div className="menu-item-right">
                  <span className="badge-highlight">신규 진단</span>
                  <span>{openSection === "weakness" ? "▼" : ">"}</span>
                </div>
              </button>
              {openSection === "weakness" && (
                <div
                  style={{
                    background: "var(--bg-paper)",
                    padding: "14px 18px",
                    borderBottom: "1px solid var(--border-light)",
                    fontSize: "13px",
                    lineHeight: 1.55,
                    animation: "fadeIn 0.2s ease",
                  }}
                >
                  <div
                    style={{
                      background: "var(--bg-card)",
                      border: "1.5px solid var(--border-ink)",
                      borderRadius: "8px",
                      padding: "12px",
                    }}
                  >
                    <b style={{ color: "var(--crimson)", display: "block", marginBottom: "6px" }}>
                      AI 종합 취약점 진단:
                    </b>
                    {latest ? latest.tip || latest.comment : "채점이 끝나면 최근 코멘트가 여기 남습니다."}
                  </div>
                </div>
              )}
            </div>

            {/* Unlocked Cards */}
            <div>
              <button
                type="button"
                className="menu-item-row"
                onClick={() => toggle("cards")}
              >
                <span>🃏 Unlocked Cards (해금된 전략 카드)</span>
                <div className="menu-item-right">
                  <span>
                    {unlockedCount} / {profile.cards.length}개
                  </span>
                  <span>{openSection === "cards" ? "▼" : ">"}</span>
                </div>
              </button>
              {openSection === "cards" && (
                <div
                  style={{
                    background: "var(--bg-paper)",
                    padding: "14px 18px",
                    borderBottom: "1px solid var(--border-light)",
                    animation: "fadeIn 0.2s ease",
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      gap: "8px",
                      textAlign: "center",
                      fontSize: "11.5px",
                      fontWeight: 800,
                    }}
                  >
                    {profile.cards.map((c) => (
                      <div
                        key={c.id}
                        style={{
                          background: c.equipped
                            ? "var(--gold)"
                            : c.unlocked
                            ? "var(--bg-card)"
                            : "var(--bg-subtle)",
                          border: "1.5px solid var(--border-ink)",
                          borderRadius: "8px",
                          padding: "10px 4px",
                          opacity: c.unlocked ? 1 : 0.45,
                        }}
                      >
                        <div style={{ fontSize: "18px" }}>{c.icon}</div>
                        <div style={{ marginTop: "4px" }}>{c.name}</div>
                        {c.equipped && (
                          <div style={{ fontSize: "9.5px", color: "var(--crimson)", marginTop: "2px" }}>
                            장착됨
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Settings */}
            <div>
              <button
                type="button"
                className="menu-item-row"
                onClick={() => toggle("settings")}
              >
                <span>⚙️ 설정 (Settings)</span>
                <div className="menu-item-right">
                  <span>{openSection === "settings" ? "▼" : ">"}</span>
                </div>
              </button>
              {openSection === "settings" && (
                <div
                  style={{
                    background: "var(--bg-paper)",
                    padding: "14px 18px",
                    fontSize: "13.5px",
                    animation: "fadeIn 0.2s ease",
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <label
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        cursor: "pointer",
                      }}
                    >
                      <span>🔔 배틀 알림 푸시 수신</span>
                      <input
                        type="checkbox"
                        checked={alerts}
                        onChange={(e) => setAlerts(e.target.checked)}
                        style={{
                          width: "18px",
                          height: "18px",
                          accentColor: "var(--accent)",
                          cursor: "pointer",
                        }}
                      />
                    </label>
                    <label
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        cursor: "pointer",
                      }}
                    >
                      <span>🔊 배틀 사운드 및 음성 피드백</span>
                      <input
                        type="checkbox"
                        checked={audioSfx}
                        onChange={(e) => setAudioSfx(e.target.checked)}
                        style={{
                          width: "18px",
                          height: "18px",
                          accentColor: "var(--accent)",
                          cursor: "pointer",
                        }}
                      />
                    </label>
                    <div style={{ fontSize: "11.5px", color: "var(--ink-muted)", marginTop: "4px" }}>
                      음성인식 엔진 감도: 높음 (Whisper-v3 Medium)
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HistoryAudio({ clips, note }: { clips: RecordingClip[]; note: string }) {
  const ordered = [...clips].sort((left, right) => (left.round ?? 9) - (right.round ?? 9));
  if (!ordered.length && !note) return null;
  return (
    <div style={{ marginTop: "8px" }}>
      {ordered.map((clip) => (
        <div key={clip.id} className="verdict-clip">
          <span>{clip.round ? `${clip.round}라운드` : "녹음"}</span>
          <BlobAudio blob={clip.blob} label="다시 듣기" duration={formatClock(clip.durationSec)} />
        </div>
      ))}
      {note ? (
        <p style={{ margin: "6px 0 0", color: "var(--ink-muted)", fontSize: "12px", lineHeight: 1.45 }}>{note}</p>
      ) : null}
    </div>
  );
}
