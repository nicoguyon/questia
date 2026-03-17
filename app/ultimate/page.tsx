"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { WORLDS } from "@/lib/curriculum";
import type { Challenge, World } from "@/lib/curriculum";
import { useMusic } from "@/components/MusicProvider";

// Flatten ALL challenges from ALL worlds
const ALL_CHALLENGES: (Challenge & { world: World })[] = WORLDS.flatMap((w) =>
  w.quests.flatMap((q) =>
    q.challenges.map((c) => ({ ...c, world: w }))
  )
);

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const TIMER_SECONDS = 8;
const MAX_LIVES = 3;

export default function UltimatePage() {
  const { setTrack } = useMusic();
  const [queue, setQueue] = useState<(Challenge & { world: World })[]>([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [selected, setSelected] = useState<number | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Shuffle all questions on mount
  useEffect(() => {
    setQueue(shuffleArray(ALL_CHALLENGES));
    setTrack("boss");
  }, [setTrack]);

  const challenge = queue[index] || null;

  // Timer
  useEffect(() => {
    if (!started || answered || gameOver || !challenge) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Time's up — wrong answer
          setAnswered(true);
          setIsCorrect(false);
          setStreak(0);
          setLives((l) => {
            const newLives = l - 1;
            if (newLives <= 0) {
              setTimeout(() => setGameOver(true), 1500);
            }
            return newLives;
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [started, answered, gameOver, challenge, index]);

  const checkAnswer = useCallback(
    (answer: string | number) => {
      if (answered || !challenge) return;
      if (timerRef.current) clearInterval(timerRef.current);

      const correct =
        challenge.type === "mcq"
          ? answer === challenge.correctAnswer
          : String(answer).trim().toLowerCase() ===
            String(challenge.correctAnswer).trim().toLowerCase();

      setAnswered(true);
      setIsCorrect(correct);

      if (correct) {
        const timeBonus = timeLeft * 3;
        const streakBonus = Math.min(streak * 5, 30);
        setScore((s) => s + challenge.xp + timeBonus + streakBonus);
        setStreak((s) => {
          const newStreak = s + 1;
          setBestStreak((b) => Math.max(b, newStreak));
          return newStreak;
        });
      } else {
        setStreak(0);
        setLives((l) => {
          const newLives = l - 1;
          if (newLives <= 0) {
            setTimeout(() => setGameOver(true), 1500);
          }
          return newLives;
        });
      }
    },
    [answered, challenge, timeLeft, streak]
  );

  const nextQuestion = () => {
    if (index + 1 >= queue.length) {
      // Reshuffle if we've gone through all
      setQueue(shuffleArray(ALL_CHALLENGES));
      setIndex(0);
    } else {
      setIndex((i) => i + 1);
    }
    setSelected(null);
    setInputValue("");
    setAnswered(false);
    setTimeLeft(TIMER_SECONDS);
  };

  // GAME OVER screen
  if (gameOver) {
    return (
      <div className="min-h-[100dvh] bg-bg-primary flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-sm w-full"
        >
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.2 }}
            className="text-7xl block mb-6"
          >
            💀
          </motion.span>
          <h1
            className="text-3xl font-bold mb-6"
            style={{ fontFamily: "var(--font-display)" }}
          >
            <span className="bg-gradient-to-r from-accent-red to-accent-orange bg-clip-text text-transparent">
              Game Over
            </span>
          </h1>

          <div className="bg-bg-card rounded-2xl p-6 border border-white/5 mb-6 space-y-4">
            <div className="flex justify-between">
              <span className="text-text-secondary">Score total</span>
              <span className="text-2xl font-bold text-xp-gold">{score}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Questions répondues</span>
              <span className="font-bold">{index + 1}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-secondary">Meilleure série</span>
              <span className="font-bold text-accent-orange">
                🔥 {bestStreak}
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setQueue(shuffleArray(ALL_CHALLENGES));
                setIndex(0);
                setScore(0);
                setStreak(0);
                setBestStreak(0);
                setLives(MAX_LIVES);
                setTimeLeft(TIMER_SECONDS);
                setAnswered(false);
                setGameOver(false);
                setStarted(true);
              }}
              className="flex-1 px-6 py-3 rounded-xl font-bold bg-gradient-to-r from-accent-red to-accent-orange text-white cursor-pointer"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Rejouer 🔥
            </motion.button>
            <Link href="/dashboard" className="flex-1">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="w-full px-6 py-3 rounded-xl font-bold bg-bg-card border border-white/10 text-text-primary cursor-pointer"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Retour
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // INTRO screen
  if (!started) {
    return (
      <div className="min-h-[100dvh] bg-bg-primary flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-sm"
        >
          <motion.span
            animate={{
              rotate: [0, -5, 5, -3, 3, 0],
              scale: [1, 1.1, 1],
            }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-7xl block mb-6"
          >
            ⚡
          </motion.span>
          <h1
            className="text-4xl font-bold mb-3"
            style={{ fontFamily: "var(--font-display)" }}
          >
            <span className="bg-gradient-to-r from-accent-red via-accent-orange to-xp-gold bg-clip-text text-transparent">
              ULTIMATE
            </span>
          </h1>
          <p className="text-text-secondary mb-2">
            Questions de tous les mondes
          </p>
          <p className="text-sm text-text-secondary/60 mb-8">
            {TIMER_SECONDS}s par question • {MAX_LIVES} vies • Toutes matières
          </p>

          <div className="flex gap-2 justify-center mb-8">
            {WORLDS.filter((w) => w.quests.length > 0).map((w) => (
              <motion.span
                key={w.id}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: Math.random() * 0.3 }}
                className="text-2xl"
                title={w.name}
              >
                {w.emoji}
              </motion.span>
            ))}
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setStarted(true)}
            className="px-10 py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-accent-red via-accent-orange to-xp-gold text-white cursor-pointer"
            style={{ fontFamily: "var(--font-display)" }}
          >
            C&apos;est parti !
          </motion.button>

          <Link
            href="/dashboard"
            className="block mt-4 text-sm text-text-secondary hover:text-white transition-colors"
          >
            ← Retour au dashboard
          </Link>
        </motion.div>
      </div>
    );
  }

  if (!challenge) return null;

  const timerPct = (timeLeft / TIMER_SECONDS) * 100;
  const isUrgent = timeLeft <= 3;

  return (
    <div className="min-h-[100dvh] bg-bg-primary">
      {/* Top bar */}
      <nav className="sticky top-0 z-50 bg-bg-secondary/80 backdrop-blur-xl border-b border-white/5 px-3 sm:px-4 py-2 sm:py-2.5">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between">
            <Link
              href="/dashboard"
              className="text-text-secondary hover:text-white transition-colors text-sm active:scale-95"
            >
              ✕
            </Link>

            {/* Lives */}
            <div className="flex items-center gap-0.5">
              {[...Array(MAX_LIVES)].map((_, i) => (
                <motion.span
                  key={i}
                  animate={
                    i === lives && !isCorrect && answered
                      ? { scale: [1, 0, 0], opacity: [1, 1, 0] }
                      : {}
                  }
                  className={`text-lg ${i < lives ? "" : "opacity-20 grayscale"}`}
                >
                  ❤️
                </motion.span>
              ))}
            </div>

            {/* Score */}
            <span className="font-bold text-xp-gold text-sm sm:text-base">
              {score}
            </span>

            {/* Streak */}
            <div className="w-12 text-right">
              {streak > 0 && (
                <motion.span
                  key={streak}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-sm text-accent-orange font-bold"
                >
                  🔥{streak}
                </motion.span>
              )}
            </div>
          </div>

          {/* Timer bar */}
          <div className="mt-1.5 h-1.5 bg-bg-card rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full transition-colors ${
                isUrgent
                  ? "bg-accent-red"
                  : timeLeft <= 5
                    ? "bg-accent-orange"
                    : "bg-accent-cyan"
              }`}
              animate={{ width: `${timerPct}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-3 sm:px-4 py-4 sm:py-6 pb-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.2 }}
          >
            {/* World badge */}
            <div className="flex items-center gap-2 mb-3">
              <span
                className="text-xs font-bold px-2 py-0.5 rounded-full"
                style={{
                  background: `${challenge.world.color}20`,
                  color: challenge.world.color,
                }}
              >
                {challenge.world.emoji} {challenge.world.name}
              </span>
              <span className="text-xs text-text-secondary">
                +{challenge.xp} XP
              </span>
            </div>

            {/* Question */}
            <div className="bg-bg-card rounded-2xl p-5 border border-white/5 mb-5">
              <p className="text-base sm:text-lg font-medium leading-relaxed">
                {challenge.question}
              </p>
            </div>

            {/* MCQ */}
            {challenge.type === "mcq" && challenge.options && (
              <div className="grid grid-cols-1 gap-2.5">
                {challenge.options.map((opt, i) => (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    whileTap={!answered ? { scale: 0.97 } : {}}
                    onClick={() => {
                      setSelected(i);
                      checkAnswer(i);
                    }}
                    disabled={answered}
                    className={`p-3.5 rounded-xl text-left font-medium transition-all cursor-pointer text-sm sm:text-base ${
                      answered
                        ? i === challenge.correctAnswer
                          ? "bg-accent-green/20 border-2 border-accent-green"
                          : selected === i
                            ? "bg-accent-red/20 border-2 border-accent-red"
                            : "bg-bg-card border border-white/5 opacity-40"
                        : "bg-bg-card border border-white/5 active:border-accent-violet/50"
                    }`}
                  >
                    <span
                      className="inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold mr-2"
                      style={{
                        background: "rgba(255,255,255,0.05)",
                        color: answered
                          ? i === challenge.correctAnswer
                            ? "var(--color-accent-green)"
                            : "var(--color-text-secondary)"
                          : "var(--color-text-secondary)",
                      }}
                    >
                      {String.fromCharCode(65 + i)}
                    </span>
                    {opt}
                  </motion.button>
                ))}
              </div>
            )}

            {/* True/False */}
            {challenge.type === "truefalse" && (
              <div className="grid grid-cols-2 gap-3">
                {(["true", "false"] as const).map((val) => {
                  const label = val === "true" ? "Vrai" : "Faux";
                  return (
                    <motion.button
                      key={val}
                      whileTap={!answered ? { scale: 0.95 } : {}}
                      onClick={() => checkAnswer(val)}
                      disabled={answered}
                      className={`p-5 rounded-xl font-bold text-lg cursor-pointer transition-all ${
                        answered
                          ? val === challenge.correctAnswer
                            ? "bg-accent-green/20 border-2 border-accent-green"
                            : "bg-bg-card border border-white/5 opacity-40"
                          : "bg-bg-card border border-white/5"
                      }`}
                      style={{
                        color: !answered
                          ? val === "true"
                            ? "var(--color-accent-green)"
                            : "var(--color-accent-red)"
                          : undefined,
                      }}
                    >
                      {val === "true" ? "✓" : "✗"} {label}
                    </motion.button>
                  );
                })}
              </div>
            )}

            {/* Input */}
            {challenge.type === "input" && (
              <div className="flex gap-3">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" && inputValue.trim() && checkAnswer(inputValue.trim())
                  }
                  disabled={answered}
                  placeholder="Ta réponse..."
                  autoFocus
                  className="flex-1 bg-bg-card border border-white/10 rounded-xl px-4 py-3 text-base text-white focus:border-accent-violet focus:outline-none"
                />
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => inputValue.trim() && checkAnswer(inputValue.trim())}
                  disabled={answered}
                  className="px-6 py-3 rounded-xl font-bold bg-accent-violet text-white cursor-pointer"
                >
                  OK
                </motion.button>
              </div>
            )}

            {/* Feedback */}
            {answered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-4 p-4 rounded-xl ${
                  isCorrect
                    ? "bg-accent-green/10 border border-accent-green/30"
                    : "bg-accent-red/10 border border-accent-red/30"
                }`}
              >
                <p className="font-bold mb-1 text-sm">
                  {isCorrect ? "✅ Correct !" : `❌ Raté ! ${timeLeft === 0 ? "(Temps écoulé)" : ""}`}
                </p>
                <p className="text-xs text-text-secondary">
                  {challenge.explanation}
                </p>
                {lives > 0 && (
                  <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={nextQuestion}
                    className="mt-3 px-5 py-2 rounded-lg font-bold text-sm bg-white/5 hover:bg-white/10 text-text-primary cursor-pointer"
                  >
                    Suivant →
                  </motion.button>
                )}
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
