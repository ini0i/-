import { useEffect, useRef, useState } from "react";
import { audioBlobPayload } from "../lib/speechWav";

type SpeechResult = {
  isFinal: boolean;
  0: { transcript: string };
};

type SpeechResultList = {
  length: number;
  [index: number]: SpeechResult;
};

type SpeechEvent = {
  resultIndex: number;
  results: SpeechResultList;
};

type BrowserRecognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function createRecognition() {
  const speechWindow = window as Window & {
    SpeechRecognition?: new () => BrowserRecognition;
    webkitSpeechRecognition?: new () => BrowserRecognition;
  };
  const Ctor = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

export function useDebateMic(roundKey: number) {
  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [finalText, setFinalText] = useState("");
  const [interim, setInterim] = useState("");
  const [levels, setLevels] = useState<number[]>([8, 8, 8, 8, 8]);
  const [elapsed, setElapsed] = useState(0);
  const [clipUrl, setClipUrl] = useState<string | null>(null);
  const [clipSeconds, setClipSeconds] = useState(0);

  const listenRef = useRef(false);
  const finalRef = useRef("");
  const interimRef = useRef("");
  const recognitionRef = useRef<BrowserRecognition | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const frameRef = useRef(0);
  const jobRef = useRef<Promise<string> | null>(null);
  const generation = useRef(0);
  const elapsedRef = useRef(0);
  const clipUrlRef = useRef<string | null>(null);
  const clipBlobRef = useRef<Blob | null>(null);
  const clipSecondsRef = useRef(0);

  function remember(finalValue: string, interimValue: string) {
    finalRef.current = finalValue;
    interimRef.current = interimValue;
    setFinalText(finalValue);
    setInterim(interimValue);
  }

  function currentText() {
    return [finalRef.current, interimRef.current].filter(Boolean).join(" ").trim();
  }

  function stopMeters() {
    window.cancelAnimationFrame(frameRef.current);
    void audioRef.current?.close();
    audioRef.current = null;
    setLevels([8, 8, 8, 8, 8]);
  }

  function releaseStream() {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    stopMeters();
  }

  function clearClip() {
    if (clipUrlRef.current) URL.revokeObjectURL(clipUrlRef.current);
    clipUrlRef.current = null;
    clipBlobRef.current = null;
    clipSecondsRef.current = 0;
    setClipUrl(null);
    setClipSeconds(0);
  }

  function rememberClip(blob: Blob, seconds: number) {
    if (clipUrlRef.current) URL.revokeObjectURL(clipUrlRef.current);
    const url = URL.createObjectURL(blob);
    clipUrlRef.current = url;
    clipBlobRef.current = blob;
    clipSecondsRef.current = seconds;
    setClipUrl(url);
    setClipSeconds(seconds);
  }

  function takeBlob() {
    const recorder = recorderRef.current;
    const chunks = chunksRef.current;
    if (!recorder || recorder.state === "inactive") {
      recorderRef.current = null;
      return Promise.resolve(new Blob(chunks, { type: recorder?.mimeType || "audio/webm" }));
    }
    return new Promise<Blob>((resolve) => {
      recorder.addEventListener(
        "stop",
        () => resolve(new Blob(chunks, { type: recorder.mimeType || "audio/webm" })),
        { once: true },
      );
      recorder.stop();
    }).finally(() => {
      recorderRef.current = null;
    });
  }

  async function finishRecording() {
    const ticket = generation.current;
    const seconds = elapsedRef.current;
    const wasListening = listenRef.current || recorderRef.current?.state === "recording";
    listenRef.current = false;
    setListening(false);
    if (!wasListening) return currentText();

    setTranscribing(true);
    setError(null);
    try {
      const blob = await takeBlob();
      releaseStream();
      if (blob.size < 400) {
        if (ticket === generation.current) {
          setError("말이 너무 짧습니다. 조금 더 말하고 중지해 주세요.");
        }
        return currentText();
      }
      if (ticket === generation.current) rememberClip(blob, seconds);
      const payload = await audioBlobPayload(blob);
      const response = await fetch("/api/gemini/transcribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { text?: string; error?: string };
      if (!response.ok) throw new Error(data.error || "전사를 받지 못했습니다.");
      const heard = (data.text || "").replace(/\s+/g, " ").trim();
      const text = heard || currentText();
      if (ticket === generation.current) {
        if (text) remember(text, "");
        else setError("녹음은 됐는데 말이 들리지 않았습니다. 마이크 가까이에서 영어로 다시 말해 주세요.");
      }
      return text;
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "음성을 글로 옮기지 못했습니다.";
      if (ticket === generation.current) setError(message);
      return currentText();
    } finally {
      if (ticket === generation.current) setTranscribing(false);
    }
  }

  function stop() {
    if (jobRef.current) return jobRef.current;
    const job = finishRecording();
    jobRef.current = job;
    return job.finally(() => {
      if (jobRef.current === job) jobRef.current = null;
    });
  }

  async function start() {
    setError(null);
    if (transcribing || jobRef.current) return;
    clearClip();
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("이 브라우저에서는 마이크를 사용할 수 없습니다.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      remember("", "");

      const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((type) =>
        MediaRecorder.isTypeSupported(type),
      );
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.start(200);

      const audioContext = new AudioContext();
      audioRef.current = audioContext;
      void audioContext.resume();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.fftSize);

      const paint = () => {
        analyser.getByteTimeDomainData(data);
        const bars = [0, 1, 2, 3, 4].map((bar) => {
          let energy = 0;
          const from = bar * 40;
          for (let index = from; index < from + 40; index += 1) {
            const sample = (data[index] - 128) / 128;
            energy += sample * sample;
          }
          return Math.max(8, Math.min(28, Math.round(8 + Math.sqrt(energy / 40) * 90)));
        });
        setLevels(bars);
        frameRef.current = window.requestAnimationFrame(paint);
      };
      paint();

      const recognition = createRecognition();
      if (recognition) {
        recognition.lang = "en-US";
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.onresult = (event) => {
          let spoken = "";
          let draft = "";
          for (let index = 0; index < event.results.length; index += 1) {
            const piece = event.results[index][0].transcript;
            if (event.results[index].isFinal) spoken += piece;
            else draft += piece;
          }
          remember(spoken.trim(), draft.trim());
        };
        recognition.onerror = () => {
          recognitionRef.current = null;
        };
        recognition.onend = () => {
          if (!listenRef.current || recognitionRef.current !== recognition) return;
          try {
            recognition.start();
          } catch {
            recognitionRef.current = null;
          }
        };
        recognitionRef.current = recognition;
        try {
          recognition.start();
        } catch {
          recognitionRef.current = null;
        }
      }

      listenRef.current = true;
      setListening(true);
    } catch (caught) {
      const name = caught instanceof DOMException ? caught.name : "";
      const message =
        name === "NotAllowedError"
          ? "마이크 허용이 필요합니다. 주소창의 자물쇠에서 마이크를 허용한 뒤 다시 눌러 주세요."
          : name === "NotFoundError"
            ? "이 컴퓨터에서 마이크를 찾지 못했습니다."
            : name === "NotReadableError"
              ? "다른 프로그램이 마이크를 사용 중입니다. 그 프로그램을 닫고 다시 눌러 주세요."
              : "마이크를 열지 못했습니다. 권한을 허용했는지 확인해 주세요.";
      setError(message);
      releaseStream();
    }
  }

  useEffect(() => {
    if (!listening) {
      elapsedRef.current = 0;
      setElapsed(0);
      return;
    }
    const started = Date.now();
    const timer = window.setInterval(() => {
      const next = Math.floor((Date.now() - started) / 1000);
      elapsedRef.current = next;
      setElapsed(next);
    }, 250);
    return () => window.clearInterval(timer);
  }, [listening]);

  useEffect(() => {
    generation.current += 1;
    setListening(false);
    setTranscribing(false);
    setClipUrl(null);
    setClipSeconds(0);
    remember("", "");
    setError(null);
    return () => {
      generation.current += 1;
      listenRef.current = false;
      recognitionRef.current?.stop();
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      window.cancelAnimationFrame(frameRef.current);
      void audioRef.current?.close();
      if (clipUrlRef.current) URL.revokeObjectURL(clipUrlRef.current);
      clipUrlRef.current = null;
      clipBlobRef.current = null;
      clipSecondsRef.current = 0;
    };
  }, [roundKey]);

  return {
    listening,
    transcribing,
    elapsed,
    error,
    levels,
    transcript: [finalText, interim].filter(Boolean).join(" ").trim(),
    interim,
    clipUrl,
    clipSeconds,
    clipBlob: () => clipBlobRef.current,
    clipDuration: () => clipSecondsRef.current,
    start,
    stop,
  };
}
