import { HEROES } from "../constants/heroes";
import type { HeroId } from "../types";
import type { QuestPersisted } from "../hooks/useLocalQuestState";

export const STARTER_HEROES: HeroId[] = ["knight", "wizard", "warrior"];

export function isHeroUnlocked(
  heroId: HeroId,
  data: Pick<QuestPersisted, "unlockedHeroIds" | "isPro">,
): boolean {
  const hero = HEROES.find((h) => h.id === heroId);
  if (!hero) return false;
  if (hero.proOnly) return data.isPro;
  return data.unlockedHeroIds.includes(heroId);
}

export function canSelectHero(
  heroId: HeroId,
  data: Pick<QuestPersisted, "unlockedHeroIds" | "isPro">,
): boolean {
  return isHeroUnlocked(heroId, data);
}

export function normalizeUnlockedHeroIds(raw: unknown): HeroId[] {
  if (!Array.isArray(raw)) return [...STARTER_HEROES];
  const ids = raw.filter(
    (id): id is HeroId =>
      typeof id === "string" &&
      HEROES.some((h) => h.id === id && !h.proOnly),
  );
  return ids.length > 0 ? ids : [...STARTER_HEROES];
}
