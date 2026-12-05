// server/geminiHttp.ts
import fs from "node:fs";
import path from "node:path";
var FALLBACK_MODELS = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-flash-latest"];
var hits = /* @__PURE__ */ new Map();
function clientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return (raw?.split(",")[0]?.trim() || req.socket.remoteAddress || "local").slice(0, 80);
}
function allow(bucket, limit) {
  const now = Date.now();
  const recent = (hits.get(bucket) ?? []).filter((time) => now - time < 6e4);
  if (recent.length >= limit) {
    hits.set(bucket, recent);
    return false;
  }
  recent.push(now);
  hits.set(bucket, recent);
  if (hits.size > 4e3) {
    const oldest = hits.keys().next().value;
    if (oldest) hits.delete(oldest);
  }
  return true;
}
function readKey(root) {
  const fromEnv = process.env.GEMINI_API_KEY?.trim();
  if (fromEnv) return fromEnv;
  if (!root) return "";
  const file = path.join(root, ".env");
  if (!fs.existsSync(file)) return "";
  const text = fs.readFileSync(file, "utf8");
  const named = /* @__PURE__ */ new Map();
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) {
      if (/^AIza[\w-]{20,}$/.test(trimmed)) return trimmed;
      continue;
    }
    const name = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, "");
    if (value) named.set(name, value);
  }
  for (const name of [
    "GEMINI_API_KEY",
    "VITE_GEMINI_API_KEY",
    "GOOGLE_API_KEY",
    "GOOGLE_GENERATIVE_AI_API_KEY"
  ]) {
    const value = named.get(name);
    if (value) return value;
  }
  return "";
}
function clampScore(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.max(0, Math.min(100, Math.round(number)));
}
function hideKey(message, key) {
  const hidden = key ? message.split(key).join("[key]") : message;
  return hidden.replace(/AIza[\w-]{10,}/g, "[key]");
}
function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}
function readRequestBody(req, limit = 4e4) {
  if (req.readableEnded) return Promise.resolve("");
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error("\uB179\uC74C\uC774 \uB108\uBB34 \uAE41\uB2C8\uB2E4. 90\uCD08 \uC548\uC5D0\uC11C \uB2E4\uC2DC \uB9D0\uD574 \uC8FC\uC138\uC694."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}
async function readJson(req, limit = 4e4) {
  const preset = req.body;
  if (typeof preset === "string") {
    if (Buffer.byteLength(preset) > limit) throw new Error("\uB179\uC74C\uC774 \uB108\uBB34 \uAE41\uB2C8\uB2E4. 90\uCD08 \uC548\uC5D0\uC11C \uB2E4\uC2DC \uB9D0\uD574 \uC8FC\uC138\uC694.");
    return JSON.parse(preset || "{}");
  }
  if (preset && typeof preset === "object") {
    const encoded = JSON.stringify(preset);
    if (Buffer.byteLength(encoded) > limit) throw new Error("\uB179\uC74C\uC774 \uB108\uBB34 \uAE41\uB2C8\uB2E4. 90\uCD08 \uC548\uC5D0\uC11C \uB2E4\uC2DC \uB9D0\uD574 \uC8FC\uC138\uC694.");
    return preset;
  }
  return JSON.parse(await readRequestBody(req, limit) || "{}");
}
function spokenRounds(body) {
  return (body.rounds ?? []).filter((round) => round.fromRecording && round.learner.trim());
}
function missedRounds(body) {
  const spoken = new Set(spokenRounds(body).map((round) => round.index));
  return (body.rounds ?? []).map((round) => round.index).filter((index) => !spoken.has(index));
}
function noSpeechResult(missed) {
  return {
    verdict: "\uD328\uBC30",
    score: 0,
    logic: 0,
    fluency: 0,
    persuasion: 0,
    relevance: 0,
    substance: 0,
    coherence: 0,
    rankNote: "\uBC1C\uC5B8 \uC5C6\uC74C",
    comment: "\uB179\uC74C\uB41C \uC601\uC5B4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4. \uC608\uC2DC \uBB38\uC7A5\uC73C\uB85C\uB294 \uC810\uC218\uB97C \uC8FC\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",
    tip: "\uB300\uB2F5\uD558\uAE30\uB97C \uB204\uB974\uACE0 \uB17C\uC81C\uC5D0 \uB9DE\uB294 \uC601\uC5B4\uB97C \uB9D0\uD55C \uB4A4 \uB2E4\uC2DC \uCC44\uC810\uD574 \uC8FC\uC138\uC694.",
    model: "\uADDC\uCE59",
    usedRecording: false,
    missedRounds: missed
  };
}
function judgeText(value, limit) {
  return String(value || "").replace(/gemini/gi, "AI").replace(/제미나이/g, "AI").slice(0, limit);
}
function givenScore(value) {
  if (value === void 0 || value === null || value === "") return null;
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  return Math.max(0, Math.min(100, Math.round(number)));
}
function applyJudgment(parsed, missed) {
  let verdict = parsed.verdict;
  let score = parsed.score;
  const relevance = parsed.relevance;
  const substance = parsed.substance;
  const coherence = parsed.coherence;
  const hasCriteria = relevance !== null && substance !== null && coherence !== null;
  const thin = hasCriteria && (relevance < 45 || substance < 40 || coherence < 40);
  const earnedWin = hasCriteria && score >= 70 && relevance >= 60 && substance >= 55 && coherence >= 55 && parsed.logic >= 60 && missed.length === 0;
  if (thin) {
    verdict = "\uD328\uBC30";
    score = Math.min(score, 42);
  } else if (!earnedWin && verdict === "\uC2B9\uB9AC") {
    verdict = score >= 55 ? "\uBB34\uC2B9\uBD80" : "\uD328\uBC30";
  }
  if (missed.length > 0 && verdict === "\uC2B9\uB9AC") {
    verdict = "\uBB34\uC2B9\uBD80";
    score = Math.min(score, 68);
  }
  return {
    ...parsed,
    verdict,
    score,
    usedRecording: true,
    missedRounds: missed
  };
}
function buildPrompt(body) {
  const missed = missedRounds(body);
  const rounds = spokenRounds(body).map(
    (round) => `\uB77C\uC6B4\uB4DC ${round.index} ${round.title}
\uC0C1\uB300: ${round.opponent}
\uD559\uC2B5\uC790(\uC804\uC0AC): ${round.learner.trim()}`
  ).join("\n\n");
  return `\uB108\uB294 \uD55C\uAD6D\uC778 \uC601\uC5B4 \uD559\uC2B5\uC790\uC758 \uD1A0\uB860\uC744 \uCC44\uC810\uD558\uB294 \uC2EC\uC0AC\uC704\uC6D0\uC774\uB2E4.
\uD559\uC2B5\uC790 \uC774\uB984: ${body.userName || "\uD559\uC2B5\uC790"}
\uC218\uC900: ${body.level || "B2"}
\uC8FC\uC81C \uBD84\uC57C: ${body.topicKo || ""}
\uB17C\uC81C: ${body.title || ""}
\uD559\uC2B5\uC790 \uC785\uC7A5: ${body.stance === "pro" ? "\uCC2C\uC131" : "\uBC18\uB300"}

\uCC44\uC810 \uB300\uC0C1\uC740 \uC544\uB798 \uC804\uC0AC\uB41C \uBC1C\uC5B8\uBFD0\uC774\uB2E4. \uC608\uC2DC \uBB38\uC7A5, \uC0C1\uB300 \uB300\uC0AC, \uBE48 \uB77C\uC6B4\uB4DC\uB97C \uD559\uC2B5\uC790\uAC00 \uB9D0\uD55C \uAC83\uC73C\uB85C \uCE58\uC9C0 \uB9C8\uB77C.
\uB9D0\uD558\uC9C0 \uC54A\uC740 \uB77C\uC6B4\uB4DC: ${missed.length ? missed.join(", ") : "\uC5C6\uC74C"}

\uAE30\uC900\uC744 \uAC01\uAC01 0\uBD80\uD130 100\uAE4C\uC9C0 \uC918\uB77C.
- relevance: \uB17C\uC81C\uC640 \uC790\uAE30 \uC785\uC7A5\uC5D0 \uB9DE\uB294\uAC00. \uC8FC\uC81C \uBC16\uC774\uBA74 \uB0AE\uAC8C.
- substance: \uC8FC\uC7A5\uACFC \uC774\uC720\uAC00 \uC788\uB294\uAC00. \uD55C \uB2E8\uC5B4, \uB9DE\uC7A5\uAD6C, \uC54C\uC544\uB4E3\uAE30 \uD798\uB4E0 \uC870\uAC01\uC774\uBA74 \uB0AE\uAC8C.
- coherence: \uB9D0\uC758 \uC21C\uC11C\uC640 \uAC1C\uC5F0\uC131\uC774 \uC788\uB294\uAC00. \uBB38\uC7A5\uC774 \uC11C\uB85C \uC5B4\uAE0B\uB098\uBA74 \uB0AE\uAC8C.
- logic: \uC774\uC720\uC640 \uBC18\uBC15\uC774 \uC131\uB9BD\uD558\uB294\uAC00.
- fluency: \uC218\uC900\uC5D0 \uB9DE\uAC8C \uC601\uC5B4\uAC00 \uC774\uC5B4\uC9C0\uB294\uAC00. \uBB38\uBC95 \uC2E4\uC218\uBCF4\uB2E4 \uC758\uBBF8\uAC00 \uB04A\uAE30\uB294\uC9C0\uB97C \uBCF8\uB2E4.
- persuasion: \uC0C1\uB300\uAC00 \uD754\uB4E4\uB9B4 \uB9CC\uD55C \uB9D0\uC778\uAC00.
- score: \uC704 \uAE30\uC900\uC758 \uC885\uD569. \uC8FC\uC81C\uC5D0\uC11C \uBC97\uC5B4\uB098\uAC70\uB098 \uB0B4\uC6A9\uC774 \uBE48\uC57D\uD558\uAC70\uB098 \uAC1C\uC5F0\uC131\uC774 \uC5C6\uC73C\uBA74 45\uB97C \uB118\uAE30\uC9C0 \uB9C8\uB77C.

\uC2B9\uB9AC\uB294 \uC138 \uB77C\uC6B4\uB4DC\uB97C \uBAA8\uB450 \uB9D0\uD588\uACE0, \uC8FC\uC7A5\xB7\uC774\uC720\xB7\uC8FC\uC81C \uC801\uD569\uC131\xB7\uAC1C\uC5F0\uC131\uC774 \uBAA8\uB450 \uBD84\uBA85\uD560 \uB54C\uB9CC \uC918\uB77C.
\uADF8 \uC678\uC5D0\uB294 \uBB34\uC2B9\uBD80\uB098 \uD328\uBC30\uB2E4. \uBE48 \uB77C\uC6B4\uB4DC\uAC00 \uC788\uC73C\uBA74 \uC2B9\uB9AC\uB97C \uC8FC\uC9C0 \uB9C8\uB77C.
\uCF54\uBA58\uD2B8\uC5D0\uB294 \uC2EC\uC0AC\uC704\uC6D0\uC73C\uB85C\uB9CC \uB9D0\uD558\uACE0, \uBAA8\uB378\uBA85\uC774\uB098 \uC11C\uBE44\uC2A4 \uC774\uB984\uC740 \uC4F0\uC9C0 \uB9C8\uB77C.
\uCF54\uBA58\uD2B8\uC640 \uD301\uC740 \uD55C\uAD6D\uC5B4\uB85C, \uC2E4\uC81C\uB85C \uC804\uC0AC\uB41C \uD45C\uD604\uC744 \uC9DA\uC5B4\uC11C \uB450\uC138 \uBB38\uC7A5\uC73C\uB85C \uC368\uB77C.

${rounds}

JSON\uB9CC \uBC18\uD658\uD558\uB77C.
{"verdict":"\uC2B9\uB9AC|\uD328\uBC30|\uBB34\uC2B9\uBD80","score":0,"logic":0,"fluency":0,"persuasion":0,"relevance":0,"substance":0,"coherence":0,"rankNote":"","comment":"","tip":""}`;
}
function preferModel(name) {
  const normalized = name.toLowerCase();
  if (/embed|image|tts|live|audio|aqa|robotics/.test(normalized)) return 100;
  let score = 40;
  if (normalized.includes("flash")) score -= 15;
  if (normalized.includes("lite")) score -= 4;
  if (normalized.includes("pro")) score += 8;
  return score;
}
async function listModels(key) {
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models", {
    headers: { "x-goog-api-key": key }
  });
  if (!response.ok) return [...FALLBACK_MODELS];
  const payload = await response.json();
  const names = (payload.models ?? []).filter((model) => model.supportedGenerationMethods?.includes("generateContent")).map((model) => (model.name ?? "").replace(/^models\//, "")).filter(Boolean).sort((left, right) => preferModel(left) - preferModel(right));
  return names.length ? names.slice(0, 6) : [...FALLBACK_MODELS];
}
async function askGemini(key, prompt) {
  let lastError = "AI \uC751\uB2F5\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.";
  let sawQuota = false;
  const models = await listModels(key);
  for (const model of models) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.4,
            responseMimeType: "application/json"
          }
        })
      }
    );
    const raw = await response.text();
    if (!response.ok) {
      lastError = "AI \uCC44\uC810\uC5D0 \uC2E4\uD328\uD588\uC2B5\uB2C8\uB2E4. \uC7A0\uC2DC \uB4A4 \uB2E4\uC2DC \uCC44\uC810\uD574 \uC8FC\uC138\uC694.";
      if (response.status === 429) {
        sawQuota = true;
        continue;
      }
      if (response.status === 404 || response.status === 400) continue;
      throw new Error(lastError);
    }
    const payload = JSON.parse(raw);
    const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
    const jsonStart = text.indexOf("{");
    const jsonEnd = text.lastIndexOf("}");
    if (jsonStart < 0 || jsonEnd < jsonStart) {
      lastError = "\uCC44\uC810 JSON\uC744 \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.";
      continue;
    }
    const parsed = JSON.parse(text.slice(jsonStart, jsonEnd + 1));
    const verdict = parsed.verdict === "\uC2B9\uB9AC" || parsed.verdict === "\uD328\uBC30" || parsed.verdict === "\uBB34\uC2B9\uBD80" ? parsed.verdict : "\uBB34\uC2B9\uBD80";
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
      model: "AI"
    };
  }
  if (sawQuota) {
    throw new Error("AI \uCC44\uC810 \uD55C\uB3C4\uB97C \uBAA8\uB450 \uC37C\uC2B5\uB2C8\uB2E4. \uC7A0\uC2DC \uB4A4 \uB2E4\uC2DC \uCC44\uC810\uD574 \uC8FC\uC138\uC694.");
  }
  throw new Error(lastError);
}
function linePrompt(body) {
  const voice = body.level === "B1" ? "\uC544\uC8FC \uC9E7\uC740 \uC601\uC5B4 \uD55C \uBB38\uC7A5. \uC26C\uC6B4 \uB2E8\uC5B4\uB9CC. 12\uB2E8\uC5B4\uB97C \uB118\uAE30\uC9C0 \uB9C8\uB77C." : body.level === "C1" ? "\uACE0\uAE09 \uC601\uC5B4 \uB450 \uBB38\uC7A5. \uCCAB \uBB38\uC7A5\uC740 \uB0A0\uCE74\uB85C\uC6B4 \uC8FC\uC7A5, \uB458\uC9F8 \uBB38\uC7A5\uC740 \uC0C1\uB300\uC5D0\uAC8C \uB2F5\uC744 \uC694\uAD6C\uD558\uB294 \uC9C8\uBB38." : "\uC911\uAE09 \uC601\uC5B4 \uB450 \uBB38\uC7A5. \uC8FC\uC7A5 \uD558\uB098\uC640 \uC774\uC720 \uD558\uB098.";
  const side = body.stance === "pro" ? "\uBC18\uB300" : "\uCC2C\uC131";
  return `\uB108\uB294 \uC601\uC5B4 \uD1A0\uB860 \uC0C1\uB300 ${body.partner || "\uCE5C\uAD6C"}\uB2E4. \uD559\uC2B5\uC790\uC5D0\uAC8C \uB9D0\uB85C \uAC74\uB128\uB2E4.
\uB09C\uC774\uB3C4: ${voice}
\uB17C\uC81C: ${body.title || ""}
\uB108\uB294 ${side} \uCABD\uC774\uB2E4. \uC544\uB798 \uC8FC\uC7A5\uC758 \uB73B\uC744 \uC9C0\uD0A4\uB418, \uB300\uD654\uD558\uB4EF \uB2E4\uC2DC \uB9D0\uD574\uB77C.
\uC6D0\uBB38: ${body.source || ""}
JSON\uB9CC \uBC18\uD658\uD558\uB77C. {"line":""}`;
}
async function askLine(key, prompt) {
  let lastError = "\uB300\uC0AC\uB97C \uB9CC\uB4E4\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.";
  const models = await listModels(key);
  for (const model of models) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, responseMimeType: "application/json" }
        })
      }
    );
    const raw = await response.text();
    if (!response.ok) {
      lastError = hideKey(`${model}: ${raw.slice(0, 180)}`, key);
      if (response.status === 429 || response.status === 404 || response.status === 400) continue;
      throw new Error(lastError);
    }
    const payload = JSON.parse(raw);
    const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start < 0 || end < start) continue;
    const parsed = JSON.parse(text.slice(start, end + 1));
    const line = String(parsed.line || "").replace(/\s+/g, " ").trim();
    if (line) return line.slice(0, 420);
  }
  throw new Error(lastError);
}
async function askTranscript(key, mimeType, audio) {
  const prompt = `\uB108\uB294 \uC601\uC5B4 \uBC1B\uC544\uC4F0\uAE30 \uB2F4\uB2F9\uC774\uB2E4. \uC624\uB514\uC624\uC5D0 \uC2E4\uC81C\uB85C \uB4E4\uB9B0 \uB9D0\uB9CC \uC601\uC5B4\uB85C \uC62E\uACA8\uB77C.
\uCD94\uC784\uC0C8\uC640 \uBC18\uBCF5\uB3C4 \uB4E4\uB9B0 \uADF8\uB300\uB85C \uC801\uC5B4\uB77C. \uBB38\uBC95 \uAD50\uC815\uC740 \uD558\uC9C0 \uB9C8\uB77C.
\uB9D0\uC774 \uC5C6\uAC70\uB098 \uC54C\uC544\uB4E3\uAE30 \uC5B4\uB824\uC6B0\uBA74 \uBE48 \uBB38\uC790\uC5F4\uB85C \uB46C\uB77C. \uC124\uBA85\uC744 \uBD99\uC774\uC9C0 \uB9C8\uB77C.
JSON\uB9CC \uBC18\uD658\uD558\uB77C. {"text":""}`;
  let lastError = "\uBC1B\uC544\uC4F0\uAE30\uB97C \uB9CC\uB4E4\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.";
  let sawQuota = false;
  const models = await listModels(key);
  for (const model of models) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }, { inlineData: { mimeType, data: audio } }]
            }
          ],
          generationConfig: { temperature: 0, responseMimeType: "application/json" }
        })
      }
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
    const payload = JSON.parse(raw);
    const text = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start < 0 || end < start) continue;
    const parsed = JSON.parse(text.slice(start, end + 1));
    return String(parsed.text || "").replace(/\s+/g, " ").trim().slice(0, 1200);
  }
  if (sawQuota) {
    throw new Error("\uD0A4\uB294 \uC5F0\uACB0\uB410\uC9C0\uB9CC, \uC774 \uD0A4\uC758 Gemini \uC0AC\uC6A9 \uD55C\uB3C4\uB97C \uBAA8\uB450 \uC37C\uC2B5\uB2C8\uB2E4. Google AI Studio\uC5D0\uC11C \uD560\uB2F9\uB7C9\uC744 \uD655\uC778\uD55C \uB4A4 \uB2E4\uC2DC \uB9D0\uD574 \uC8FC\uC138\uC694.");
  }
  if (lastError.includes("503") || lastError.includes("high demand")) {
    throw new Error("Gemini\uAC00 \uC7A0\uC2DC \uBD90\uBE55\uB2C8\uB2E4. \uBA87 \uCD08 \uB4A4 \uB2E4\uC2DC \uB9D0\uD574 \uC8FC\uC138\uC694.");
  }
  throw new Error("\uC74C\uC131\uC744 \uAE00\uB85C \uC62E\uAE30\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uC7A0\uC2DC \uB4A4 \uB2E4\uC2DC \uB9D0\uD574 \uC8FC\uC138\uC694.");
}
function safeError(error, fallback) {
  const message = error instanceof Error ? error.message : fallback;
  return hideKey(message, process.env.GEMINI_API_KEY?.trim() || "").slice(0, 400);
}
async function handleAnalyze(req, res, root) {
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "POST\uB9CC \uBC1B\uC744 \uC218 \uC788\uC2B5\uB2C8\uB2E4." });
    return;
  }
  if (!allow(`analyze:${clientIp(req)}`, 15)) {
    sendJson(res, 429, { error: "\uCC44\uC810 \uC694\uCCAD\uC774 \uB108\uBB34 \uB9CE\uC2B5\uB2C8\uB2E4. \uC7A0\uC2DC \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD574 \uC8FC\uC138\uC694." });
    return;
  }
  try {
    const body = await readJson(req);
    if (!Array.isArray(body.rounds) || !body.rounds.length) {
      sendJson(res, 400, { error: "\uCC44\uC810\uD560 \uBC1C\uC5B8\uC774 \uC5C6\uC2B5\uB2C8\uB2E4." });
      return;
    }
    const missed = missedRounds(body);
    if (!spokenRounds(body).length) {
      sendJson(res, 200, noSpeechResult(missed));
      return;
    }
    const key = readKey(root);
    if (!key) {
      sendJson(res, 400, { error: "\uC9C0\uAE08\uC740 \uCC44\uC810\uC744 \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uC7A0\uC2DC \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD574 \uC8FC\uC138\uC694." });
      return;
    }
    const analysis = applyJudgment(await askGemini(key, buildPrompt(body)), missed);
    sendJson(res, 200, analysis);
  } catch (error) {
    sendJson(res, 502, { error: safeError(error, "\uCC44\uC810\uC5D0 \uC2E4\uD328\uD588\uC2B5\uB2C8\uB2E4.") });
  }
}
async function handleLine(req, res, root) {
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "POST\uB9CC \uBC1B\uC744 \uC218 \uC788\uC2B5\uB2C8\uB2E4." });
    return;
  }
  if (!allow(`line:${clientIp(req)}`, 40)) {
    sendJson(res, 429, { error: "\uC694\uCCAD\uC774 \uB108\uBB34 \uB9CE\uC2B5\uB2C8\uB2E4. \uC7A0\uC2DC \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD574 \uC8FC\uC138\uC694." });
    return;
  }
  let source = "";
  try {
    const body = await readJson(req);
    source = body.source?.trim() || "";
    if (!source) {
      sendJson(res, 400, { error: "\uB9D0\uD560 \uB0B4\uC6A9\uC774 \uC5C6\uC2B5\uB2C8\uB2E4." });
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
async function handleTranscribe(req, res, root) {
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "POST\uB9CC \uBC1B\uC744 \uC218 \uC788\uC2B5\uB2C8\uB2E4." });
    return;
  }
  if (!allow(`transcribe:${clientIp(req)}`, 10)) {
    sendJson(res, 429, { error: "\uBC1B\uC544\uC4F0\uAE30 \uC694\uCCAD\uC774 \uB108\uBB34 \uB9CE\uC2B5\uB2C8\uB2E4. \uC7A0\uC2DC \uB4A4 \uB2E4\uC2DC \uB9D0\uD574 \uC8FC\uC138\uC694." });
    return;
  }
  try {
    const key = readKey(root);
    if (!key) {
      sendJson(res, 400, { error: "\uC9C0\uAE08\uC740 \uBC1B\uC544\uC4F0\uAE30\uB97C \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uC7A0\uC2DC \uB4A4 \uB2E4\uC2DC \uB9D0\uD574 \uC8FC\uC138\uC694." });
      return;
    }
    const body = await readJson(req, 44e5);
    const mimeType = body.mimeType?.split(";")[0]?.trim() || "";
    const audio = body.audio?.replace(/\s/g, "") || "";
    if (!mimeType.startsWith("audio/") || audio.length < 100 || audio.length > 42e5) {
      sendJson(res, 400, { error: audio.length > 42e5 ? "\uB179\uC74C\uC774 \uB108\uBB34 \uAE41\uB2C8\uB2E4. 90\uCD08 \uC548\uC5D0\uC11C \uB2E4\uC2DC \uB9D0\uD574 \uC8FC\uC138\uC694." : "\uBC1B\uC544 \uC801\uC744 \uB179\uC74C\uC774 \uC5C6\uC2B5\uB2C8\uB2E4." });
      return;
    }
    const text = await askTranscript(key, mimeType, audio);
    sendJson(res, 200, { text });
  } catch (error) {
    sendJson(res, 502, { error: safeError(error, "\uBC1B\uC544\uC4F0\uAE30\uC5D0 \uC2E4\uD328\uD588\uC2B5\uB2C8\uB2E4.") });
  }
}
export {
  handleAnalyze,
  handleLine,
  handleTranscribe
};
