import fs from "node:fs";
import path from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin } from "vite";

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
  rankNote: string;
  comment: string;
  tip: string;
  model: string;
  usedRecording: boolean;
};

const FALLBACK_MODELS = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-flash-latest"];

function readKey(root: string) {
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
  return key ? message.split(key).join("[key]") : message;
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

function readRequestBody(req: IncomingMessage) {
  return new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > 40_000) {
        reject(new Error("요청이 너무 깁니다."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function buildPrompt(body: AnalyzeBody) {
  const rounds = (body.rounds ?? [])
    .map(
      (round) =>
        `라운드 ${round.index} ${round.title}\n상대: ${round.opponent}\n학습자${round.fromRecording ? "(녹음)" : "(예시 발언)"}: ${round.learner}`,
    )
    .join("\n\n");

  return `너는 한국인 영어 학습자의 토론을 채점하는 심사위원이다.
학습자 이름: ${body.userName || "학습자"}
수준: ${body.level || "B2"}
주제 분야: ${body.topicKo || ""}
논제: ${body.title || ""}
학습자 입장: ${body.stance === "pro" ? "찬성" : "반대"}

아래 발언만 보고 학습자 영어를 채점하라. 상대 발언은 맥락일 뿐 점수를 주지 마라.
논리, 유창성, 설득을 각각 0부터 100까지 주고, 종합 점수도 0부터 100까지 줘라.
코멘트와 팁은 한국어로, 실제로 말한 표현을 짚어서 두세 문장으로 써라.
승패는 학습자 종합 점수가 상대보다 나아 보이면 승리, 비슷하면 무승부, 아니면 패배다.

${rounds}

JSON만 반환하라.
{"verdict":"승리|패배|무승부","score":0,"logic":0,"fluency":0,"persuasion":0,"rankNote":"상위 n% · 리그 레이팅 +N RP","comment":"","tip":""}`;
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
  let lastError = "Gemini 응답이 없습니다.";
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
      lastError = hideKey(`${model}: ${raw.slice(0, 280)}`, key);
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
      rankNote: String(parsed.rankNote || "").slice(0, 80),
      comment: String(parsed.comment || "").slice(0, 500),
      tip: String(parsed.tip || "").slice(0, 240),
      model,
    };
  }
  if (sawQuota) {
    throw new Error("키는 연결됐지만, 이 키의 Gemini 사용 한도를 모두 썼습니다. Google AI Studio에서 할당량을 확인한 뒤 다시 채점해 주세요.");
  }
  throw new Error(lastError);
}

export function geminiAnalyzePlugin(root: string): Plugin {
  return {
    name: "gemini-analyze",
    configureServer(server) {
      server.middlewares.use("/api/gemini/analyze", async (req, res) => {
        if (req.method !== "POST") {
          sendJson(res, 405, { error: "POST만 받을 수 있습니다." });
          return;
        }
        try {
          const key = readKey(root);
          if (!key) {
            sendJson(res, 400, {
              error: ".env에 저장된 Gemini 키가 없습니다. GEMINI_API_KEY=키 한 줄을 저장한 뒤 다시 채점해 주세요.",
            });
            return;
          }
          const body = JSON.parse((await readRequestBody(req)) || "{}") as AnalyzeBody;
          if (!body.rounds?.length) {
            sendJson(res, 400, { error: "채점할 발언이 없습니다." });
            return;
          }
          const analysis = await askGemini(key, buildPrompt(body));
          const usedRecording = body.rounds.some((round) => round.fromRecording);
          sendJson(res, 200, { ...analysis, usedRecording });
        } catch (error) {
          const message = error instanceof Error ? error.message : "채점에 실패했습니다.";
          sendJson(res, 502, { error: message.slice(0, 400) });
        }
      });
    },
  };
}
