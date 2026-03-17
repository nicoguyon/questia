"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import XPBar from "@/components/XPBar";
import { getLevel, getLevelTitle, getXpProgress } from "@/lib/xp";
import type { PlayerState } from "@/lib/xp";
import { createInitialState } from "@/lib/xp";

const AVATARS = ["🧙", "🦊", "🐉", "🦄", "🐺", "🦅", "🐙", "🦁", "🐼", "🦇"];

export default function ProfilePage() {
  const [player, setPlayer] = useState<PlayerState>(createInitialState());
  const [selectedAvatar, setSelectedAvatar] = useState("🧙");

  useEffect(() => {
    fetch("/api/progress")
      .then((r) => r.json())
      .then(setPlayer);
  }, []);

  const level = getLevel(player.totalXp);
  const title = getLevelTitle(level);
  const progress = getXpProgress(player.totalXp);

  return (
    <div className="min-h-[100dvh] bg-bg-primary">
      <nav className="sticky top-0 z-50 bg-bg-secondary/80 backdrop-blur-xl border-b border-white/5 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="text-text-secondary hover:text-white transition-colors">
            ← Retour
          </Link>
          <span className="font-bold" style={{ fontFamily: "var(--font-display)" }}>
            Profil
          </span>
          <div className="w-16" />
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-3 sm:px-4 py-6 sm:py-8 pb-24 sm:pb-10">
        {/* Avatar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <motion.div
            whileHover={{ scale: 1.1 }}
            className="w-24 h-24 mx-auto rounded-full bg-bg-card border-2 border-accent-violet flex items-center justify-center text-5xl glow-violet mb-4"
          >
            {selectedAvatar}
          </motion.div>
          <h2 className="text-xl font-bold" style={{ fontFamily: "var(--font-display)" }}>
            {title}
          </h2>
          <p className="text-text-secondary">Niveau {level}</p>
        </motion.div>

        {/* XP */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-bg-card rounded-2xl p-6 border border-white/5 mb-6"
        >
          <XPBar totalXp={player.totalXp} />
          <div className="mt-4 grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-xp-gold">{player.totalXp}</p>
              <p className="text-xs text-text-secondary">XP Total</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-accent-violet">{player.completedQuests.length}</p>
              <p className="text-xs text-text-secondary">Quêtes</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-accent-cyan">{player.streakDays}</p>
              <p className="text-xs text-text-secondary">🔥 Streak</p>
            </div>
          </div>
        </motion.div>

        {/* Avatar selection */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-bg-card rounded-2xl p-6 border border-white/5"
        >
          <h3 className="font-bold mb-4" style={{ fontFamily: "var(--font-display)" }}>
            Choisis ton avatar
          </h3>
          <div className="grid grid-cols-5 gap-3">
            {AVATARS.map((avatar) => (
              <motion.button
                key={avatar}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setSelectedAvatar(avatar)}
                className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl cursor-pointer transition-all ${
                  selectedAvatar === avatar
                    ? "bg-accent-violet/20 border-2 border-accent-violet glow-violet"
                    : "bg-bg-secondary border border-white/5 hover:border-white/20"
                }`}
              >
                {avatar}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Progress bar visual */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-6 bg-bg-card rounded-2xl p-6 border border-white/5"
        >
          <h3 className="font-bold mb-4" style={{ fontFamily: "var(--font-display)" }}>
            Progression
          </h3>
          <div className="space-y-3">
            {["Mathoria", "Littéra", "Chronos", "Labo", "Babel", "CodeX"].map((world, i) => (
              <div key={world} className="flex items-center gap-3">
                <span className="text-lg w-8">{["🔢", "📖", "🌍", "🔬", "🇬🇧", "💻"][i]}</span>
                <span className="text-sm w-20">{world}</span>
                <div className="flex-1 h-2 bg-bg-secondary rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: i === 0 ? `${progress * 100}%` : "0%" }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                    className="h-full bg-gradient-to-r from-accent-violet to-accent-cyan rounded-full"
                  />
                </div>
                <span className="text-xs text-text-secondary w-10 text-right">
                  {i === 0 ? `${Math.round(progress * 100)}%` : "0%"}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
