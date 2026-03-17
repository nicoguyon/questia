"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import CodaChat from "@/components/CodaChat";

export default function ChatPage() {
  return (
    <div className="h-[100dvh] flex flex-col bg-bg-primary">
      {/* Top bar */}
      <motion.nav
        initial={{ y: -60 }}
        animate={{ y: 0 }}
        className="bg-bg-secondary/80 backdrop-blur-xl border-b border-white/5 px-4 py-3"
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="text-text-secondary hover:text-white transition-colors">
            ← Retour
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-xl">🤖</span>
            <span
              className="font-bold bg-gradient-to-r from-accent-violet to-accent-cyan bg-clip-text text-transparent"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Coda
            </span>
          </div>
          <div className="w-16" />
        </div>
      </motion.nav>

      {/* Chat area */}
      <div className="flex-1 overflow-hidden">
        <div className="max-w-2xl mx-auto h-full">
          <CodaChat />
        </div>
      </div>
    </div>
  );
}
