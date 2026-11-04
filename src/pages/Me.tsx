import { useState } from "react";
import { profile } from "../data/content";
import { useSession } from "../state/session";

type MenuSection = "history" | "weakness" | "cards" | "settings";

export function MePage() {
  const { userName, userAge, level } = useSession();
  const [openSection, setOpenSection] = useState<MenuSection | null>("history");
  const [alerts, setAlerts] = useState(true);
  const [audioSfx, setAudioSfx] = useState(true);

  const unlockedCount = profile.cards.filter((c) => c.unlocked).length;

  function toggle(section: MenuSection) {
    setOpenSection((prev) => (prev === section ? null : section));
  }

  return (
    <div>
      <span className="editorial-label">MY DOSSIER · 내 정보</span>
      <h1 className="screen-headline">디베이터 프로필</h1>

      {/* 프로필 헤더 카드 */}
      <div className="profile-summary-box">
        <div className="my-avatar-big">{userName.slice(0, 2).toUpperCase()}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "19px", fontWeight: 800 }}>
            {userName} · {userAge}세 · {level}
          </div>
          <div style={{ fontSize: "13px", color: "var(--crimson)", fontWeight: 800, marginTop: "2px" }}>
            Tier: {profile.tier} (MMR {profile.mmr.toLocaleString("ko-KR")})
          </div>
          <div className="user-record-badges">
            <span className="record-pill">
              전적 {profile.played}전 {profile.wins}승 {profile.losses}패
            </span>
            <span className="record-pill" style={{ background: "var(--gold)" }}>
              최고 {profile.bestScore.toFixed(1)}pt
            </span>
            <span className="record-pill">
              🔥 연승 스트릭 {profile.streakDays}일차
            </span>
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
                종합 역량 {profile.grade}
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {profile.stats.map((stat) => (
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
              ))}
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
                  <span>{profile.played}건</span>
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
                    {profile.history.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          background: "var(--bg-card)",
                          padding: "10px 12px",
                          borderRadius: "8px",
                          border: "1px solid var(--border-ink)",
                        }}
                      >
                        <div>
                          <b>[{item.topicKo}]</b> {item.title}
                        </div>
                        <div
                          style={{
                            fontWeight: 800,
                            color: item.result === "승리" ? "var(--pro-color)" : "var(--con-color)",
                          }}
                        >
                          {item.result} {item.score}pt ({item.rp > 0 ? `+${item.rp}` : item.rp} RP)
                        </div>
                      </div>
                    ))}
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
                    {profile.weakness}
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
                          accentColor: "var(--crimson)",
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
                          accentColor: "var(--crimson)",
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
