export const XP_PER_LEVEL = 100;
export const VICTORY_XP = 45;

export function levelFromXp(xpPoints: number): number {
  return Math.floor(Math.max(0, xpPoints) / XP_PER_LEVEL) + 1;
}

export function xpProgressFromXp(xpPoints: number): number {
  return Math.max(0, xpPoints) % XP_PER_LEVEL;
}

export function syncProgressFields(xpPoints: number) {
  return {
    xpPoints,
    level: levelFromXp(xpPoints),
    xpProgress: xpProgressFromXp(xpPoints),
  };
}

export function applyXpGain(xpPoints: number, gain: number) {
  const levelsBefore = levelFromXp(xpPoints);
  const nextPoints = Math.max(0, xpPoints + gain);
  const levelsAfter = levelFromXp(nextPoints);
  return {
    ...syncProgressFields(nextPoints),
    levelsGained: Math.max(0, levelsAfter - levelsBefore),
  };
}
