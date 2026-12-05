import { useEffect, useRef, useState, type FormEvent } from "react";
import { BlobAudio } from "./AudioClip";
import { topics } from "../data/content";
import {
  deleteRecording,
  formatClock,
  listRecordings,
  publishRecording,
  saveRecording,
  type RecordingClip,
} from "../lib/recordingStore";
import type { TopicId } from "../types";

const topicChoices = topics.filter((topic) => topic.id !== "all");

export function RecordingDesk({
  authorName,
  onChange,
}: {
  authorName: string;
  onChange: (clips: RecordingClip[]) => void;
}) {
  const [clips, setClips] = useState<RecordingClip[]>([]);
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState<TopicId>("economy");
  const [stance, setStance] = useState<"pro" | "con">("pro");
  const [file, setFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  async function refresh() {
    const rows = await listRecordings();
    setClips(rows);
    onChangeRef.current(rows);
  }

  useEffect(() => {
    let alive = true;
    void listRecordings()
      .then((rows) => {
        if (!alive) return;
        setClips(rows);
        onChangeRef.current(rows);
      })
      .catch(() => {
        if (!alive) return;
        setError("녹음 저장소를 열지 못했습니다.");
      });
    return () => {
      alive = false;
    };
  }, []);

  async function upload(event: FormEvent) {
    event.preventDefault();
    if (!file) {
      setError("올릴 음성 파일을 골라 주세요.");
      return;
    }
    const looksAudio = file.type.startsWith("audio/") || /\.(webm|mp3|wav|m4a|ogg|mp4|aac)$/i.test(file.name);
    if (!looksAudio) {
      setError("음성 파일만 올릴 수 있습니다.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const picked = topicChoices.find((item) => item.id === topic);
      await saveRecording({
        authorName,
        debateId: "",
        round: null,
        issueId: "",
        topic,
        topicKo: picked?.label || "",
        title: title || file.name.replace(/\.[^.]+$/, ""),
        stance,
        transcript: "",
        durationSec: await fileDuration(file),
        published: true,
        blob: file,
      });
      setTitle("");
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "녹음을 올리지 못했습니다.");
    } finally {
      setBusy(false);
    }
  }

  async function publish(id: string) {
    setError("");
    try {
      await publishRecording(id);
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Today에 올리지 못했습니다.");
    }
  }

  async function remove(id: string) {
    setError("");
    try {
      await deleteRecording(id);
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "녹음을 지우지 못했습니다.");
    }
  }

  return (
    <section className="recording-desk">
      <span className="editorial-label">MY RECORDINGS</span>
      <h2 className="screen-headline" style={{ fontSize: "22px", marginBottom: "6px" }}>
        녹음 저장소
      </h2>
      <p style={{ margin: "0 0 12px", color: "var(--ink-muted)", fontSize: "13px", lineHeight: 1.5 }}>
        배틀에서 말한 녹음이 여기에 쌓입니다. 파일을 올리거나 연습 녹음을 Today에 올리면 피드에서 다시 들을 수 있습니다.
      </p>
      <form className="recording-upload" onSubmit={(event) => void upload(event)}>
        <input
          ref={fileRef}
          type="file"
          accept="audio/*,.webm,.mp3,.wav,.m4a,.ogg,.aac"
          aria-label="음성 파일"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <input
          value={title}
          placeholder="논제 또는 녹음 이름"
          aria-label="녹음 이름"
          onChange={(event) => setTitle(event.target.value)}
        />
        <select value={topic} aria-label="분야" onChange={(event) => setTopic(event.target.value as TopicId)}>
          {topicChoices.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
        <select
          value={stance}
          aria-label="입장"
          onChange={(event) => setStance(event.target.value === "con" ? "con" : "pro")}
        >
          <option value="pro">찬성</option>
          <option value="con">반대</option>
        </select>
        <button type="submit" className="rec-replay" disabled={busy}>
          {busy ? "올리는 중" : "Today에 업로드"}
        </button>
      </form>
      {error ? <p className="rec-error">{error}</p> : null}
      <div className="recording-list">
        {clips.length ? (
          clips.map((clip) => (
            <article key={clip.id} className="recording-row">
              <div>
                <b>
                  [{clip.topicKo || "녹음"}] {clip.title}
                  {clip.round ? ` · ${clip.round}라운드` : ""}
                </b>
                <div style={{ marginTop: "4px", color: "var(--ink-muted)", fontSize: "12px" }}>
                  {clip.published ? "Today에 올라간 녹음" : "내 저장소"} · {formatClock(clip.durationSec)}
                  {clip.transcript ? ` · ${clip.transcript}` : ""}
                </div>
                {clip.review ? <p className="recording-review">{clip.review}</p> : null}
              </div>
              <BlobAudio blob={clip.blob} label="녹음 듣기" duration={formatClock(clip.durationSec)} />
              <div className="recording-actions">
                {clip.published ? (
                  <span className="recording-published">올린 녹음</span>
                ) : (
                  <button type="button" className="rec-replay" onClick={() => void publish(clip.id)}>
                    Today에 올리기
                  </button>
                )}
                <button type="button" className="rec-replay" onClick={() => void remove(clip.id)}>
                  지우기
                </button>
              </div>
            </article>
          ))
        ) : (
          <p style={{ margin: 0, color: "var(--ink-muted)", fontSize: "13px" }}>아직 저장한 녹음이 없습니다.</p>
        )}
      </div>
    </section>
  );
}

function fileDuration(file: File) {
  return new Promise<number>((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    const finish = (seconds: number) => {
      URL.revokeObjectURL(url);
      resolve(seconds);
    };
    audio.preload = "metadata";
    audio.onloadedmetadata = () => finish(Number.isFinite(audio.duration) ? Math.round(audio.duration) : 0);
    audio.onerror = () => finish(0);
    audio.src = url;
  });
}
