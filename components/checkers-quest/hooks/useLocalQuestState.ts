"use client";

import { useCallback, useEffect, useState } from "react";
import {
  canSelectHero,
  normalizeUnlockedHeroIds,
} from "../progression/heroes";
import { syncProgressFields } from "../progression/xp";
import type { AccountKind, HeroId } from "../types";

const HERO_IDS: HeroId[] = [
  "knight",
  "wizard",
  "warrior",
  "dragon-master",
  "shadow-ninja",
];

function normalizeHero(id: unknown): HeroId {
  if (typeof id === "string" && HERO_IDS.includes(id as HeroId)) {
    return id as HeroId;
  }
  return "knight";
}

function normalizeAccount(kind: unknown): AccountKind {
  return kind === "account" ? "account" : "guest";
}

const STORAGE_KEY = "checkers-quest-v1";

export interface QuestPersisted {
  onboardingComplete: boolean;
  accountKind: AccountKind;
  selectedHeroId: HeroId;
  gold: number;
  xpPoints: number;
  xpProgress: number;
  level: number;
  wins: number;
  losses: number;
  isPro: boolean;
  unlockedHeroIds: HeroId[];
  matchesPlayed: number;
  guestSavePromptSeen: boolean;
}

const defaultPersisted: QuestPersisted = {
  onboardingComplete: false,
  accountKind: "guest",
  selectedHeroId: "knight",
  gold: 0,
  xpPoints: 0,
  xpProgress: 0,
  level: 1,
  wins: 0,
  losses: 0,
  isPro: false,
  unlockedHeroIds: ["knight"],
  matchesPlayed: 0,
  guestSavePromptSeen: false,
};

function mergeFromParsed(parsed: Partial<QuestPersisted>): QuestPersisted {
  const xpPoints =
    typeof parsed.xpPoints === "number" ? parsed.xpPoints : defaultPersisted.xpPoints;
  const synced = syncProgressFields(xpPoints);

  const unlockedHeroIds = normalizeUnlockedHeroIds(parsed.unlockedHeroIds);
  let selectedHeroId = normalizeHero(parsed.selectedHeroId);
  const draft: QuestPersisted = {
    ...defaultPersisted,
    ...parsed,
    ...synced,
    selectedHeroId,
    accountKind: normalizeAccount(parsed.accountKind),
    unlockedHeroIds,
    matchesPlayed:
      typeof parsed.matchesPlayed === "number"
        ? parsed.matchesPlayed
        : defaultPersisted.matchesPlayed,
    guestSavePromptSeen: Boolean(parsed.guestSavePromptSeen),
    isPro: Boolean(parsed.isPro),
  };
  if (!canSelectHero(selectedHeroId, draft)) {
    selectedHeroId = "knight";
  }
  return { ...draft, selectedHeroId };
}

function load(): QuestPersisted {
  if (typeof window === "undefined") return defaultPersisted;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultPersisted;
    const parsed = JSON.parse(raw) as Partial<QuestPersisted>;
    return mergeFromParsed(parsed);
  } catch {
    return defaultPersisted;
  }
}

function persist(next: QuestPersisted) {
  try {
    const safe = {
      onboardingComplete: next.onboardingComplete,
      accountKind: next.accountKind,
      selectedHeroId: next.selectedHeroId,
      gold: next.gold,
      xpPoints: next.xpPoints,
      xpProgress: next.xpProgress,
      level: next.level,
      wins: next.wins,
      losses: next.losses,
      isPro: next.isPro,
      unlockedHeroIds: [...next.unlockedHeroIds],
      matchesPlayed: next.matchesPlayed,
      guestSavePromptSeen: next.guestSavePromptSeen,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
  } catch (e) {
    console.error("persist failed", e);
  }
}
export type QuestPatch =
  | Partial<QuestPersisted>
  | ((prev: QuestPersisted) => Partial<QuestPersisted>);

export function useLocalQuestState() {
  const [data, setData] = useState<QuestPersisted>(defaultPersisted);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot load from LocalStorage after mount
    setData(load());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    persist(data);
  }, [data, hydrated]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || event.newValue == null) return;
      try {
        const parsed = JSON.parse(event.newValue) as Partial<QuestPersisted>;
        setData(mergeFromParsed(parsed));
      } catch {
        // ignore corrupt payload from another tab
      }
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const patch = useCallback((part: QuestPatch) => {
    setData((prev) => ({
      ...prev,
      ...(typeof part === "function" ? part(prev) : part),
    }));
  }, []);

  return { data, patch, hydrated };
}
