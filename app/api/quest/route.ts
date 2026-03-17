import { NextRequest, NextResponse } from "next/server";
import { WORLDS } from "@/lib/curriculum";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const worldId = searchParams.get("world");
  const questId = searchParams.get("quest");

  if (questId) {
    const allQuests = WORLDS.flatMap((w) => w.quests);
    const quest = allQuests.find((q) => q.id === questId);
    if (!quest) {
      return NextResponse.json({ error: "Quest not found" }, { status: 404 });
    }
    return NextResponse.json({ quest });
  }

  if (worldId) {
    const world = WORLDS.find((w) => w.id === worldId);
    if (!world) {
      return NextResponse.json({ error: "World not found" }, { status: 404 });
    }
    return NextResponse.json({ world, quests: world.quests });
  }

  return NextResponse.json({ worlds: WORLDS });
}
