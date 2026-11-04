import { useEffect, useRef, useState } from "react";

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
  const [supported, setSupported] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [finalText, setFinalText] = useState("");
  const [interim, setInterim] = useState("");
  const [levels, setLevels] = useState<number[]>([8, 8, 8, 8, 8]);

  const listenRef = useRef(false);
  const recognitionRef = useRef<BrowserRecognition | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const frameRef = useRef(0);

  function stopMeters() {
    window.cancelAnimationFrame(frameRef.current);
    void audioRef.current?.close();
    audioRef.current = null;
    setLevels([8, 8, 8, 8, 8]);
  }

  function stop() {
    listenRef.current = false;
    setListening(false);
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    recorderRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    stopMeters();
  }

  async function start() {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setSupported(false);
      setError("이 브라우저에서는 마이크를 사용할 수 없습니다.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      recorder.start();

      const audioContext = new AudioContext();
      audioRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const paint = () => {
        analyser.getByteFrequencyData(data);
        const next = [2, 6, 10, 14, 18].map((index) =>
          Math.max(8, Math.min(28, Math.round(data[index] / 8))),
        );
        setLevels(next);
        frameRef.current = window.requestAnimationFrame(paint);
      };
      paint();

      const recognition = createRecognition();
      if (!recognition) {
        setSupported(false);
        setError("녹음은 시작됐습니다. 이 브라우저는 실시간 전사를 지원하지 않습니다. Chrome에서 다시 시도해 주세요.");
      } else {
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
          setFinalText(spoken.trim());
          setInterim(draft.trim());
        };
        recognition.onerror = (event) => {
          if (event.error === "not-allowed") {
            setError("마이크 권한이 필요합니다. 브라우저에서 허용한 뒤 다시 시작해 주세요.");
            stop();
          } else if (event.error !== "aborted" && event.error !== "no-speech") {
            setError("전사가 잠시 끊겼습니다. 녹음은 계속됩니다.");
          }
        };
        recognition.onend = () => {
          if (!listenRef.current) return;
          try {
            recognition.start();
          } catch {
            setError("전사를 다시 잇지 못했습니다. 녹음 버튼을 한 번 더 눌러 주세요.");
          }
        };
        recognitionRef.current = recognition;
        recognition.start();
      }

      listenRef.current = true;
      setListening(true);
    } catch {
      setError("마이크를 열지 못했습니다. 권한을 허용했는지 확인해 주세요.");
      stop();
    }
  }

  useEffect(() => {
    setListening(false);
    setFinalText("");
    setInterim("");
    setError(null);
    return () => {
      listenRef.current = false;
      recognitionRef.current?.stop();
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      window.cancelAnimationFrame(frameRef.current);
      void audioRef.current?.close();
    };
  }, [roundKey]);

  return {
    listening,
    supported,
    error,
    levels,
    transcript: [finalText, interim].filter(Boolean).join(" ").trim(),
    interim,
    start,
    stop,
  };
}
