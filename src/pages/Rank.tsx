import { useState } from "react";
import { allTimeRanks, weeklyRanks } from "../data/content";

export function RankPage() {
  const [scope, setScope] = useState<"weekly" | "all">("weekly");
  const rows = scope === "weekly" ? weeklyRanks : allTimeRanks;

  const first = rows.find((r) => r.rank === 1);
  const second = rows.find((r) => r.rank === 2);
  const third = rows.find((r) => r.rank === 3);
  const others = rows.filter((r) => r.rank > 3);

  return (
    <div style={{ maxWidth: "960px", margin: "0 auto" }}>
      <span className="editorial-label">SEASON 03 LEADERBOARD</span>
      <h1 className="screen-headline">실시간 랭킹</h1>

      {/* 주간 리그 <-> 전체 랭킹 전환 버튼 바 */}
      <div className="rank-switch-bar">
        <button
          type="button"
          className={`rank-switch-btn ${scope === "weekly" ? "active" : ""}`}
          onClick={() => setScope("weekly")}
        >
          주간 리그 (Weekly)
        </button>
        <button
          type="button"
          className={`rank-switch-btn ${scope === "all" ? "active" : ""}`}
          onClick={() => setScope("all")}
        >
          전체 랭킹 (All-Time)
        </button>
      </div>

      {/* TOP 3 포디움 */}
      <div className="podium-box">
        {second && (
          <div className="podium-item second">
            <div className="podium-avatar" style={{ background: "#E2E8F0" }}>
              2
            </div>
            <div className="podium-rank">2위</div>
            <div style={{ fontSize: "14px", fontWeight: 800, marginTop: "6px" }}>
              {second.name}
            </div>
            <div style={{ fontSize: "12px", color: "var(--crimson)", fontWeight: 800 }}>
              {second.score.toFixed(1)}pt
            </div>
          </div>
        )}

        {first && (
          <div className="podium-item first">
            <div style={{ fontSize: "22px", marginBottom: "4px" }}>👑</div>
            <div className="podium-avatar" style={{ background: "var(--gold)" }}>
              1
            </div>
            <div className="podium-rank" style={{ background: "var(--accent)", color: "var(--ink)" }}>
              1위
            </div>
            <div style={{ fontSize: "15px", fontWeight: 900, marginTop: "6px" }}>
              {first.name}
            </div>
            <div style={{ fontSize: "13px", color: "var(--crimson)", fontWeight: 800 }}>
              {first.score.toFixed(1)}pt
            </div>
          </div>
        )}

        {third && (
          <div className="podium-item third">
            <div className="podium-avatar" style={{ background: "#EAD7C5" }}>
              3
            </div>
            <div className="podium-rank">3위</div>
            <div style={{ fontSize: "14px", fontWeight: 800, marginTop: "6px" }}>
              {third.name}
            </div>
            <div style={{ fontSize: "12px", color: "var(--crimson)", fontWeight: 800 }}>
              {third.score.toFixed(1)}pt
            </div>
          </div>
        )}
      </div>

      {/* 랭킹 리스트 카드 */}
      <div className="rank-list-card">
        <div className="rank-row" style={{ background: "var(--bg-subtle)" }}>
          <div className="rank-num">#</div>
          <div>유저 / 티어</div>
          <div style={{ textAlign: "right" }}>승률</div>
        </div>

        {others.map((row) => {
          const isMe = row.isMe;
          return (
            <div
              key={row.rank}
              className="rank-row"
              style={{
                background: isMe ? "var(--bg-subtle)" : "var(--bg-card)",
                borderLeft: isMe ? "4px solid var(--crimson)" : undefined,
              }}
            >
              <div
                className="rank-num"
                style={{ color: isMe ? "var(--crimson)" : "var(--ink)" }}
              >
                {row.rank}
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: "14.5px" }}>
                  {row.name} {isMe ? "👈" : ""}
                </div>
                <small style={{ color: "var(--ink-muted)", fontSize: "12px" }}>
                  {row.tier} · {row.record}
                </small>
              </div>
              <div
                style={{
                  textAlign: "right",
                  color: "var(--crimson)",
                  fontWeight: 800,
                  fontSize: "14px",
                }}
              >
                {row.winRate}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
