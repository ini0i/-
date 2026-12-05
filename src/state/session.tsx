import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { BattleMode, LevelCode, RoundIndex, Stance, Weekday, ClashIssue } from "../types";
import { defaultProfile, issues, issueById } from "../data/content";
import { partnerById, partnerByLevel, type PartnerId } from "../data/partners";

type SessionValue = {
  userName: string;
  userAge: number;
  level: LevelCode;
  setLevel: (level: LevelCode) => void;
  isOnboarded: boolean;
  saveProfile: (name: string, age: number, level: LevelCode) => void;
  resetOnboarding: () => void;
  selectedIssueId: string;
  selectIssue: (issueId: string) => void;
  currentIssue: ClashIssue;
  day: Weekday;
  setDay: (day: Weekday) => void;
  mode: BattleMode;
  setMode: (mode: BattleMode) => void;
  round: RoundIndex;
  setRound: (round: RoundIndex) => void;
  stance: Stance;
  rollStance: () => void;
  transcripts: Record<RoundIndex, string>;
  setTranscript: (round: RoundIndex, text: string) => void;
  avatarUrl: string;
  setAvatar: (dataUrl: string) => void;
  partnerId: PartnerId;
  setPartner: (id: PartnerId) => void;
};

const SessionContext = createContext<SessionValue | null>(null);

const STORAGE_KEY = "issuetalk_user_session_v2";

export function SessionProvider({ children }: { children: ReactNode }) {
  // Load from localStorage or defaults
  const [userName, setUserName] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_name`);
      return saved || "";
    } catch {
      return "";
    }
  });

  const [userAge, setUserAge] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_age`);
      return saved ? parseInt(saved, 10) : 0;
    } catch {
      return 0;
    }
  });

  const [level, setLevel] = useState<LevelCode>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_level`) as LevelCode;
      return saved === "B1" || saved === "B2" || saved === "C1" ? saved : "B2";
    } catch {
      return "B2";
    }
  });

  const [isOnboarded, setIsOnboarded] = useState<boolean>(() => {
    try {
      return localStorage.getItem(`${STORAGE_KEY}_onboarded`) === "true";
    } catch {
      return false;
    }
  });

  const [selectedIssueId, setSelectedIssueId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_issue`);
      return saved || "robot-tax";
    } catch {
      return "robot-tax";
    }
  });

  const [day, setDayState] = useState<Weekday>("월");
  const [mode, setMode] = useState<BattleMode>("ai");
  const [round, setRound] = useState<RoundIndex>(1);
  const [stance, setStance] = useState<Stance>("con");
  const [stanceIssueId, setStanceIssueId] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<Record<RoundIndex, string>>({
    1: "",
    2: "",
    3: "",
  });
  const [avatarUrl, setAvatarUrl] = useState(() => {
    try {
      return localStorage.getItem(`${STORAGE_KEY}_avatar`) || "";
    } catch {
      return "";
    }
  });

  const setAvatar = useCallback((dataUrl: string) => {
    setAvatarUrl(dataUrl);
    try {
      if (dataUrl) localStorage.setItem(`${STORAGE_KEY}_avatar`, dataUrl);
      else localStorage.removeItem(`${STORAGE_KEY}_avatar`);
    } catch {
      setAvatarUrl("");
      throw new Error("사진을 저장하지 못했습니다. 더 작은 이미지를 골라 주세요.");
    }
  }, []);

  const [partnerId, setPartnerId] = useState<PartnerId>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_partner`);
      if (saved) return partnerById(saved).id;
    } catch {
      // ignore
    }
    return partnerByLevel(level).id;
  });

  const setPartner = useCallback((id: PartnerId) => {
    const partner = partnerById(id);
    setPartnerId(partner.id);
    setLevel(partner.level);
    try {
      localStorage.setItem(`${STORAGE_KEY}_partner`, partner.id);
      localStorage.setItem(`${STORAGE_KEY}_level`, partner.level);
    } catch {
      // ignore
    }
  }, []);

  // Sync to localStorage
  function saveProfile(name: string, age: number, newLevel: LevelCode) {
    const trimmedName = name.trim() || defaultProfile.nameKo;
    const validAge = age > 0 ? age : 24;
    setUserName(trimmedName);
    setUserAge(validAge);
    setLevel(newLevel);
    setIsOnboarded(true);

    try {
      localStorage.setItem(`${STORAGE_KEY}_name`, trimmedName);
      localStorage.setItem(`${STORAGE_KEY}_age`, String(validAge));
      localStorage.setItem(`${STORAGE_KEY}_level`, newLevel);
      localStorage.setItem(`${STORAGE_KEY}_onboarded`, "true");
    } catch {
      // storage quota or private mode
    }
  }

  function resetOnboarding() {
    setIsOnboarded(false);
    try {
      localStorage.removeItem(`${STORAGE_KEY}_onboarded`);
    } catch {
      // ignore
    }
  }

  function selectIssue(id: string) {
    const matched = issueById(id);
    setSelectedIssueId(matched.id);
    setDayState(matched.day);
    try {
      localStorage.setItem(`${STORAGE_KEY}_issue`, matched.id);
    } catch {
      // ignore
    }
  }

  const rollStance = useCallback(() => {
    const next: Stance = Math.random() < 0.5 ? "pro" : "con";
    setStance(next);
    setStanceIssueId(selectedIssueId);
  }, [selectedIssueId]);

  const setTranscript = useCallback((nextRound: RoundIndex, text: string) => {
    setTranscripts((current) => {
      if (current[nextRound] === text) return current;
      return { ...current, [nextRound]: text };
    });
  }, []);

  function setDay(newDay: Weekday) {
    setDayState(newDay);
    const dayIssue = issues.find((i) => i.day === newDay);
    if (dayIssue) {
      setSelectedIssueId(dayIssue.id);
    }
  }

  // Update level in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY}_level`, level);
    } catch {
      // ignore
    }
  }, [level]);

  const currentIssue = useMemo(() => {
    return issueById(selectedIssueId);
  }, [selectedIssueId]);

  const value = useMemo(
    () => ({
      userName,
      userAge,
      level,
      setLevel,
      isOnboarded,
      saveProfile,
      resetOnboarding,
      selectedIssueId,
      selectIssue,
      currentIssue,
      day,
      setDay,
      mode,
      setMode,
      round,
      setRound,
      stance,
      rollStance,
      transcripts,
      setTranscript,
      avatarUrl,
      setAvatar,
      partnerId,
      setPartner,
    }),
    [
      userName,
      userAge,
      level,
      isOnboarded,
      selectedIssueId,
      currentIssue,
      day,
      mode,
      round,
      stance,
      stanceIssueId,
      transcripts,
      avatarUrl,
      setAvatar,
      partnerId,
      setPartner,
    ],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) {
    throw new Error("SessionProvider가 필요합니다.");
  }
  return value;
}
