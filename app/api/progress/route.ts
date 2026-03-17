import { NextRequest, NextResponse } from "next/server";

// In-memory store for MVP (will be replaced by Supabase in Phase 3)
let playerState = {
  totalXp: 0,
  streakDays: 1,
  lastPlayDate: new Date().toISOString().split("T")[0],
  completedQuests: [] as string[],
  completedChallenges: [] as string[],
  currentWorld: "mathoria",
  lives: 5,
  maxLives: 5,
};

export async function GET() {
  return NextResponse.json(playerState);
}

export async function POST(req: NextRequest) {
  try {
    const update = await req.json();

    if (update.addXp) {
      playerState.totalXp += update.addXp;
    }
    if (update.completeChallenge && !playerState.completedChallenges.includes(update.completeChallenge)) {
      playerState.completedChallenges.push(update.completeChallenge);
    }
    if (update.completeQuest && !playerState.completedQuests.includes(update.completeQuest)) {
      playerState.completedQuests.push(update.completeQuest);
    }
    if (update.loseLife) {
      playerState.lives = Math.max(0, playerState.lives - 1);
    }
    if (update.resetLives) {
      playerState.lives = playerState.maxLives;
    }
    if (update.setCurrentWorld) {
      playerState.currentWorld = update.setCurrentWorld;
    }

    return NextResponse.json(playerState);
  } catch {
    return NextResponse.json({ error: "Invalid update" }, { status: 400 });
  }
}
