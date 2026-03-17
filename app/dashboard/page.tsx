"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import WorldMap from "@/components/WorldMap";
import XPBar from "@/components/XPBar";
import StreakCounter from "@/components/StreakCounter";
import QuestCard from "@/components/QuestCard";
import { WORLDS } from "@/lib/curriculum";

const WORLD_IMAGES: Record<string, string> = {
  mathoria: "/worlds/mathoria.png",
  littera: "/worlds/littera.png",
  chronos: "/worlds/chronos.png",
  labo: "/worlds/labo.png",
  babel: "/worlds/babel.png",
  codex: "/worlds/codex.png",
};
import type { PlayerState } from "@/lib/xp";
import { createInitialState } from "@/lib/xp";

export default function DashboardPage() {
  const [player, setPlayer] = useState<PlayerState>(createInitialState());
  const [selectedWorld, setSelectedWorld] = useState<string>("mathoria");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load player state from API
    fetch("/api/progress")
      .then((r) => r.json())
      .then((data) => {
        setPlayer(data);
        setSelectedWorld(data.currentWorld || "mathoria");
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const currentWorld = WORLDS.find((w) => w.id === selectedWorld);
  const quests = currentWorld?.quests || [];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-8 h-8 border-2 border-accent-violet border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Top bar — 2-row on mobile, single row on desktop */}
      <motion.nav
        initial={{ y: -60 }}
        animate={{ y: 0 }}
        className="sticky top-0 z-50 bg-bg-secondary/80 backdrop-blur-xl border-b border-white/5 px-4 py-2 sm:py-3"
      >
        <div className="max-w-4xl mx-auto">
          {/* Row 1: Logo + Lives (mobile) | Full navbar (desktop) */}
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl">⚔️</span>
              <span
                className="hidden md:inline text-lg font-bold bg-gradient-to-r from-accent-violet to-accent-cyan bg-clip-text text-transparent"
                style={{ fontFamily: "var(--font-display)" }}
              >
                QuestIA
              </span>
            </Link>

            {/* Lives — visible in navbar on mobile, inline on desktop */}
            <div className="flex md:hidden items-center gap-1">
              {[...Array(player.maxLives)].map((_, i) => (
                <span
                  key={i}
                  className={`text-lg ${i < player.lives ? "" : "opacity-20 grayscale"}`}
                >
                  ❤️
                </span>
              ))}
              <span className="text-xs text-text-secondary ml-1">
                {player.lives}/{player.maxLives}
              </span>
            </div>

            {/* Desktop: streak + XP + lives all in one row */}
            <div className="hidden md:flex items-center gap-4">
              <div className="flex items-center gap-1">
                {[...Array(player.maxLives)].map((_, i) => (
                  <span
                    key={i}
                    className={`text-xl ${i < player.lives ? "" : "opacity-20 grayscale"}`}
                  >
                    ❤️
                  </span>
                ))}
                <span className="text-sm text-text-secondary ml-2">
                  {player.lives}/{player.maxLives}
                </span>
              </div>
              <StreakCounter streakDays={player.streakDays} />
              <XPBar totalXp={player.totalXp} />
            </div>
          </div>

          {/* Row 2: Streak + XP bar (mobile only) */}
          <div className="flex md:hidden items-center gap-3 mt-2">
            <StreakCounter streakDays={player.streakDays} />
            <div className="flex-1">
              <XPBar totalXp={player.totalXp} />
            </div>
          </div>
        </div>
      </motion.nav>

      <div className="max-w-4xl mx-auto px-4 py-6">

        {/* World Map */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2
            className="text-xl sm:text-2xl font-bold mb-4"
            style={{ fontFamily: "var(--font-display)" }}
          >
            🗺️ Carte des Mondes
          </h2>
          <WorldMap
            completedQuests={player.completedQuests}
            currentWorld={selectedWorld}
            onSelectWorld={(worldId) => setSelectedWorld(worldId)}
          />
        </motion.div>

        {/* Selected world quests */}
        {currentWorld && (
          <motion.div
            key={selectedWorld}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mt-8"
          >
            {/* World banner */}
            <div className="relative rounded-2xl overflow-hidden mb-4">
              <div className="relative h-36 sm:h-44">
                <Image
                  src={WORLD_IMAGES[selectedWorld] || "/worlds/mathoria.png"}
                  alt={currentWorld.name}
                  fill
                  className="object-cover"
                  priority
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(to top, var(--color-bg-primary), transparent 60%)`,
                  }}
                />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-4 flex items-end gap-3">
                <span className="text-3xl">{currentWorld.emoji}</span>
                <div>
                  <h3
                    className="text-xl font-bold drop-shadow-lg"
                    style={{
                      fontFamily: "var(--font-display)",
                      color: currentWorld.color,
                    }}
                  >
                    {currentWorld.name}
                  </h3>
                  <p className="text-sm text-text-secondary drop-shadow">
                    {currentWorld.description}
                  </p>
                </div>
              </div>
            </div>

            {quests.length > 0 ? (
              <div className="grid gap-3">
                {quests.map((quest, i) => {
                  const completedCount = quest.challenges.filter((c) =>
                    player.completedChallenges.includes(c.id)
                  ).length;
                  const isCompleted = player.completedQuests.includes(quest.id);

                  return (
                    <Link key={quest.id} href={`/quest/${quest.id}`}>
                      <QuestCard
                        quest={quest}
                        isCompleted={isCompleted}
                        isLocked={false}
                        completedChallenges={completedCount}
                        onClick={() => {}}
                      />
                    </Link>
                  );
                })}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12 bg-bg-card rounded-2xl border border-white/5"
              >
                <span className="text-4xl mb-3 block">🔒</span>
                <p className="text-text-secondary">
                  Ce monde sera bientôt disponible !
                </p>
                <p className="text-sm text-text-secondary/50 mt-1">
                  Termine Mathoria pour débloquer la suite
                </p>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Quick actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8 pb-20 sm:pb-8 grid grid-cols-3 gap-3"
        >
          <Link href="/chat">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="p-4 bg-bg-card rounded-xl border border-white/5 hover:border-accent-violet/30 transition-colors cursor-pointer"
            >
              <span className="text-2xl">🤖</span>
              <p className="font-medium mt-2 text-sm">Parler à Coda</p>
              <p className="text-xs text-text-secondary">
                Tuteur IA
              </p>
            </motion.div>
          </Link>

          <Link href="/arena">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="p-4 bg-bg-card rounded-xl border border-white/5 hover:border-accent-cyan/30 transition-colors cursor-pointer"
            >
              <span className="text-2xl">⚡</span>
              <p className="font-medium mt-2 text-sm">Arena</p>
              <p className="text-xs text-text-secondary">
                Défis rapides
              </p>
            </motion.div>
          </Link>

          <Link href="/ultimate">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="p-4 rounded-xl border border-white/5 cursor-pointer relative overflow-hidden"
              style={{
                background: "linear-gradient(135deg, rgba(239,68,68,0.15), rgba(249,115,22,0.1), rgba(251,191,36,0.1))",
                borderColor: "rgba(249,115,22,0.3)",
              }}
            >
              <span className="text-2xl">🔥</span>
              <p className="font-medium mt-2 text-sm bg-gradient-to-r from-accent-red to-xp-gold bg-clip-text text-transparent">Ultimate</p>
              <p className="text-xs text-text-secondary">
                Speed quiz
              </p>
            </motion.div>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
