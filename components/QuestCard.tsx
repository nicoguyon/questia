"use client";

import { motion } from "framer-motion";
import type { Quest } from "@/lib/curriculum";

interface QuestCardProps {
  quest: Quest;
  isCompleted: boolean;
  isLocked: boolean;
  onClick: () => void;
  completedChallenges?: number;
}

export default function QuestCard({
  quest,
  isCompleted,
  isLocked,
  onClick,
  completedChallenges = 0,
}: QuestCardProps) {
  const totalChallenges = quest.challenges.length + 1; // +1 for boss
  const progressPercent =
    totalChallenges > 0 ? (completedChallenges / totalChallenges) * 100 : 0;
  const isInProgress = completedChallenges > 0 && !isCompleted;

  return (
    <motion.button
      onClick={() => !isLocked && onClick()}
      className={`
        relative w-full text-left rounded-2xl border p-4 transition-colors
        ${
          isLocked
            ? "border-gray-800 bg-bg-primary/60 cursor-not-allowed opacity-50"
            : isCompleted
            ? "border-accent-green/40 bg-bg-card"
            : "border-accent-violet/30 bg-bg-card hover:bg-bg-hover cursor-pointer"
        }
      `}
      whileHover={
        !isLocked
          ? {
              scale: 1.03,
              boxShadow: isCompleted
                ? "0 0 25px rgba(34, 197, 94, 0.3)"
                : "0 0 25px rgba(168, 85, 247, 0.3), 0 0 60px rgba(168, 85, 247, 0.1)",
            }
          : undefined
      }
      whileTap={!isLocked ? { scale: 0.98 } : undefined}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
    >
      {/* Glow overlay for available quests */}
      {!isLocked && !isCompleted && (
        <motion.div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at 50% 0%, rgba(168,85,247,0.08) 0%, transparent 70%)",
          }}
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      <div className="relative z-10 flex items-start gap-3">
        {/* Status icon */}
        <div
          className={`
            flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-lg
            ${
              isLocked
                ? "bg-gray-800 text-gray-600"
                : isCompleted
                ? "bg-accent-green/20 text-accent-green"
                : "bg-accent-violet/20 text-accent-violet"
            }
          `}
        >
          {isLocked ? "🔒" : isCompleted ? "✅" : `${quest.order}`}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3
            className={`font-display font-bold text-sm leading-tight ${
              isLocked ? "text-gray-600" : "text-text-primary"
            }`}
          >
            {quest.title}
          </h3>
          <p
            className={`text-xs mt-1 line-clamp-2 ${
              isLocked ? "text-gray-700" : "text-text-secondary"
            }`}
          >
            {quest.description}
          </p>

          {/* Progress bar (in progress) */}
          {isInProgress && (
            <div className="mt-2">
              <div className="flex items-center justify-between text-[10px] text-text-secondary mb-1">
                <span>
                  {completedChallenges}/{totalChallenges} challenges
                </span>
                <span>{Math.round(progressPercent)}%</span>
              </div>
              <div className="w-full h-1.5 bg-bg-primary rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background: "linear-gradient(90deg, #a855f7, #06b6d4)",
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </div>
            </div>
          )}
        </div>

        {/* XP badge */}
        <div
          className={`
            flex-shrink-0 flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold
            ${
              isLocked
                ? "bg-gray-800 text-gray-600"
                : isCompleted
                ? "bg-xp-gold/20 text-xp-gold"
                : "bg-accent-violet/15 text-accent-violet"
            }
          `}
        >
          <span className="text-[10px]">⚡</span>
          {quest.xpReward} XP
        </div>
      </div>

      {/* Completed stamp */}
      {isCompleted && (
        <motion.div
          className="absolute top-2 right-2 text-[10px] font-display font-bold text-accent-green bg-accent-green/10 px-2 py-0.5 rounded-full"
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 400 }}
        >
          TERMINEE
        </motion.div>
      )}
    </motion.button>
  );
}
