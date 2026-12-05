const DB_NAME = "issuetalk-recordings";
const STORE = "clips";
const DB_VERSION = 1;
const MAX_CLIPS = 40;
const MAX_BYTES = 12_000_000;

export const TAKE_GROUP_KEY = "issuetalk_take_group";

export type RecordingClip = {
  id: string;
  createdAt: string;
  authorName: string;
  debateId: string;
  round: number | null;
  issueId: string;
  topic: string;
  topicKo: string;
  title: string;
  stance: "pro" | "con";
  transcript: string;
  review: string;
  mimeType: string;
  durationSec: number;
  published: boolean;
  blob: Blob;
};

export type NewRecording = Omit<RecordingClip, "id" | "createdAt" | "review" | "mimeType"> & {
  review?: string;
};

function openDb() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: "id" });
        store.createIndex("createdAt", "createdAt");
        store.createIndex("debateId", "debateId");
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("녹음 저장소를 열지 못했습니다."));
  });
}

function transactionDone(tx: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("녹음을 저장하지 못했습니다."));
    tx.onabort = () => reject(tx.error ?? new Error("녹음 저장이 중단되었습니다."));
  });
}

export function formatClock(seconds: number) {
  const safe = Math.max(0, Math.round(seconds) || 0);
  const minute = Math.floor(safe / 60);
  return `${String(minute).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
}

export async function listRecordings() {
  const db = await openDb();
  try {
    const tx = db.transaction(STORE, "readonly");
    const done = transactionDone(tx);
    const request = tx.objectStore(STORE).getAll();
    const rows = await new Promise<RecordingClip[]>((resolve, reject) => {
      request.onsuccess = () => resolve((request.result as RecordingClip[]) ?? []);
      request.onerror = () => reject(request.error);
    });
    await done;
    return rows.sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  } finally {
    db.close();
  }
}

async function trimOldest(db: IDBDatabase) {
  const tx = db.transaction(STORE, "readwrite");
  const done = transactionDone(tx);
  const store = tx.objectStore(STORE);
  const rows = await new Promise<RecordingClip[]>((resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => resolve((request.result as RecordingClip[]) ?? []);
    request.onerror = () => reject(request.error);
  });
  const extra = rows
    .sort((left, right) => left.createdAt.localeCompare(right.createdAt))
    .slice(0, Math.max(0, rows.length - MAX_CLIPS));
  extra.forEach((row) => store.delete(row.id));
  await done;
}

export async function saveRecording(input: NewRecording) {
  if (!input.blob || input.blob.size < 100) {
    throw new Error("저장할 녹음이 너무 짧습니다.");
  }
  if (input.blob.size > MAX_BYTES) {
    throw new Error("12MB보다 작은 녹음만 저장할 수 있습니다.");
  }
  const clip: RecordingClip = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    authorName: input.authorName.trim() || "나",
    debateId: input.debateId,
    round: input.round,
    issueId: input.issueId,
    topic: input.topic,
    topicKo: input.topicKo,
    title: input.title.trim() || "이름 없는 녹음",
    stance: input.stance,
    transcript: input.transcript.trim(),
    review: (input.review || "").trim(),
    mimeType: input.blob.type || "audio/webm",
    durationSec: Math.max(0, Math.round(input.durationSec) || 0),
    published: input.published,
    blob: input.blob,
  };
  const db = await openDb();
  try {
    const tx = db.transaction(STORE, "readwrite");
    const done = transactionDone(tx);
    tx.objectStore(STORE).put(clip);
    await done;
    await trimOldest(db);
    return clip;
  } finally {
    db.close();
  }
}

export async function publishRecording(id: string) {
  const db = await openDb();
  try {
    const tx = db.transaction(STORE, "readwrite");
    const done = transactionDone(tx);
    const store = tx.objectStore(STORE);
    const current = await new Promise<RecordingClip | undefined>((resolve, reject) => {
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result as RecordingClip | undefined);
      request.onerror = () => reject(request.error);
    });
    if (current) store.put({ ...current, published: true });
    await done;
    if (!current) throw new Error("저장소에서 그 녹음을 찾지 못했습니다.");
  } finally {
    db.close();
  }
}

export async function deleteRecording(id: string) {
  const db = await openDb();
  try {
    const tx = db.transaction(STORE, "readwrite");
    const done = transactionDone(tx);
    tx.objectStore(STORE).delete(id);
    await done;
  } finally {
    db.close();
  }
}

export async function noteRecordings(debateId: string, review: string) {
  if (!debateId || !review.trim()) return;
  const db = await openDb();
  try {
    const tx = db.transaction(STORE, "readwrite");
    const done = transactionDone(tx);
    const request = tx.objectStore(STORE).index("debateId").openCursor(IDBKeyRange.only(debateId));
    request.onerror = () => tx.abort();
    request.onsuccess = () => {
      const cursor = request.result;
      if (!cursor) return;
      const value = cursor.value as RecordingClip;
      cursor.update({ ...value, review: review.trim().slice(0, 800) });
      cursor.continue();
    };
    await done;
  } finally {
    db.close();
  }
}
