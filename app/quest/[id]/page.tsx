"use client";

import { useState, useEffect, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import ExerciseRenderer from "@/components/ExerciseRenderer";
import BossFight from "@/components/BossFight";
import type { Quest } from "@/lib/curriculum";
import { useMusic } from "@/components/MusicProvider";

const WORLD_IMAGES: Record<string, string> = {
  mathoria: "/worlds/mathoria.png",
  littera: "/worlds/littera.png",
  chronos: "/worlds/chronos.png",
  labo: "/worlds/labo.png",
  babel: "/worlds/babel.png",
  codex: "/worlds/codex.png",
};

export default function QuestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [quest, setQuest] = useState<Quest | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<"intro" | "challenges" | "boss" | "complete">("intro");
  const { setTrack, playVictory } = useMusic();
  const [totalXpGained, setTotalXpGained] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [showHints, setShowHints] = useState(false);

  useEffect(() => {
    fetch(`/api/quest?quest=${id}`)
      .then((r) => r.json())
      .then((data) => setQuest(data.quest));
  }, [id]);

  // Switch music based on phase
  useEffect(() => {
    if (phase === "boss") {
      setTrack("boss");
    } else if (phase === "complete") {
      playVictory();
      setTrack("adventure");
    } else {
      setTrack("adventure");
    }
  }, [phase, setTrack, playVictory]);

  if (!quest) {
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

  const handleAnswer = (isCorrect: boolean, xpGained: number) => {
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      setTotalXpGained((x) => x + xpGained);

      // Save progress
      fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addXp: xpGained,
          completeChallenge: quest.challenges[currentIndex].id,
        }),
      });
    } else {
      fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loseLife: true }),
      });
    }
  };

  const handleNext = () => {
    if (currentIndex < quest.challenges.length - 1) {
      setCurrentIndex((i) => i + 1);
      setShowHints(false);
    } else {
      setPhase("boss");
    }
  };

  const handleBossComplete = (isVictory: boolean, xpGained: number) => {
    if (isVictory) {
      setTotalXpGained((x) => x + xpGained);
      fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addXp: xpGained + quest.xpReward,
          completeQuest: quest.id,
        }),
      });
    }
    setPhase("complete");
  };

  return (
    <div className="min-h-[100dvh] bg-bg-primary">
      {/* Top bar */}
      <nav className="sticky top-0 z-50 bg-bg-secondary/80 backdrop-blur-xl border-b border-white/5 px-3 sm:px-4 py-2.5 sm:py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="text-text-secondary hover:text-white transition-colors text-sm sm:text-base active:scale-95">
            ← Retour
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm text-text-secondary">
              {phase === "challenges" && `${currentIndex + 1}/${quest.challenges.length}`}
              {phase === "boss" && "⚔️ BOSS"}
            </span>
            {phase === "challenges" && (
              <div className="w-16 sm:w-24 h-2 bg-bg-card rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-accent-violet to-accent-cyan rounded-full"
                  initial={{ width: 0 }}
                  animate={{
                    width: `${((currentIndex + 1) / quest.challenges.length) * 100}%`,
                  }}
                />
              </div>
            )}
          </div>
          <span className="text-accent-violet font-bold text-xs sm:text-sm">
            +{totalXpGained} XP
          </span>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-3 sm:px-4 py-4 sm:py-6 pb-8">
        <AnimatePresence mode="wait">
          {/* INTRO */}
          {phase === "intro" && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              className="px-2"
            >
              {/* World banner image */}
              {quest.worldId && WORLD_IMAGES[quest.worldId] && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 }}
                  className="relative rounded-2xl overflow-hidden mb-6 -mx-2"
                >
                  <div className="relative h-40 sm:h-52">
                    <Image
                      src={WORLD_IMAGES[quest.worldId]}
                      alt={quest.title}
                      fill
                      className="object-cover"
                      priority
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background: "linear-gradient(to top, var(--color-bg-primary), transparent 50%)",
                      }}
                    />
                  </div>
                </motion.div>
              )}

              <div className="text-center">
                <h1
                  className="text-2xl sm:text-3xl font-bold mb-3 bg-gradient-to-r from-accent-violet to-accent-cyan bg-clip-text text-transparent"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {quest.title}
                </h1>
                <p className="text-sm sm:text-base text-text-secondary mb-2">{quest.description}</p>
                <p className="text-xs sm:text-sm text-text-secondary/50 mb-6 sm:mb-8">
                  {quest.challenges.length} défis + 1 Boss Fight • {quest.xpReward} XP bonus
                </p>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setPhase("challenges")}
                  className="px-6 sm:px-8 py-3 rounded-xl font-bold bg-gradient-to-r from-accent-violet to-accent-cyan text-white glow-violet cursor-pointer"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Lancer la quête ⚔️
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* CHALLENGES */}
          {phase === "challenges" && (
            <motion.div
              key={`challenge-${currentIndex}`}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
            >
              <ExerciseRenderer
                challenge={quest.challenges[currentIndex]}
                onAnswer={handleAnswer}
                onNext={handleNext}
                showHints={showHints}
              />
              {!showHints && (
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 3 }}
                  onClick={() => setShowHints(true)}
                  className="mt-4 text-sm text-text-secondary hover:text-accent-violet transition-colors cursor-pointer"
                >
                  💡 Besoin d&apos;un indice ?
                </motion.button>
              )}
            </motion.div>
          )}

          {/* BOSS FIGHT */}
          {phase === "boss" && (
            <motion.div
              key="boss"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <BossFight
                challenge={quest.bossChallenge}
                onComplete={handleBossComplete}
                timeLimit={90}
              />
            </motion.div>
          )}

          {/* COMPLETE */}
          {phase === "complete" && (
            <motion.div
              key="complete"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8 sm:py-12 px-2"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.3 }}
                className="text-6xl sm:text-7xl mb-4 sm:mb-6"
              >
                🏆
              </motion.div>
              <h2
                className="text-2xl sm:text-3xl font-bold mb-2"
                style={{ fontFamily: "var(--font-display)" }}
              >
                <span className="bg-gradient-to-r from-xp-gold to-accent-orange bg-clip-text text-transparent">
                  Quête terminée !
                </span>
              </h2>
              <p className="text-text-secondary mb-6">
                {correctCount}/{quest.challenges.length + 1} bonnes réponses
              </p>

              <div className="bg-bg-card rounded-2xl p-6 border border-white/5 mb-8 max-w-xs mx-auto">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-text-secondary">XP gagnés</span>
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.5, type: "spring" }}
                    className="text-2xl font-bold text-xp-gold"
                  >
                    +{totalXpGained}
                  </motion.span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-text-secondary">Bonus quête</span>
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.7, type: "spring" }}
                    className="text-lg font-bold text-accent-violet"
                  >
                    +{quest.xpReward}
                  </motion.span>
                </div>
              </div>

              {/* XP particles */}
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{
                    opacity: 1,
                    x: 0,
                    y: 0,
                    scale: 1,
                  }}
                  animate={{
                    opacity: 0,
                    x: (Math.random() - 0.5) * 200,
                    y: -100 - Math.random() * 100,
                    scale: 0,
                  }}
                  transition={{ duration: 1.5, delay: 0.3 + i * 0.05 }}
                  className="absolute left-1/2 top-1/2 text-xp-gold font-bold text-sm"
                >
                  +XP
                </motion.div>
              ))}

              <Link href="/dashboard">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-3 rounded-xl font-bold bg-gradient-to-r from-accent-violet to-accent-cyan text-white glow-violet cursor-pointer"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Retour à la carte →
                </motion.button>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
