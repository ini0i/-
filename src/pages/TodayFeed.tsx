import { useMemo, useState } from "react";
import { AudioClip, BlobAudio } from "../components/AudioClip";
import { CategoryRail } from "../components/CategoryRail";
import { RecordingDesk } from "../components/RecordingDesk";
import { SidebarFrame } from "../components/SidebarFrame";
import { feedPosts } from "../data/content";
import { formatClock, type RecordingClip } from "../lib/recordingStore";
import { useSession } from "../state/session";

type VoteType = "agree" | "disagree" | null;

const avatarBgColors: Record<string, string> = {
  Ken_Debater: "#FFD166",
  Sarah_Logic: "#C3F0CA",
  Eunbin_Ko: "#FFCCD5",
  Mina_Park: "#FFD8BE",
  Leo_Han: "#D0E1FD",
};

export function TodayFeedPage() {
  const { userName } = useSession();
  const [topic, setTopic] = useState("all");
  const [votes, setVotes] = useState<Record<string, VoteType>>({});
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [library, setLibrary] = useState<RecordingClip[]>([]);

  const posts = useMemo(
    () => feedPosts.filter((post) => topic === "all" || post.topic === topic),
    [topic],
  );
  const published = library.filter(
    (clip) => clip.published && (topic === "all" || !clip.topic || clip.topic === topic),
  );

  function handleVote(id: string, type: "agree" | "disagree") {
    setVotes((prev) => ({
      ...prev,
      [id]: prev[id] === type ? null : type,
    }));
  }

  function togglePlay(id: string) {
    setPlayingId((prev) => (prev === id ? null : id));
  }

  return (
    <SidebarFrame
      label="분야"
      sidebar={
        <>
          <p className="sidebar-kicker">분야</p>
          <CategoryRail active={topic} onChange={setTopic} showCounts={false} />
        </>
      }
    >
      <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          marginBottom: "16px",
          flexWrap: "wrap",
          gap: "8px",
        }}
      >
        <div>
          <span className="editorial-label">COMMUNITY DEBATE FEED</span>
          <h1 className="screen-headline" style={{ marginBottom: 0 }}>
            투표 & 토론 피드
          </h1>
        </div>
        <span style={{ fontSize: "12px", fontWeight: 800, color: "var(--crimson)" }}>
          ● LIVE 247명 대결 중
        </span>
      </div>

      <RecordingDesk authorName={userName || "나"} onChange={setLibrary} />

      {/* 2열 반응형 피드 그리드 */}
      <div className="feed-grid-layout" id="debate-feed-list">
        {published.map((clip) => {
          const currentVote = votes[clip.id] ?? null;
          return (
            <article key={clip.id} className="feed-card">
              <div className="feed-author">
                <div className="author-info">
                  <div className="author-avatar" style={{ background: "#FFD166" }}>
                    {(clip.authorName || "나").slice(0, 1)}
                  </div>
                  <div>
                    <div className="author-name">{clip.authorName}</div>
                    <div className="author-tier">내 녹음</div>
                  </div>
                </div>
                <span className={`stance-tag ${clip.stance}`}>
                  {clip.stance === "pro" ? "PRO 찬성" : "CON 반대"}
                </span>
              </div>
              <h3 className="feed-issue-title">
                [{clip.topicKo || "녹음"}] {clip.title}
                {clip.round ? ` · ${clip.round}라운드` : ""}
              </h3>
              <BlobAudio blob={clip.blob} label="녹음 듣기" duration={formatClock(clip.durationSec)} />
              <p className="feed-quote-text">"{clip.transcript || "받아 적힌 문장이 없습니다. 녹음을 들어 보세요."}"</p>
              {clip.review ? <p className="recording-review">{clip.review}</p> : null}
              <div className="vote-action-bar">
                <button
                  type="button"
                  className={`vote-btn agree ${currentVote === "agree" ? "voted" : ""}`}
                  onClick={() => handleVote(clip.id, "agree")}
                >
                  👍 AGREE <span className="count">{currentVote === "agree" ? 1 : 0}</span>
                </button>
                <button
                  type="button"
                  className={`vote-btn disagree ${currentVote === "disagree" ? "voted" : ""}`}
                  onClick={() => handleVote(clip.id, "disagree")}
                >
                  👎 DISAGREE <span className="count">{currentVote === "disagree" ? 1 : 0}</span>
                </button>
                <div className="comment-count-chip">내 녹음</div>
              </div>
            </article>
          );
        })}
        {posts.map((post) => {
          const currentVote = votes[post.id] ?? null;
          const isPlaying = playingId === post.id;
          const agreeCount = post.agree + (currentVote === "agree" ? 1 : 0);
          const disagreeCount = post.disagree + (currentVote === "disagree" ? 1 : 0);

          return (
            <article key={post.id} className="feed-card">
              <div className="feed-author">
                <div className="author-info">
                  <div
                    className="author-avatar"
                    style={{ background: avatarBgColors[post.name] || "#FFD166" }}
                  >
                    {post.initial}
                  </div>
                  <div>
                    <div className="author-name">{post.name}</div>
                    <div className="author-tier">
                      {post.tier} · {post.score.toFixed(1)}pt
                    </div>
                  </div>
                </div>
                <span className={`stance-tag ${post.stance}`}>
                  {post.stance === "pro" ? "PRO 찬성" : "CON 반대"}
                </span>
              </div>

              <h3 className="feed-issue-title">
                [{post.topicKo}] {post.title}
              </h3>

              {/* 시뮬레이션 오디오 플레이어 */}
              {post.audioSrc ? (
                <AudioClip src={post.audioSrc} label={`${post.name} 녹음 듣기`} duration={post.duration} />
              ) : (
              <div className="feed-audio-player">
                <button
                  type="button"
                  className="play-icon-btn"
                  onClick={() => togglePlay(post.id)}
                  aria-label={isPlaying ? "일시정지" : "재생"}
                >
                  {isPlaying ? "❚❚" : "▶"}
                </button>
                <div className="waveform-sim">
                  {[35, 80, 55, 100, 45, 70, 25, 90, 60, 40].map((height, idx) => (
                    <div
                      key={idx}
                      className={`wave-bar ${isPlaying ? "playing" : ""}`}
                      style={{
                        height: isPlaying ? undefined : `${height}%`,
                        animationDelay: isPlaying ? `${(idx * 0.12).toFixed(2)}s` : undefined,
                      }}
                    />
                  ))}
                </div>
                <span style={{ fontSize: "11px", fontWeight: 800 }}>{post.duration}</span>
              </div>
              )}

              <p className="feed-quote-text">"{post.quote}"</p>

              <div className="vote-action-bar">
                <button
                  type="button"
                  className={`vote-btn agree ${currentVote === "agree" ? "voted" : ""}`}
                  onClick={() => handleVote(post.id, "agree")}
                >
                  👍 AGREE <span className="count">{agreeCount}</span>
                </button>
                <button
                  type="button"
                  className={`vote-btn disagree ${currentVote === "disagree" ? "voted" : ""}`}
                  onClick={() => handleVote(post.id, "disagree")}
                >
                  👎 DISAGREE <span className="count">{disagreeCount}</span>
                </button>
                <div className="comment-count-chip">💬 {post.comments}</div>
              </div>
            </article>
          );
        })}
      </div>
      </div>
    </SidebarFrame>
  );
}
