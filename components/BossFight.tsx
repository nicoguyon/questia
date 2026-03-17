"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import katex from "katex";
import type { Challenge } from "@/lib/curriculum";

interface BossFightProps {
  challenge: Challenge;
  onComplete: (isVictory: boolean, xpGained: number) => void;
  timeLimit?: number;
  resultDelay?: number;
}

function renderLatex(latex: string): string {
  try {
    return katex.renderToString(latex, {
      throwOnError: false,
      displayMode: true,
    });
  } catch {
    return latex;
  }
}

// Victory explosion particles
function VictoryParticles({ xp }: { xp: number }) {
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: (Math.random() - 0.5) * 300,
    y: (Math.random() - 0.5) * 300,
    rotate: Math.random() * 720 - 360,
    scale: Math.random() * 1.5 + 0.5,
    delay: Math.random() * 0.4,
    color:
      i % 4 === 0
        ? "var(--color-xp-gold)"
        : i % 4 === 1
          ? "var(--color-accent-green)"
          : i % 4 === 2
            ? "var(--color-accent-violet)"
            : "var(--color-accent-cyan)",
  }));

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ opacity: 1, x: 0, y: 0, scale: 0, rotate: 0 }}
          animate={{
            opacity: [1, 1, 0],
            x: p.x,
            y: p.y,
            scale: [0, p.scale, 0],
            rotate: p.rotate,
          }}
          transition={{ duration: 1.5, delay: p.delay, ease: "easeOut" }}
          className="absolute rounded-sm"
          style={{
            width: 8 + Math.random() * 8,
            height: 8 + Math.random() * 8,
            background: p.color,
          }}
        />
      ))}
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: [0, 1, 1, 0], scale: [0, 1.5, 1.2, 0.8] }}
        transition={{ duration: 2, ease: "easeOut" }}
        className="absolute text-4xl font-black"
        style={{ color: "var(--color-xp-gold)", fontFamily: "var(--font-display)" }}
      >
        +{xp} XP
      </motion.div>
    </div>
  );
}

// Circular countdown timer SVG
function TimerRing({
  timeLeft,
  timeLimit,
}: {
  timeLeft: number;
  timeLimit: number;
}) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const progress = timeLeft / timeLimit;
  const offset = circumference * (1 - progress);
  const isUrgent = timeLeft <= 10;

  return (
    <div className="relative flex items-center justify-center">
      <svg width="100" height="100" viewBox="0 0 100 100">
        {/* Background ring */}
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="6"
        />
        {/* Progress ring */}
        <motion.circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={isUrgent ? "var(--color-accent-red)" : "var(--color-accent-orange)"}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 50 50)"
          animate={isUrgent ? { opacity: [1, 0.5, 1] } : {}}
          transition={isUrgent ? { duration: 0.5, repeat: Infinity } : {}}
        />
      </svg>
      <motion.span
        className="absolute text-2xl font-black"
        style={{
          color: isUrgent ? "var(--color-accent-red)" : "var(--color-text-primary)",
          fontFamily: "var(--font-display)",
        }}
        animate={isUrgent ? { scale: [1, 1.15, 1] } : {}}
        transition={isUrgent ? { duration: 0.5, repeat: Infinity } : {}}
      >
        {timeLeft}
      </motion.span>
    </div>
  );
}

export default function BossFight({
  challenge,
  onComplete,
  timeLimit = 60,
  resultDelay = 4000,
}: BossFightProps) {
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [phase, setPhase] = useState<
    "intro" | "fighting" | "victory" | "defeat"
  >("intro");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasCompletedRef = useRef(false);
  const pendingResultRef = useRef<{ isVictory: boolean; xp: number } | null>(null);

  // Sound logging
  const playSound = useCallback((sound: string) => {
    console.log(`[SOUND] ${sound}`);
  }, []);

  // Start fight after intro
  useEffect(() => {
    playSound("boss-intro");
    const introTimer = setTimeout(() => {
      setPhase("fighting");
      playSound("boss-music-start");
    }, 1500);
    return () => clearTimeout(introTimer);
  }, [playSound]);

  // Countdown
  useEffect(() => {
    if (phase !== "fighting") return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Time's up
          if (!hasCompletedRef.current) {
            hasCompletedRef.current = true;
            setPhase("defeat");
            playSound("defeat");
            pendingResultRef.current = { isVictory: false, xp: 0 };
            setTimeout(() => {
              if (pendingResultRef.current) {
                const { isVictory, xp } = pendingResultRef.current;
                pendingResultRef.current = null;
                onComplete(isVictory, xp);
              }
            }, resultDelay);
          }
          return 0;
        }
        if (prev === 11) playSound("timer-warning");
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase, onComplete, playSound]);

  const handleContinue = useCallback(() => {
    if (pendingResultRef.current) {
      const { isVictory, xp } = pendingResultRef.current;
      pendingResultRef.current = null;
      onComplete(isVictory, xp);
    }
  }, [onComplete]);

  const handleAnswer = useCallback(
    (answer: string | number) => {
      if (phase !== "fighting" || hasCompletedRef.current) return;
      hasCompletedRef.current = true;

      if (timerRef.current) clearInterval(timerRef.current);

      const correct =
        String(answer).trim().toLowerCase() ===
        String(challenge.correctAnswer).trim().toLowerCase();

      if (correct) {
        setPhase("victory");
        playSound("victory");
        pendingResultRef.current = { isVictory: true, xp: challenge.xp };
      } else {
        setPhase("defeat");
        playSound("defeat");
        pendingResultRef.current = { isVictory: false, xp: 0 };
      }

      // Auto-continue after delay
      setTimeout(() => {
        if (pendingResultRef.current) {
          const { isVictory, xp } = pendingResultRef.current;
          pendingResultRef.current = null;
          onComplete(isVictory, xp);
        }
      }, resultDelay);
    },
    [phase, challenge, onComplete, playSound, resultDelay]
  );

  const handleRetry = () => {
    hasCompletedRef.current = false;
    setTimeLeft(timeLimit);
    setSelectedOption(null);
    setInputValue("");
    setPhase("intro");
    setTimeout(() => setPhase("fighting"), 800);
  };

  const isUrgent = timeLeft <= 10;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative mx-auto w-full max-w-2xl"
    >
      {/* Dramatic background border */}
      <motion.div
        className="absolute -inset-1 rounded-3xl"
        animate={{
          boxShadow: isUrgent
            ? [
                "0 0 30px rgba(239,68,68,0.4), 0 0 80px rgba(239,68,68,0.1)",
                "0 0 50px rgba(239,68,68,0.6), 0 0 100px rgba(239,68,68,0.2)",
                "0 0 30px rgba(239,68,68,0.4), 0 0 80px rgba(239,68,68,0.1)",
              ]
            : [
                "0 0 30px rgba(249,115,22,0.3), 0 0 80px rgba(239,68,68,0.1)",
                "0 0 50px rgba(249,115,22,0.5), 0 0 100px rgba(239,68,68,0.2)",
                "0 0 30px rgba(249,115,22,0.3), 0 0 80px rgba(239,68,68,0.1)",
              ],
        }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        style={{
          background: "linear-gradient(135deg, rgba(239,68,68,0.15), rgba(249,115,22,0.1), rgba(239,68,68,0.15))",
        }}
      />

      <div
        className="relative overflow-hidden rounded-2xl border border-red-500/30 p-6"
        style={{
          background: "linear-gradient(180deg, rgba(30,10,10,0.95), var(--color-bg-primary))",
        }}
      >
        {/* INTRO PHASE */}
        <AnimatePresence mode="wait">
          {phase === "intro" && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.2 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col items-center justify-center py-16"
            >
              <motion.h2
                className="text-4xl font-black tracking-wider"
                style={{ color: "var(--color-accent-red)", fontFamily: "var(--font-display)" }}
                animate={{
                  x: [0, -3, 3, -2, 2, 0],
                  textShadow: [
                    "0 0 20px rgba(239,68,68,0.5)",
                    "0 0 40px rgba(239,68,68,0.8)",
                    "0 0 20px rgba(239,68,68,0.5)",
                  ],
                }}
                transition={{ duration: 0.8, repeat: Infinity }}
              >
                BOSS FIGHT
              </motion.h2>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-3 text-lg"
                style={{ color: "var(--color-text-secondary)" }}
              >
                Prepare-toi...
              </motion.p>
            </motion.div>
          )}

          {/* FIGHTING PHASE */}
          {phase === "fighting" && (
            <motion.div
              key="fighting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Header */}
              <div className="mb-6 flex items-center justify-between">
                <motion.h3
                  className="text-xl font-black tracking-wide"
                  style={{ color: "var(--color-accent-red)", fontFamily: "var(--font-display)" }}
                  animate={{ x: [0, -2, 2, -1, 1, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  BOSS FIGHT
                </motion.h3>
                <TimerRing timeLeft={timeLeft} timeLimit={timeLimit} />
              </div>

              {/* Question */}
              <div
                className="mb-6 rounded-xl border border-white/10 p-5"
                style={{ background: "var(--color-bg-card)" }}
              >
                <p
                  className="mb-3 text-lg font-medium"
                  style={{ color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}
                >
                  {challenge.question}
                </p>
                {challenge.latex && (
                  <div
                    className="flex justify-center rounded-lg border border-white/5 px-4 py-3"
                    style={{ background: "var(--color-bg-secondary)" }}
                    dangerouslySetInnerHTML={{ __html: renderLatex(challenge.latex) }}
                  />
                )}
              </div>

              {/* MCQ options */}
              {challenge.type === "mcq" && challenge.options && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {challenge.options.map((option, i) => (
                    <motion.button
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      whileHover={{ scale: 1.03, borderColor: "var(--color-accent-orange)" }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        setSelectedOption(i);
                        handleAnswer(i);
                      }}
                      className="cursor-pointer rounded-xl border-2 border-white/10 p-4 text-left transition-colors hover:border-orange-500/50"
                      style={{
                        background:
                          selectedOption === i
                            ? "var(--color-bg-hover)"
                            : "var(--color-bg-secondary)",
                        color: "var(--color-text-primary)",
                        fontFamily: "var(--font-body)",
                      }}
                    >
                      <span
                        className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold"
                        style={{ background: "var(--color-bg-card)", color: "var(--color-accent-orange)" }}
                      >
                        {String.fromCharCode(65 + i)}
                      </span>
                      {option}
                    </motion.button>
                  ))}
                </div>
              )}

              {/* Input answer */}
              {(challenge.type === "input" || challenge.type === "truefalse") && challenge.type === "input" && (
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && inputValue.trim()) handleAnswer(inputValue.trim());
                    }}
                    placeholder="Ta reponse..."
                    className="flex-1 rounded-xl border-2 border-orange-500/30 px-4 py-3 text-lg outline-none transition-colors focus:border-orange-500"
                    style={{
                      background: "var(--color-bg-secondary)",
                      color: "var(--color-text-primary)",
                      fontFamily: "var(--font-display)",
                    }}
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => inputValue.trim() && handleAnswer(inputValue.trim())}
                    className="cursor-pointer rounded-xl px-6 py-3 font-bold text-white"
                    style={{ background: "var(--color-accent-orange)", fontFamily: "var(--font-display)" }}
                  >
                    Attaquer !
                  </motion.button>
                </div>
              )}

              {/* True/False */}
              {challenge.type === "truefalse" && (
                <div className="grid grid-cols-2 gap-4">
                  {(["true", "false"] as const).map((val) => (
                    <motion.button
                      key={val}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleAnswer(val)}
                      className="cursor-pointer rounded-xl border-2 border-white/10 py-6 text-center text-xl font-bold transition-colors hover:border-orange-500/50"
                      style={{
                        background: "var(--color-bg-secondary)",
                        color: val === "true" ? "var(--color-accent-green)" : "var(--color-accent-red)",
                        fontFamily: "var(--font-display)",
                      }}
                    >
                      {val === "true" ? "\u2714 Vrai" : "\u2718 Faux"}
                    </motion.button>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* VICTORY PHASE */}
          {phase === "victory" && (
            <motion.div
              key="victory"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative flex flex-col items-center justify-center py-12"
            >
              <VictoryParticles xp={challenge.xp} />
              <motion.h2
                initial={{ scale: 0, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 10 }}
                className="text-5xl font-black"
                style={{
                  color: "var(--color-xp-gold)",
                  fontFamily: "var(--font-display)",
                  textShadow: "0 0 40px rgba(251,191,36,0.6), 0 0 80px rgba(251,191,36,0.3)",
                }}
              >
                VICTOIRE !
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-4 text-lg"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {challenge.explanation}
              </motion.p>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="mt-2 text-sm font-bold"
                style={{ color: "var(--color-xp-gold)" }}
              >
                +{challenge.xp} XP gagnés !
              </motion.p>
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleContinue}
                className="mt-6 cursor-pointer rounded-xl px-8 py-3 font-bold text-white"
                style={{
                  background: "linear-gradient(to right, var(--color-accent-violet), var(--color-accent-cyan))",
                  fontFamily: "var(--font-display)",
                }}
              >
                Continuer →
              </motion.button>
            </motion.div>
          )}

          {/* DEFEAT PHASE */}
          {phase === "defeat" && (
            <motion.div
              key="defeat"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-12"
            >
              <motion.h2
                initial={{ scale: 1.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-4xl font-black"
                style={{
                  color: "var(--color-accent-red)",
                  fontFamily: "var(--font-display)",
                  textShadow: "0 0 30px rgba(239,68,68,0.5)",
                }}
              >
                Defaite...
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-4 text-center text-lg"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {timeLeft === 0
                  ? "Le temps est ecoule !"
                  : "Ce n'etait pas la bonne reponse."}
              </motion.p>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="mt-4 rounded-xl px-5 py-4 text-sm"
                style={{ background: "var(--color-bg-card)", border: "1px solid rgba(255,255,255,0.1)" }}
              >
                <p className="font-bold mb-1" style={{ color: "var(--color-accent-cyan)" }}>
                  La bonne réponse :
                </p>
                <p style={{ color: "var(--color-text-primary)" }}>
                  {challenge.type === "mcq" && challenge.options
                    ? challenge.options[Number(challenge.correctAnswer)]
                    : challenge.type === "truefalse"
                      ? (challenge.correctAnswer === "true" ? "Vrai" : "Faux")
                      : challenge.correctAnswer}
                </p>
                <p className="mt-2" style={{ color: "var(--color-text-secondary)" }}>
                  {challenge.explanation}
                </p>
              </motion.div>
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleContinue}
                className="mt-6 cursor-pointer rounded-xl px-8 py-3 font-bold text-white"
                style={{
                  background: "var(--color-accent-red)",
                  fontFamily: "var(--font-display)",
                }}
              >
                Continuer →
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
