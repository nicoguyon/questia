export const XP_PER_LEVEL = 200;
export const STREAK_BONUS_MULTIPLIER = 0.1; // +10% per streak day, max 50%
export const MAX_STREAK_BONUS = 0.5;

export function getLevel(totalXp: number): number {
  return Math.floor(totalXp / XP_PER_LEVEL) + 1;
}

export function getXpInCurrentLevel(totalXp: number): number {
  return totalXp % XP_PER_LEVEL;
}

export function getXpProgress(totalXp: number): number {
  return (totalXp % XP_PER_LEVEL) / XP_PER_LEVEL;
}

export function getLevelTitle(level: number): string {
  if (level <= 3) return "Apprenti·e";
  if (level <= 6) return "Explorateur·rice";
  if (level <= 10) return "Aventurier·ère";
  if (level <= 15) return "Chevalier·ère";
  if (level <= 20) return "Maître·sse";
  if (level <= 30) return "Légende";
  return "Mythique";
}

export function calculateXpGain(baseXp: number, streakDays: number, isCorrect: boolean): number {
  if (!isCorrect) return 0;
  const streakBonus = Math.min(streakDays * STREAK_BONUS_MULTIPLIER, MAX_STREAK_BONUS);
  return Math.round(baseXp * (1 + streakBonus));
}

export interface PlayerState {
  totalXp: number;
  streakDays: number;
  lastPlayDate: string;
  completedQuests: string[];
  completedChallenges: string[];
  currentWorld: string;
  lives: number;
  maxLives: number;
}

export function createInitialState(): PlayerState {
  return {
    totalXp: 0,
    streakDays: 0,
    lastPlayDate: "",
    completedQuests: [],
    completedChallenges: [],
    currentWorld: "mathoria",
    lives: 5,
    maxLives: 5,
  };
}

export function updateStreak(state: PlayerState): PlayerState {
  const today = new Date().toISOString().split("T")[0];
  const lastPlay = state.lastPlayDate;

  if (!lastPlay) {
    return { ...state, streakDays: 1, lastPlayDate: today };
  }

  const lastDate = new Date(lastPlay);
  const todayDate = new Date(today);
  const diffDays = Math.floor(
    (todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) return { ...state, lastPlayDate: today };
  if (diffDays === 1) return { ...state, streakDays: state.streakDays + 1, lastPlayDate: today };
  return { ...state, streakDays: 1, lastPlayDate: today };
}
