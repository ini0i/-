import type { LevelCode } from "../types";

export type PartnerId = "kong" | "bari" | "nuri";
export type PartnerMotion = "idle" | "think" | "talk" | "listen" | "cheer" | "point" | "disagree" | "conclude";

export type DebatePartner = {
  id: PartnerId;
  name: string;
  level: LevelCode;
  rank: string;
  note: string;
  color: string;
};

const legacyIds: Record<string, PartnerId> = {
  chiikawa: "kong",
  hachiware: "bari",
  usagi: "nuri",
};

export const partners: DebatePartner[] = [
  {
    id: "kong",
    name: "서아",
    level: "B1",
    rank: "초급",
    note: "짧고 쉬운 문장으로 먼저 말을 겁니다.",
    color: "#F6E7B2",
  },
  {
    id: "bari",
    name: "도윤",
    level: "B2",
    rank: "중급",
    note: "이유를 붙여 또렷하게 반박합니다.",
    color: "#D7EFE8",
  },
  {
    id: "nuri",
    name: "하린",
    level: "C1",
    rank: "고급",
    note: "빠르게 파고들며 답을 요구합니다.",
    color: "#E4D7F2",
  },
];

export function partnerById(id: string) {
  const mapped = legacyIds[id] ?? id;
  return partners.find((partner) => partner.id === mapped) ?? partners[0];
}

export function partnerByLevel(level: LevelCode) {
  return partners.find((partner) => partner.level === level) ?? partners[0];
}

export function partnerImage(id: PartnerId, motion: PartnerMotion = "idle") {
  return `/partners/${id}/${motion}.png?v=7`;
}
