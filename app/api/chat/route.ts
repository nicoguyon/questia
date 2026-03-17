import { NextRequest, NextResponse } from "next/server";
import { chatWithCoda } from "@/lib/ai";

export async function POST(req: NextRequest) {
  try {
    const { messages, context } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: "Messages required" }, { status: 400 });
    }

    const reply = await chatWithCoda(messages, context);
    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Erreur du tuteur IA" },
      { status: 500 }
    );
  }
}
