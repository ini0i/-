import { useEffect, useRef, useState } from "react";

const CHANNEL = "issuetalk-audio";

export function AudioClip({
  src,
  label = "녹음 듣기",
  duration = "",
  labeled = false,
}: {
  src: string;
  label?: string;
  duration?: string;
  labeled?: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = new Audio(src);
    audioRef.current = audio;
    const onPlay = () => {
      setPlaying(true);
      window.dispatchEvent(new CustomEvent(CHANNEL, { detail: audio }));
    };
    const onStop = () => setPlaying(false);
    const onOther = (event: Event) => {
      const other = (event as CustomEvent<HTMLAudioElement>).detail;
      if (other !== audio) audio.pause();
    };
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onStop);
    audio.addEventListener("ended", onStop);
    window.addEventListener(CHANNEL, onOther);
    return () => {
      audio.pause();
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onStop);
      audio.removeEventListener("ended", onStop);
      window.removeEventListener(CHANNEL, onOther);
      audioRef.current = null;
    };
  }, [src]);

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) void audio.play();
    else audio.pause();
  }

  const button = (
    <button
      type="button"
      className={labeled ? "rec-replay" : "play-icon-btn"}
      aria-label={playing ? "일시정지" : label}
      aria-pressed={playing}
      onClick={toggle}
    >
      <span aria-hidden>{playing ? "❚❚" : "▶"}</span>
      {labeled ? label : null}
    </button>
  );

  if (labeled) return button;

  return (
    <div className="feed-audio-player">
      {button}
      <div className="waveform-sim" aria-hidden>
        {[35, 80, 55, 100, 45, 70, 25, 90, 60, 40].map((height, index) => (
          <div
            key={index}
            className={`wave-bar ${playing ? "playing" : ""}`}
            style={{
              height: playing ? undefined : `${height}%`,
              animationDelay: playing ? `${(index * 0.12).toFixed(2)}s` : undefined,
            }}
          />
        ))}
      </div>
      {duration ? <span style={{ fontSize: "11px", fontWeight: 800 }}>{duration}</span> : null}
    </div>
  );
}

export function BlobAudio({
  blob,
  label,
  duration,
  labeled = false,
}: {
  blob: Blob;
  label?: string;
  duration?: string;
  labeled?: boolean;
}) {
  const [src, setSrc] = useState("");

  useEffect(() => {
    const url = URL.createObjectURL(blob);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [blob]);

  if (!src) return null;
  return <AudioClip src={src} label={label} duration={duration} labeled={labeled} />;
}
