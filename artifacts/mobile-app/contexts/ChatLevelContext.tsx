import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ── Chat Relationship Levels ────────────────────────────────────────────────
export interface ChatLevel {
  level: number;
  name: string;
  nameEn: string;
  emoji: string;
  color: string;
  gradient: [string, string];
  minMessages: number;
  description: string;
  perk: string;
  upgradeCost: number; // coins to force-upgrade to next level
  dailyLimit: number;  // free messages per day
}

export const CHAT_LEVELS: ChatLevel[] = [
  {
    level: 1, name: "تعارف", nameEn: "Acquainted", emoji: "🤝",
    color: "#94A3B8", gradient: ["#475569", "#94A3B8"],
    minMessages: 0, description: "بداية التعارف",
    perk: "10 رسائل مجانية يومياً",
    upgradeCost: 50, dailyLimit: 10,
  },
  {
    level: 2, name: "انجذاب", nameEn: "Attraction", emoji: "✨",
    color: "#60A5FA", gradient: ["#3B82F6", "#60A5FA"],
    minMessages: 30, description: "بدأت الكيمياء",
    perk: "20 رسائل مجانية يومياً",
    upgradeCost: 150, dailyLimit: 20,
  },
  {
    level: 3, name: "تقارب", nameEn: "Closeness", emoji: "💕",
    color: "#F472B6", gradient: ["#EC4899", "#F472B6"],
    minMessages: 100, description: "صرتم أقرب",
    perk: "35 رسائل مجانية يومياً + ملصقات حصرية",
    upgradeCost: 300, dailyLimit: 35,
  },
  {
    level: 4, name: "ودّ", nameEn: "Fondness", emoji: "❤️",
    color: "#FF4E8D", gradient: ["#FF4E8D", "#CC1E64"],
    minMessages: 250, description: "مودة حقيقية",
    perk: "50 رسائل مجانية + مكالمة صوتية مجانية",
    upgradeCost: 500, dailyLimit: 50,
  },
  {
    level: 5, name: "ارتباط", nameEn: "Bond", emoji: "💍",
    color: "#F9CA24", gradient: ["#F9CA24", "#E6A817"],
    minMessages: 500, description: "ارتباط حقيقي",
    perk: "رسائل غير محدودة + مكالمات مجانية + هدية ترحيبية",
    upgradeCost: 0, dailyLimit: 999,
  },
];

export function getLevelByMessages(totalMessages: number): ChatLevel {
  for (let i = CHAT_LEVELS.length - 1; i >= 0; i--) {
    if (totalMessages >= CHAT_LEVELS[i].minMessages) return CHAT_LEVELS[i];
  }
  return CHAT_LEVELS[0];
}

export function getNextLevel(current: ChatLevel): ChatLevel | null {
  const idx = CHAT_LEVELS.findIndex(l => l.level === current.level);
  return idx < CHAT_LEVELS.length - 1 ? CHAT_LEVELS[idx + 1] : null;
}

// ── State ───────────────────────────────────────────────────────────────────

interface ConversationState {
  totalMessages: number;
  todaySent: number;
  lastResetDate: string;
}

interface ChatLevelContextType {
  getConvState: (convId: string) => ConversationState;
  incrementMessages: (convId: string) => ConversationState;
  resetDailyIfNeeded: (convId: string) => void;
  forceUpgrade: (convId: string, coinsRequired: number) => boolean;
}

const ChatLevelContext = createContext<ChatLevelContextType>({
  getConvState: () => ({ totalMessages: 0, todaySent: 0, lastResetDate: "" }),
  incrementMessages: () => ({ totalMessages: 0, todaySent: 0, lastResetDate: "" }),
  resetDailyIfNeeded: () => {},
  forceUpgrade: () => false,
});

const STORAGE_KEY = "@chat_levels_v2";

export const ChatLevelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [states, setStates] = useState<Record<string, ConversationState>>({});

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(raw => {
      if (raw) {
        try { setStates(JSON.parse(raw)); } catch {}
      }
    });
  }, []);

  const save = useCallback((updated: Record<string, ConversationState>) => {
    setStates(updated);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, []);

  const today = new Date().toISOString().split("T")[0];

  const getConvState = useCallback((convId: string): ConversationState => {
    const existing = states[convId];
    if (!existing) return { totalMessages: 0, todaySent: 0, lastResetDate: today };
    if (existing.lastResetDate !== today) {
      return { ...existing, todaySent: 0, lastResetDate: today };
    }
    return existing;
  }, [states, today]);

  const resetDailyIfNeeded = useCallback((convId: string) => {
    const s = states[convId];
    if (s && s.lastResetDate !== today) {
      save({ ...states, [convId]: { ...s, todaySent: 0, lastResetDate: today } });
    }
  }, [states, today, save]);

  const incrementMessages = useCallback((convId: string): ConversationState => {
    const s = getConvState(convId);
    const updated = {
      totalMessages: s.totalMessages + 1,
      todaySent: s.todaySent + 1,
      lastResetDate: today,
    };
    save({ ...states, [convId]: updated });
    return updated;
  }, [getConvState, states, today, save]);

  const forceUpgrade = useCallback((convId: string, coinsRequired: number): boolean => {
    const s = getConvState(convId);
    const currentLevel = getLevelByMessages(s.totalMessages);
    const nextLevel = getNextLevel(currentLevel);
    if (!nextLevel) return false;
    const updated = { ...s, totalMessages: nextLevel.minMessages };
    save({ ...states, [convId]: updated });
    return true;
  }, [getConvState, states, save]);

  return (
    <ChatLevelContext.Provider value={{ getConvState, incrementMessages, resetDailyIfNeeded, forceUpgrade }}>
      {children}
    </ChatLevelContext.Provider>
  );
};

export const useChatLevel = () => useContext(ChatLevelContext);
