/** Painter level / XP progression. */

export const MAX_LEVEL = 20;

export function xpForNextLevel(level: number): number {
  // Soft curve: 40, 54, 72, 98… 
  return Math.round(40 * Math.pow(1.35, Math.max(0, level - 1)));
}

export function levelFromXp(xp: number): { level: number; intoLevel: number; need: number } {
  let level = 1;
  let remaining = Math.max(0, xp);
  while (level < MAX_LEVEL) {
    const need = xpForNextLevel(level);
    if (remaining < need) {
      return { level, intoLevel: remaining, need };
    }
    remaining -= need;
    level += 1;
  }
  return { level: MAX_LEVEL, intoLevel: 0, need: xpForNextLevel(MAX_LEVEL) };
}

/** XP awarded after an order. */
export function awardXp(accuracy: number): number {
  return 12 + Math.floor(accuracy / 8) + (accuracy >= 85 ? 8 : 0) + (accuracy >= 95 ? 10 : 0);
}

/** Subject tier unlocked by painter level (1–5). */
export function subjectTierForLevel(level: number): number {
  if (level >= 15) return 5;
  if (level >= 10) return 4;
  if (level >= 6) return 3;
  if (level >= 3) return 2;
  return 1;
}

export function payMultiplierForLevel(level: number): number {
  return 1 + (level - 1) * 0.12;
}

export function ensureLevelFields(stats: {
  xp?: number;
  level?: number;
  completedOrders: number;
}): { xp: number; level: number } {
  let xp = stats.xp ?? stats.completedOrders * 18;
  const { level } = levelFromXp(xp);
  return { xp, level };
}
