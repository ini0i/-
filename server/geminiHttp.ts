import fs from "node:fs";
import path from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";

type RoundPayload = {
  index: number;
  title: string;
  opponent: string;
  learner: string;
  fromRecording: boolean;
};

type AnalyzeBody = {
  userName?: string;
  level?: string;
  stance?: string;
  topicKo?: string;
  title?: string;
  rounds?: RoundPayload[];
};

export type DebateAnalysis = {
  verdict: "승리" | "패배" | "무승부";
  score: number;
  logic: number;
  fluency: number;
  persuasion: number;
  relevance: number | null;
  substance: number | null;
  coherence: number | null;
  rankNote: string;
  comment: string;
  tip: string;
  model: string;
  usedRecording: boolean;
  missedRounds: number[];
};

const FALLBACK_MODELS = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-flash-latest"];

const hits = new Map<string, number[]>();

function clientIp(req: IncomingMessage) {
  const forwarded = req.headers["x-forwarded-for"];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return (raw?.split(",")[0]?.trim() || req.socket.remoteAddress || "local").slice(0, 80);
}

function allow(bucket: string, limit: number) {
  const now = Date.now();
  const recent = (hits.get(bucket) ?? []).filter((time) => now - time < 60_000);
  if (recent.length >= limit) {
    hits.set(bucket, recent);
    return false;
  }
  recent.push(now);
  hits.set(bucket, recent);
  if (hits.size > 4000) {
    const oldest = hits.keys().next().value;
    if (oldest) hits.delete(oldest);
  }
  return true;
}

function readKey(root?: string) {
  const fromEnv = process.env.GEMINI_API_KEY?.trim();
  if (fromEnv) return fromEnv;
  if (!root) return "";
  const file = path.join(root, ".env");
  if (!fs.existsSync(file)) return "";
  const text = fs.readFileSync(file, "utf8");
  const named = new Map<string, string>();
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) {
      if (/^AIza[\w-]{20,}$/.test(trimmed)) return trimmed;
      continue;
    }
    const name = trimmed.slice(0, eq).trim();
    const value = trimmed
      .slice(eq + 1)
      .trim()
      .replace(/^['"]|['"]$/g, "");
    if (value) named.set(name, value);
  }
  for (const name of [
    "GEMINI_API_KEY",
    "VITE_GEMINI_API_KEY",
    "GOOGLE_API_KEY",
    "GOOGLE_GENERATIVE_AI_API_KEY",
  ]) {
    const value = named.get(name);
    if (value) return value;
  }
  return "";
}

function clampScore(value: unknown) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.max(0, Math.min(100, Math.round(number)));
}

function hideKey(message: string, key: string) {
  const hidden = key ? message.split(key).join("[key]") : message;
  return hidden.replace(/AIza[\w-]{10,}/g, "[key]");
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

function readRequestBody(req: IncomingMessage, limit = 40_000) {
  if (req.readableEnded) return Promise.resolve("");
  return new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error("녹음이 너무 깁니다. 90초 안에서 다시 말해 주세요."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function readJson(req: IncomingMessage, limit = 40_000) {
  const preset = (req as IncomingMessage & { body?: unknown }).body;
  if (typeof preset === "string") {
    if (Buffer.byteLength(preset) > limit) throw new Error("녹음이 너무 깁니다. 90초 안에서 다시 말해 주세요.");
    return JSON.parse(preset || "{}") as unknown;
  }
  if (preset && typeof preset === "object") {
    const encoded = JSON.stringify(preset);
    if (Buffer.byteLength(encoded) > limit) throw new Error("녹음이 너무 깁니다. 90초 안에서 다시 말해 주세요.");
    return preset;
  }
  return JSON.parse((await readRequestBody(req, limit)) || "{}") as unknown;
}

function spokenRounds(body: AnalyzeBody) {
  return (body.rounds ?? []).filter((round) => round.fromRecording && round.learner.trim());
}

function missedRounds(body: AnalyzeBody) {
  const spoken = new Set(spokenRounds(body).map((round) => round.index));
  return (body.rounds ?? []).map((round) => round.index).filter((index) => !spoken.has(index));
}

function noSpeechResult(missed: number[]): DebateAnalysis {
  return {
    verdict: "패배",
    score: 0,
    logic: 0,
    fluency: 0,
    persuasion: 0,
    relevance: 0,
    substance: 0,
    coherence: 0,
    rankNote: "발언 없음",
    comment: "녹음된 영어가 없습니다. 예시 문장으로는 점수를 주지 않습니다.",
    tip: "대답하기를 누르고 논제에 맞는 영어를 말한 뒤 다시 채점해 주세요.",
    model: "규칙",
    usedRecording: false,
    missedRounds: missed,
  };
}

function judgeText(value: unknown, limit: number) {
  return String(value || "")
    .replace(/gemini/gi, "AI")
    .replace(/제미나이/g, "AI")
    .slice(0, limit);
}

function givenScore(value: unknown) {
  if (value === undefined || value === null || value === "") return null;
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  return Math.max(0, Math.min(100, Math.round(number)));
}

function applyJudgment(
  parsed: Omit<DebateAnalysis, "usedRecording" | "missedRounds" | "model"> & { model: string },
  missed: number[],
): DebateAnalysis {
  let verdict = parsed.verdict;
  let score = parsed.score;
  const relevance = parsed.relevance;
  const substance = parsed.substance;
  const coherence = parsed.coherence;
  const hasCriteria = relevance !== null && substance !== null && coherence !== null;
  const thin = hasCriteria && (relevance < 45 || substance < 40 || coherence < 40);
  const earnedWin =
    hasCriteria &&
    score >= 70 &&
    relevance >= 60 &&
    substance >= 55 &&
    coherence >= 55 &&
    parsed.logic >= 60 &&
    missed.length === 0;

  if (thin) {
    verdict = "패배";
    score = Math.min(score, 42);
  } else if (!earnedWin && verdict === "승리") {
    verdict = score >= 55 ? "무승부" : "패배";
  }
  if (missed.length > 0 && verdict === "승리") {
    verdict = "무승부";
    score = Math.min(score, 68);
  }

  return {
    ...parsed,
    verdict,
    score,
    usedRecording: true,
    missedRounds: missed,
  };
}

function buildPrompt(body: AnalyzeBody) {
  const missed = missedRounds(body);
  const rounds = spokenRounds(body)
    .map(
      (round) =>
        `라운드 ${round.index} ${round.title}\n상대: ${round.opponent}\n학습자(전사): ${round.learner.trim()}`,
    )
    .join("\n\n");

  return `너는 한국인 영어 학습자의 토론을 채점하는 심사위원이다.
학습자 이름: ${body.userName || "학습자"}
수준: ${body.level || "B2"}
주제 분야: ${body.topicKo || ""}
논제: ${body.title || ""}
학습자 입장: ${body.stance === "pro" ? "찬성" : "반대"}

채점 대상은 아래 전사된 발언뿐이다. 예시 문장, 상대 대사, 빈 라운드를 학습자가 말한 것으로 치지 마라.
말하지 않은 라운드: ${missed.length ? missed.join(", ") : "없음"}

기준을 각각 0부터 100까지 줘라.
- relevance: 논제와 자기 입장에 맞는가. 주제 밖이면 낮게.
- substance: 주장과 이유가 있는가. 한 단어, 맞장구, 알아듣기 힘든 조각이면 낮게.
- coherence: 말의 순서와 개연성이 있는가. 문장이 서로 어긋나면 낮게.
- logic: 이유와 반박이 성립하는가.
- fluency: 수준에 맞게 영어가 이어지는가. 문법 실수보다 의미가 끊기는지를 본다.
- persuasion: 상대가 흔들릴 만한 말인가.
- score: 위 기준의 종합. 주제에서 벗어나거나 내용이 빈약하거나 개연성이 없으면 45를 넘기지 마라.

승리는 세 라운드를 모두 말했고, 주장·이유·주제 적합성·개연성이 모두 분명할 때만 줘라.
그 외에는 무승부나 패배다. 빈 라운드가 있으면 승리를 주지 마라.
코멘트에는 심사위원으로만 말하고, 모델명이나 서비스 이름은 쓰지 마라.
코멘트와 팁은 한국어로, 실제로 전사된 표현을 짚어서 두세 문장으로 써라.

${rounds}

JSON만 반환하라.
{"verdict":"승리|패배|무승부","score":0,"logic":0,"fluency":0,"persuasion":0,"relevance":0,"substance":0,"coherence":0,"rankNote":"","comment":"","tip":""}`;
}

function preferModel(name: string) {
  const normalized = name.toLowerCase();
  if (/embed|image|tts|live|audio|aqa|robotics/.test(normalized)) return 100;
  let score = 40;
  if (normalized.includes("flash")) score -= 15;
  if (normalized.includes("lite")) score -= 4;
  if (normalized.includes("pro")) score += 8;
  return score;
}

async function listModels(key: string) {
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models", {
    headers: { "x-goog-api-key": key },
  });
  if (!response.ok) return [...FALLBACK_MODELS];
  const payload = (await response.json()) as {
    models?: Array<{ name?: string; supportedGenerationMethods?: string[] }>;
  };
  const names = (payload.models ?? [])
    .filter((model) => model.supportedGenerationMethods?.includes("generateContent"))
    .map((model) => (model.name ?? "").replace(/^models\//, ""))
    .filter(Boolean)
    .sort((left, right) => preferModel(left) - preferModel(right));
  return names.length ? names.slice(0, 6) : [...FALLBACK_MODELS];
}

async function askGemini(key: string, prompt: string) {
  let lastError = "AI 응답이 없습니다.";
  let sawQuota = false;
  const models = await listModels(key);
  for (const model of models) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key,
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.4,
            responseMimeType: "application/json",
          },
        }),
      },
    );
    const raw = await response.text();
    if (!response.ok) {
      lastError = "AI 채점에 실패했습니다. 잠시 뒤 다시 채점해 주세요.";
      if (response.status === 429) {
        sawQuota = true;
        continue;
      }
      if (response.status === 404 || response.status === 400) continue;
      throw new Error(lastError);
    }
    const payload = JSON.parse(raw) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
    const jsonStart = text.indexOf("{");
    const jsonEnd = text.lastIndexOf("}");
    if (jsonStart < 0 || jsonEnd < jsonStart) {
      lastError = "채점 JSON을 읽지 못했습니다.";
      continue;
    }
    const parsed = JSON.parse(text.slice(jsonStart, jsonEnd + 1)) as Partial<DebateAnalysis>;
    const verdict = parsed.verdict === "승리" || parsed.verdict === "패배" || parsed.verdict === "무승부"
      ? parsed.verdict
      : "무승부";
    return {
      verdict,
      score: clampScore(parsed.score),
      logic: clampScore(parsed.logic),
      fluency: clampScore(parsed.fluency),
      persuasion: clampScore(parsed.persuasion),
      relevance: givenScore(parsed.relevance),
      substance: givenScore(parsed.substance),
      coherence: givenScore(parsed.coherence),
      rankNote: judgeText(parsed.rankNote, 80),
      comment: judgeText(parsed.comment, 500),
      tip: judgeText(parsed.tip, 240),
      model: "AI",
    };
  }
  if (sawQuota) {
    throw new Error("AI 채점 한도를 모두 썼습니다. 잠시 뒤 다시 채점해 주세요.");
  }
  throw new Error(lastError);
}

function linePrompt(body: { partner?: string; level?: string; stance?: string; title?: string; source?: string }) {
  const voice =
    body.level === "B1"
      ? "아주 짧은 영어 한 문장. 쉬운 단어만. 12단어를 넘기지 마라."
      : body.level === "C1"
        ? "고급 영어 두 문장. 첫 문장은 날카로운 주장, 둘째 문장은 상대에게 답을 요구하는 질문."
        : "중급 영어 두 문장. 주장 하나와 이유 하나.";
  const side = body.stance === "pro" ? "반대" : "찬성";
  return `너는 영어 토론 상대 ${body.partner || "친구"}다. 학습자에게 말로 건넨다.
난이도: ${voice}
논제: ${body.title || ""}
너는 ${side} 쪽이다. 아래 주장의 뜻을 지키되, 대화하듯 다시 말해라.
원문: ${body.source || ""}
JSON만 반환하라. {"line":""}`;
}

async function askLine(key: string, prompt: string) {
  let lastError = "대사를 만들지 못했습니다.";
  const models = await listModels(key);
  for (const model of models) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key,
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, responseMimeType: "application/json" },
        }),
      },
    );
    const raw = await response.text();
    if (!response.ok) {
      lastError = hideKey(`${model}: ${raw.slice(0, 180)}`, key);
      if (response.status === 429 || response.status === 404 || response.status === 400) continue;
      throw new Error(lastError);
    }
    const payload = JSON.parse(raw) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start < 0 || end < start) continue;
    const parsed = JSON.parse(text.slice(start, end + 1)) as { line?: string };
    const line = String(parsed.line || "").replace(/\s+/g, " ").trim();
    if (line) return line.slice(0, 420);
  }
  throw new Error(lastError);
}

async function askTranscript(key: string, mimeType: string, audio: string) {
  const prompt = `너는 영어 받아쓰기 담당이다. 오디오에 실제로 들린 말만 영어로 옮겨라.
추임새와 반복도 들린 그대로 적어라. 문법 교정은 하지 마라.
말이 없거나 알아듣기 어려우면 빈 문자열로 둬라. 설명을 붙이지 마라.
JSON만 반환하라. {"text":""}`;
  let lastError = "받아쓰기를 만들지 못했습니다.";
  let sawQuota = false;
  const models = await listModels(key);
  for (const model of models) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key,
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }, { inlineData: { mimeType, data: audio } }],
            },
          ],
          generationConfig: { temperature: 0, responseMimeType: "application/json" },
        }),
      },
    );
    const raw = await response.text();
    if (!response.ok) {
      lastError = hideKey(`${model}: ${raw.slice(0, 180)}`, key);
      if (response.status === 429) sawQuota = true;
      if (response.status === 429 || response.status === 404 || response.status === 400 || response.status === 500 || response.status === 503) {
        continue;
      }
      throw new Error(lastError);
    }
    const payload = JSON.parse(raw) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start < 0 || end < start) continue;
    const parsed = JSON.parse(text.slice(start, end + 1)) as { text?: string };
    return String(parsed.text || "").replace(/\s+/g, " ").trim().slice(0, 1200);
  }
  if (sawQuota) {
    throw new Error("키는 연결됐지만, 이 키의 Gemini 사용 한도를 모두 썼습니다. Google AI Studio에서 할당량을 확인한 뒤 다시 말해 주세요.");
  }
  if (lastError.includes("503") || lastError.includes("high demand")) {
    throw new Error("Gemini가 잠시 붐빕니다. 몇 초 뒤 다시 말해 주세요.");
  }
  throw new Error("음성을 글로 옮기지 못했습니다. 잠시 뒤 다시 말해 주세요.");
}

function safeError(error: unknown, fallback: string) {
  const message = error instanceof Error ? error.message : fallback;
  return hideKey(message, process.env.GEMINI_API_KEY?.trim() || "").slice(0, 400);
}

export async function handleAnalyze(req: IncomingMessage, res: ServerResponse, root?: string) {
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "POST만 받을 수 있습니다." });
    return;
  }
  if (!allow(`analyze:${clientIp(req)}`, 15)) {
    sendJson(res, 429, { error: "채점 요청이 너무 많습니다. 잠시 뒤 다시 시도해 주세요." });
    return;
  }
  try {
    const body = (await readJson(req)) as AnalyzeBody;
    if (!Array.isArray(body.rounds) || !body.rounds.length) {
      sendJson(res, 400, { error: "채점할 발언이 없습니다." });
      return;
    }
    const missed = missedRounds(body);
    if (!spokenRounds(body).length) {
      sendJson(res, 200, noSpeechResult(missed));
      return;
    }
    const key = readKey(root);
    if (!key) {
      sendJson(res, 400, { error: "지금은 채점을 사용할 수 없습니다. 잠시 뒤 다시 시도해 주세요." });
      return;
    }
    const analysis = applyJudgment(await askGemini(key, buildPrompt(body)), missed);
    sendJson(res, 200, analysis);
  } catch (error) {
    sendJson(res, 502, { error: safeError(error, "채점에 실패했습니다.") });
  }
}

export async function handleLine(req: IncomingMessage, res: ServerResponse, root?: string) {
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "POST만 받을 수 있습니다." });
    return;
  }
  if (!allow(`line:${clientIp(req)}`, 40)) {
    sendJson(res, 429, { error: "요청이 너무 많습니다. 잠시 뒤 다시 시도해 주세요." });
    return;
  }
  let source = "";
  try {
    const body = (await readJson(req)) as {
      partner?: string;
      level?: string;
      stance?: string;
      title?: string;
      source?: string;
    };
    source = body.source?.trim() || "";
    if (!source) {
      sendJson(res, 400, { error: "말할 내용이 없습니다." });
      return;
    }
    const key = readKey(root);
    if (!key) {
      sendJson(res, 200, { line: source });
      return;
    }
    const line = await askLine(key, linePrompt(body));
    sendJson(res, 200, { line });
  } catch {
    sendJson(res, 200, { line: source });
  }
}

export async function handleTranscribe(req: IncomingMessage, res: ServerResponse, root?: string) {
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "POST만 받을 수 있습니다." });
    return;
  }
  if (!allow(`transcribe:${clientIp(req)}`, 10)) {
    sendJson(res, 429, { error: "받아쓰기 요청이 너무 많습니다. 잠시 뒤 다시 말해 주세요." });
    return;
  }
  try {
    const key = readKey(root);
    if (!key) {
      sendJson(res, 400, { error: "지금은 받아쓰기를 사용할 수 없습니다. 잠시 뒤 다시 말해 주세요." });
      return;
    }
    const body = (await readJson(req, 4_400_000)) as { mimeType?: string; audio?: string };
    const mimeType = body.mimeType?.split(";")[0]?.trim() || "";
    const audio = body.audio?.replace(/\s/g, "") || "";
    if (!mimeType.startsWith("audio/") || audio.length < 100 || audio.length > 4_200_000) {
      sendJson(res, 400, { error: audio.length > 4_200_000 ? "녹음이 너무 깁니다. 90초 안에서 다시 말해 주세요." : "받아 적을 녹음이 없습니다." });
      return;
    }
    const text = await askTranscript(key, mimeType, audio);
    sendJson(res, 200, { text });
  } catch (error) {
    sendJson(res, 502, { error: safeError(error, "받아쓰기에 실패했습니다.") });
  }
}
