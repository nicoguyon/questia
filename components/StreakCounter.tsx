"use client";

import { motion } from "framer-motion";
import { STREAK_BONUS_MULTIPLIER, MAX_STREAK_BONUS } from "@/lib/xp";

interface StreakCounterProps {
  streakDays: number;
}

export default function StreakCounter({ streakDays }: StreakCounterProps) {
  const isActive = streakDays > 0;
  const bonusPercent = Math.round(
    Math.min(streakDays * STREAK_BONUS_MULTIPLIER, MAX_STREAK_BONUS) * 100
  );

  return (
    <motion.div
      className={`
        flex items-center gap-2 px-2 sm:px-3 py-1.5 rounded-xl border
        ${
          isActive
            ? "bg-bg-card border-accent-orange/30"
            : "bg-bg-primary/60 border-gray-800 opacity-50"
        }
      `}
      style={
        isActive
          ? { boxShadow: "0 0 15px rgba(249,115,22,0.2)" }
          : undefined
      }
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: isActive ? 1 : 0.5 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      {/* Fire emoji */}
      <motion.span
        className={`text-lg ${isActive ? "fire-pulse" : ""}`}
        style={{ display: "inline-block" }}
        key={streakDays}
        initial={isActive ? { scale: 1.5, rotate: -15 } : undefined}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 400 }}
      >
        {isActive ? "🔥" : "🔥"}
      </motion.span>

      {/* Streak number */}
      <div className="flex flex-col items-start leading-none">
        <motion.span
          className={`font-display font-black text-base tabular-nums ${
            isActive ? "text-accent-orange" : "text-gray-600"
          }`}
          key={streakDays}
          initial={{ y: -8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          {streakDays}
        </motion.span>
        {isActive && bonusPercent > 0 && (
          <span className="text-[9px] font-bold text-accent-orange/80">
            +{bonusPercent}% XP
          </span>
        )}
      </div>

      {/* "jours" label — hidden on mobile */}
      <span
        className={`hidden sm:inline text-[10px] font-display ${
          isActive ? "text-text-secondary" : "text-gray-700"
        }`}
      >
        {streakDays <= 1 ? "jour" : "jours"}
      </span>
    </motion.div>
  );
}
