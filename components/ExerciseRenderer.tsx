"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import katex from "katex";
import type { Challenge } from "@/lib/curriculum";

interface ExerciseRendererProps {
  challenge: Challenge;
  onAnswer: (isCorrect: boolean, xpGained: number) => void;
  onNext?: () => void;
  showHints: boolean;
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

// Confetti-like particles on correct answer
function XpParticles({ xp }: { xp: number }) {
  const particles = Array.from({ length: 8 }, (_, i) => ({
    id: i,
    x: (Math.random() - 0.5) * 120,
    y: -(Math.random() * 80 + 40),
    rotate: Math.random() * 360,
    delay: Math.random() * 0.3,
  }));

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {/* Main XP text */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.5 }}
        animate={{ opacity: [0, 1, 1, 0], y: -60, scale: [0.5, 1.2, 1, 0.8] }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="absolute text-2xl font-bold font-[family-name:var(--font-display)]"
        style={{ color: "var(--color-xp-gold)" }}
      >
        +{xp} XP
      </motion.div>
      {/* Sparkle particles */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
          animate={{
            opacity: 0,
            x: p.x,
            y: p.y,
            scale: 0,
            rotate: p.rotate,
          }}
          transition={{ duration: 1, delay: p.delay, ease: "easeOut" }}
          className="absolute h-2 w-2 rounded-full"
          style={{
            background:
              p.id % 3 === 0
                ? "var(--color-xp-gold)"
                : p.id % 3 === 1
                  ? "var(--color-accent-green)"
                  : "var(--color-accent-violet)",
          }}
        />
      ))}
    </div>
  );
}

export default function ExerciseRenderer({
  challenge,
  onAnswer,
  onNext,
  showHints,
}: ExerciseRendererProps) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [status, setStatus] = useState<"unanswered" | "correct" | "wrong">(
    "unanswered"
  );
  const [revealedHints, setRevealedHints] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);

  const isAnswered = status !== "unanswered";

  const checkAnswer = useCallback(
    (answer: string | number) => {
      const correct =
        String(answer).trim().toLowerCase() ===
        String(challenge.correctAnswer).trim().toLowerCase();
      const newStatus = correct ? "correct" : "wrong";
      setStatus(newStatus);
      setShowExplanation(true);
      onAnswer(correct, correct ? challenge.xp : 0);
    },
    [challenge, onAnswer]
  );

  const handleMcqSelect = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    checkAnswer(index);
  };

  const handleInputSubmit = () => {
    if (isAnswered || !inputValue.trim()) return;
    checkAnswer(inputValue.trim());
  };

  const handleTrueFalse = (value: "true" | "false") => {
    if (isAnswered) return;
    setSelectedOption(value === "true" ? 0 : 1);
    checkAnswer(value);
  };

  const revealNextHint = () => {
    if (revealedHints < challenge.hints.length) {
      setRevealedHints((prev) => prev + 1);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative mx-auto w-full max-w-2xl"
    >
      {/* Question */}
      <div className="mb-6 rounded-2xl border border-white/10 p-6" style={{ background: "var(--color-bg-card)" }}>
        <p className="mb-4 text-lg font-medium" style={{ color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>
          {challenge.question}
        </p>
        {challenge.latex && (
          <div
            className="flex justify-center rounded-xl border border-white/5 px-4 py-3"
            style={{ background: "var(--color-bg-secondary)" }}
            dangerouslySetInnerHTML={{ __html: renderLatex(challenge.latex) }}
          />
        )}
      </div>

      {/* Answer area */}
      <div className="relative mb-6">
        {/* MCQ */}
        {challenge.type === "mcq" && challenge.options && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {challenge.options.map((option, i) => {
              const isSelected = selectedOption === i;
              const isCorrectOption = i === Number(challenge.correctAnswer);
              let borderColor = "border-white/10";
              let bgExtra = "";
              if (isAnswered && isCorrectOption) {
                borderColor = "border-green-500";
                bgExtra = "shadow-[0_0_20px_rgba(34,197,94,0.3)]";
              } else if (isAnswered && isSelected && !isCorrectOption) {
                borderColor = "border-red-500";
              } else if (isSelected && !isAnswered) {
                borderColor = "border-violet-500";
              }

              return (
                <motion.button
                  key={i}
                  variants={itemVariants}
                  whileHover={!isAnswered ? { scale: 1.03 } : {}}
                  whileTap={!isAnswered ? { scale: 0.97 } : {}}
                  animate={
                    isAnswered && isSelected && !isCorrectOption
                      ? {
                          x: [0, -8, 8, -6, 6, -3, 3, 0],
                          transition: { duration: 0.5 },
                        }
                      : {}
                  }
                  onClick={() => handleMcqSelect(i)}
                  disabled={isAnswered}
                  className={`cursor-pointer rounded-xl border-2 p-4 text-left transition-colors ${borderColor} ${bgExtra} ${
                    isAnswered ? "cursor-default" : "hover:border-violet-500/50"
                  }`}
                  style={{
                    background: isSelected && !isAnswered
                      ? "var(--color-bg-hover)"
                      : "var(--color-bg-secondary)",
                    color: "var(--color-text-primary)",
                    fontFamily: "var(--font-body)",
                  }}
                >
                  <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold" style={{ background: "var(--color-bg-card)", color: "var(--color-accent-violet)" }}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  {option}
                </motion.button>
              );
            })}
          </motion.div>
        )}

        {/* Input */}
        {challenge.type === "input" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleInputSubmit()}
              disabled={isAnswered}
              placeholder="Ta reponse..."
              className="flex-1 rounded-xl border-2 px-4 py-3 text-lg outline-none transition-colors focus:border-violet-500"
              style={{
                background: "var(--color-bg-secondary)",
                borderColor: isAnswered
                  ? status === "correct"
                    ? "var(--color-accent-green)"
                    : "var(--color-accent-red)"
                  : "rgba(255,255,255,0.1)",
                color: "var(--color-text-primary)",
                fontFamily: "var(--font-display)",
              }}
            />
            {!isAnswered && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleInputSubmit}
                className="cursor-pointer rounded-xl px-6 py-3 font-bold text-white transition-colors"
                style={{
                  background: "var(--color-accent-violet)",
                  fontFamily: "var(--font-display)",
                }}
              >
                Valider
              </motion.button>
            )}
          </motion.div>
        )}

        {/* True/False */}
        {challenge.type === "truefalse" && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 gap-4"
          >
            {(["true", "false"] as const).map((val, i) => {
              const label = val === "true" ? "Vrai" : "Faux";
              const isSelected = selectedOption === i;
              const isCorrectVal = String(challenge.correctAnswer) === val;
              let borderColor = "border-white/10";
              let bgExtra = "";
              if (isAnswered && isCorrectVal) {
                borderColor = "border-green-500";
                bgExtra = "shadow-[0_0_20px_rgba(34,197,94,0.3)]";
              } else if (isAnswered && isSelected && !isCorrectVal) {
                borderColor = "border-red-500";
              }

              return (
                <motion.button
                  key={val}
                  variants={itemVariants}
                  whileHover={!isAnswered ? { scale: 1.05 } : {}}
                  whileTap={!isAnswered ? { scale: 0.95 } : {}}
                  animate={
                    isAnswered && isSelected && !isCorrectVal
                      ? { x: [0, -8, 8, -6, 6, -3, 3, 0], transition: { duration: 0.5 } }
                      : {}
                  }
                  onClick={() => handleTrueFalse(val)}
                  disabled={isAnswered}
                  className={`cursor-pointer rounded-xl border-2 py-6 text-center text-xl font-bold transition-colors ${borderColor} ${bgExtra} ${
                    isAnswered ? "cursor-default" : "hover:border-violet-500/50"
                  }`}
                  style={{
                    background: "var(--color-bg-secondary)",
                    color: val === "true" ? "var(--color-accent-green)" : "var(--color-accent-red)",
                    fontFamily: "var(--font-display)",
                  }}
                >
                  {val === "true" ? "\u2714" : "\u2718"} {label}
                </motion.button>
              );
            })}
          </motion.div>
        )}

        {/* Order (placeholder) */}
        {challenge.type === "order" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-xl border-2 border-dashed border-white/20 p-8 text-center"
            style={{ background: "var(--color-bg-secondary)", color: "var(--color-text-secondary)" }}
          >
            <p className="text-lg">Glisser-deposer bientot disponible</p>
            <p className="mt-2 text-sm opacity-60">Ce type d&apos;exercice arrive dans une prochaine mise a jour</p>
          </motion.div>
        )}

        {/* XP Particles on correct */}
        <AnimatePresence>
          {status === "correct" && <XpParticles xp={challenge.xp} />}
        </AnimatePresence>
      </div>

      {/* Hints */}
      {showHints && !isAnswered && challenge.hints.length > 0 && (
        <div className="mb-6">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={revealNextHint}
            disabled={revealedHints >= challenge.hints.length}
            className="cursor-pointer rounded-lg px-4 py-2 text-sm font-medium transition-opacity disabled:opacity-40"
            style={{
              background: "var(--color-bg-hover)",
              color: "var(--color-xp-gold)",
              fontFamily: "var(--font-display)",
            }}
          >
            Indice ({revealedHints}/{challenge.hints.length})
          </motion.button>
          <AnimatePresence>
            {challenge.hints.slice(0, revealedHints).map((hint, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: "auto", marginTop: 8 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden rounded-lg border border-yellow-500/20 px-4 py-3 text-sm"
                style={{
                  background: "rgba(251, 191, 36, 0.05)",
                  color: "var(--color-xp-gold)",
                }}
              >
                {hint}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Explanation + Continue */}
      <AnimatePresence>
        {showExplanation && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <div
              className="rounded-xl border-2 p-5"
              style={{
                borderColor:
                  status === "correct"
                    ? "var(--color-accent-green)"
                    : "var(--color-accent-red)",
                background:
                  status === "correct"
                    ? "rgba(34, 197, 94, 0.08)"
                    : "rgba(239, 68, 68, 0.08)",
              }}
            >
              <p
                className="mb-2 text-lg font-bold"
                style={{
                  color:
                    status === "correct"
                      ? "var(--color-accent-green)"
                      : "var(--color-accent-red)",
                  fontFamily: "var(--font-display)",
                }}
              >
                {status === "correct" ? "Correct !" : "Pas tout a fait..."}
              </p>
              <p style={{ color: "var(--color-text-secondary)" }}>
                {challenge.explanation}
              </p>
              {status === "correct" && (
                <p
                  className="mt-2 text-sm font-bold"
                  style={{ color: "var(--color-xp-gold)" }}
                >
                  +{challenge.xp} XP gagnes !
                </p>
              )}
            </div>

            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              whileHover={{ scale: 1.03, x: 4 }}
              whileTap={{ scale: 0.97 }}
              onClick={onNext}
              className="mt-4 w-full cursor-pointer rounded-xl py-3 text-center font-bold text-white transition-colors"
              style={{
                background: "var(--color-accent-violet)",
                fontFamily: "var(--font-display)",
              }}
            >
              Continuer &rarr;
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
