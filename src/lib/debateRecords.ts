const STORAGE_KEY = "issuetalk_debate_records_v1";
const MAX_RECORDS = 40;

export type DebateVerdict = "승리" | "패배" | "무승부";

export type DebateRecord = {
  id: string;
  savedAt: string;
  day: string;
  issueId: string;
  topicKo: string;
  title: string;
  partnerName: string;
  level: string;
  stance: "pro" | "con";
  lines: [string, string, string];
  verdict: DebateVerdict;
  score: number;
  logic: number;
  fluency: number;
  persuasion: number;
  comment: string;
  tip: string;
  usedRecording: boolean;
  takeGroup?: string;
};

export type RecordSummary = {
  played: number;
  wins: number;
  losses: number;
  draws: number;
  best: number;
  streak: number;
  logic: number;
  fluency: number;
  persuasion: number;
};

function localDay(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function isVerdict(value: unknown): value is DebateVerdict {
  return value === "승리" || value === "패배" || value === "무승부";
}

function isRecord(value: unknown): value is DebateRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<DebateRecord>;
  return (
    typeof record.id === "string" &&
    typeof record.savedAt === "string" &&
    typeof record.title === "string" &&
    Array.isArray(record.lines) &&
    record.lines.length === 3 &&
    isVerdict(record.verdict) &&
    typeof record.score === "number"
  );
}

export function readDebateRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isRecord);
  } catch {
    return [];
  }
}

export function saveDebateRecord(record: DebateRecord) {
  const next = [record, ...readDebateRecords().filter((item) => item.id !== record.id)].slice(0, MAX_RECORDS);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export function summarizeRecords(records: DebateRecord[]): RecordSummary {
  const played = records.length;
  const average = (pick: (record: DebateRecord) => number) =>
    played ? Math.round(records.reduce((sum, record) => sum + pick(record), 0) / played) : 0;
  const days = new Set(records.map((record) => record.day));
  const cursor = new Date();
  if (!days.has(localDay(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(localDay(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return {
    played,
    wins: records.filter((record) => record.verdict === "승리").length,
    losses: records.filter((record) => record.verdict === "패배").length,
    draws: records.filter((record) => record.verdict === "무승부").length,
    best: records.reduce((max, record) => Math.max(max, record.score), 0),
    streak,
    logic: average((record) => record.logic),
    fluency: average((record) => record.fluency),
    persuasion: average((record) => record.persuasion),
  };
}

export function createDebateRecord(
  input: Omit<DebateRecord, "savedAt" | "day">,
): DebateRecord {
  const now = new Date();
  return { ...input, savedAt: now.toISOString(), day: localDay(now) };
}
