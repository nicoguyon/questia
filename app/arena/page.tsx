"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { WORLDS } from "@/lib/curriculum";
import type { Challenge } from "@/lib/curriculum";
import { useMusic } from "@/components/MusicProvider";

// Flatten all challenges from all worlds
const ALL_CHALLENGES: Challenge[] = WORLDS.flatMap((w) =>
  w.quests.flatMap((q) => q.challenges)
);

export default function ArenaPage() {
  const { setTrack, setIntensity } = useMusic();
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [selected, setSelected] = useState<number | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [round, setRound] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [totalRounds] = useState(10);

  const pickRandom = useCallback(() => {
    const idx = Math.floor(Math.random() * ALL_CHALLENGES.length);
    setChallenge(ALL_CHALLENGES[idx]);
    setSelected(null);
    setInputValue("");
    setAnswered(false);
    setTimeLeft(15);
  }, []);

  useEffect(() => {
    pickRandom();
    setTrack("boss");
  }, [pickRandom, setTrack]);

  // Music intensity based on timer
  useEffect(() => {
    if (timeLeft <= 10) {
      setIntensity((10 - timeLeft) / 10);
    } else {
      setIntensity(0);
    }
  }, [timeLeft, setIntensity]);

  // Timer
  useEffect(() => {
    if (answered || gameOver || !challenge) return;
    if (timeLeft <= 0) {
      setAnswered(true);
      setIsCorrect(false);
      setStreak(0);
      return;
    }
    const t = setTimeout(() => setTimeLeft((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, answered, gameOver, challenge]);

  const checkAnswer = (answer: string | number) => {
    if (answered || !challenge) return;
    const correct =
      challenge.type === "mcq"
        ? answer === challenge.correctAnswer
        : String(answer).trim().toLowerCase() === String(challenge.correctAnswer).trim().toLowerCase();

    setAnswered(true);
    setIsCorrect(correct);

    if (correct) {
      const bonus = Math.min(streak * 5, 25);
      setScore((s) => s + challenge.xp + bonus + timeLeft);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
  };

  const nextRound = () => {
    if (round + 1 >= totalRounds) {
      setGameOver(true);
      // Save XP
      fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addXp: score }),
      });
    } else {
      setRound((r) => r + 1);
      pickRandom();
    }
  };

  if (gameOver) {
    return (
      <div className="min-h-[100dvh] bg-bg-primary flex items-center justify-center px-4 pb-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <span className="text-6xl block mb-4">⚡</span>
          <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>
            <span className="bg-gradient-to-r from-xp-gold to-accent-orange bg-clip-text text-transparent">
              Arena terminée !
            </span>
          </h1>
          <p className="text-4xl font-bold text-xp-gold mb-6">{score} XP</p>
          <Link href="/dashboard">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-3 rounded-xl font-bold bg-gradient-to-r from-accent-violet to-accent-cyan text-white cursor-pointer"
            >
              Retour →
            </motion.button>
          </Link>
        </motion.div>
      </div>
    );
  }

  if (!challenge) return null;

  return (
    <div className="min-h-[100dvh] bg-bg-primary">
      <nav className="sticky top-0 z-50 bg-bg-secondary/80 backdrop-blur-xl border-b border-white/5 px-3 sm:px-4 py-2.5 sm:py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link href="/dashboard" className="text-text-secondary hover:text-white transition-colors text-sm active:scale-95">
            ← Quitter
          </Link>
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="text-xs sm:text-sm text-text-secondary">
              {round + 1}/{totalRounds}
            </span>
            <span className="font-bold text-xp-gold text-sm sm:text-base">{score} XP</span>
          </div>
          <div className="flex items-center gap-1">
            {streak > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-sm text-accent-orange font-bold"
              >
                🔥 ×{streak}
              </motion.span>
            )}
          </div>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-3 sm:px-4 py-4 sm:py-6 pb-8">
        {/* Timer */}
        <div className="flex justify-center mb-6">
          <motion.div
            className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold border-4 ${
              timeLeft <= 5
                ? "border-accent-red text-accent-red"
                : timeLeft <= 10
                ? "border-accent-orange text-accent-orange"
                : "border-accent-cyan text-accent-cyan"
            }`}
            animate={timeLeft <= 5 ? { scale: [1, 1.1, 1] } : {}}
            transition={{ repeat: Infinity, duration: 0.5 }}
          >
            {timeLeft}
          </motion.div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={round}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
          >
            {/* Question */}
            <div className="bg-bg-card rounded-2xl p-6 border border-white/5 mb-6">
              <p className="text-lg font-medium">{challenge.question}</p>
            </div>

            {/* MCQ */}
            {challenge.type === "mcq" && challenge.options && (
              <div className="grid grid-cols-1 gap-3">
                {challenge.options.map((opt, i) => (
                  <motion.button
                    key={i}
                    whileHover={!answered ? { scale: 1.02 } : {}}
                    whileTap={!answered ? { scale: 0.98 } : {}}
                    onClick={() => {
                      setSelected(i);
                      checkAnswer(i);
                    }}
                    disabled={answered}
                    className={`p-4 rounded-xl text-left font-medium transition-all cursor-pointer ${
                      answered
                        ? i === challenge.correctAnswer
                          ? "bg-accent-green/20 border-2 border-accent-green"
                          : selected === i
                          ? "bg-accent-red/20 border-2 border-accent-red"
                          : "bg-bg-card border border-white/5 opacity-50"
                        : "bg-bg-card border border-white/5 hover:border-accent-violet/50"
                    }`}
                  >
                    {opt}
                  </motion.button>
                ))}
              </div>
            )}

            {/* Input */}
            {(challenge.type === "input" || challenge.type === "truefalse") && (
              <div>
                {challenge.type === "truefalse" ? (
                  <div className="grid grid-cols-2 gap-4">
                    {["Vrai", "Faux"].map((label) => (
                      <motion.button
                        key={label}
                        whileHover={!answered ? { scale: 1.02 } : {}}
                        whileTap={!answered ? { scale: 0.98 } : {}}
                        onClick={() => checkAnswer(label.toLowerCase() === "vrai" ? "true" : "false")}
                        disabled={answered}
                        className={`p-6 rounded-xl font-bold text-lg cursor-pointer ${
                          answered
                            ? (label.toLowerCase() === "vrai" ? "true" : "false") === challenge.correctAnswer
                              ? "bg-accent-green/20 border-2 border-accent-green"
                              : "bg-bg-card border border-white/5 opacity-50"
                            : "bg-bg-card border border-white/5 hover:border-accent-violet/50"
                        }`}
                      >
                        {label}
                      </motion.button>
                    ))}
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && checkAnswer(inputValue)}
                      disabled={answered}
                      placeholder="Ta réponse..."
                      className="flex-1 bg-bg-card border border-white/10 rounded-xl px-4 py-3 text-base text-white focus:border-accent-violet focus:outline-none"
                    />
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => checkAnswer(inputValue)}
                      disabled={answered}
                      className="px-6 py-3 rounded-xl font-bold bg-accent-violet text-white cursor-pointer"
                    >
                      OK
                    </motion.button>
                  </div>
                )}
              </div>
            )}

            {/* Feedback */}
            {answered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-4 p-4 rounded-xl ${
                  isCorrect ? "bg-accent-green/10 border border-accent-green/30" : "bg-accent-red/10 border border-accent-red/30"
                }`}
              >
                <p className="font-bold mb-1">
                  {isCorrect ? "✅ Correct !" : "❌ Raté !"}
                </p>
                <p className="text-sm text-text-secondary">{challenge.explanation}</p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={nextRound}
                  className="mt-3 px-6 py-2 rounded-lg font-bold bg-accent-violet/20 text-accent-violet hover:bg-accent-violet/30 cursor-pointer"
                >
                  Suivant →
                </motion.button>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
