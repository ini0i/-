export type TopicId = "economy" | "tech" | "society" | "culture" | "global" | "labor" | "education" | "environment";

export type Weekday = "월" | "화" | "수" | "목" | "금";

export type LevelCode = "B1" | "B2" | "C1";

export type Stance = "pro" | "con";

export type BattleMode = "ai" | "vs";

export type RoundIndex = 1 | 2 | 3;

export interface DebateRound {
  index: RoundIndex;
  title: string;
  detail: string;
  seconds: number;
  aiRole: string;
  aiLine: string;
  userRole: string;
  userLine: string;
}

export interface ClashIssue {
  id: string;
  day: Weekday;
  clashLabel: string;
  topic: TopicId;
  topicEn: string;
  topicKo: string;
  date: string;
  issueNo: number;
  title: string;
  prompt: string;
  proPercent: number;
  conPercent: number;
  proPoint: string;
  conPoint: string;
  debateCount: number;
  averageScore: number;
  briefingTitle: string;
  summary: Record<LevelCode, string>;
  keywords: string[];
  conDefense: string;
  statsEvidence: string;
  hintDirection: string;
  rounds: DebateRound[];
}

export interface FeedPost {
  id: string;
  initial: string;
  name: string;
  tier: string;
  score: number;
  stance: Stance;
  topic: TopicId;
  topicKo: string;
  title: string;
  duration: string;
  quote: string;
  agree: number;
  disagree: number;
  comments: number;
  audioSrc?: string;
}

export interface RankRow {
  rank: number;
  name: string;
  score: number;
  tier: string;
  record: string;
  winRate: string;
  isMe?: boolean;
}

export interface ProfileStat {
  label: string;
  value: number;
}

export interface HistoryItem {
  id: string;
  topicKo: string;
  title: string;
  result: "승리" | "패배";
  score: number;
  rp: number;
}

export interface StrategyCard {
  id: string;
  icon: string;
  name: string;
  unlocked: boolean;
  equipped?: boolean;
  description?: string;
}

export interface DebaterProfile {
  nameKo: string;
  nameEn: string;
  age: number;
  initial: string;
  tier: string;
  mmr: number;
  streakDays: number;
  played: number;
  wins: number;
  losses: number;
  bestScore: number;
  grade: string;
  level: LevelCode;
  isOnboarded?: boolean;
  stats: ProfileStat[];
  history: HistoryItem[];
  cards: StrategyCard[];
  weakness: string;
}
