"use client";

import { motion, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";
import {
  getLevel,
  getXpInCurrentLevel,
  getXpProgress,
  getLevelTitle,
  XP_PER_LEVEL,
} from "@/lib/xp";

interface XPBarProps {
  totalXp: number;
}

function AnimatedNumber({ value }: { value: number }) {
  const spring = useSpring(0, { stiffness: 80, damping: 20 });
  const display = useTransform(spring, (v) => Math.round(v));
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    spring.set(value);
    const unsubscribe = display.on("change", (v) => {
      if (ref.current) ref.current.textContent = String(v);
    });
    return unsubscribe;
  }, [value, spring, display]);

  return <span ref={ref}>{Math.round(value)}</span>;
}

export default function XPBar({ totalXp }: XPBarProps) {
  const level = getLevel(totalXp);
  const xpInLevel = getXpInCurrentLevel(totalXp);
  const progress = getXpProgress(totalXp);
  const title = getLevelTitle(level);

  return (
    <div className="flex items-center gap-3 w-full max-w-xs">
      {/* Level badge */}
      <motion.div
        className="relative flex-shrink-0 w-9 h-9 rounded-xl bg-bg-card border border-accent-violet/40 flex items-center justify-center"
        style={{
          boxShadow: "0 0 12px rgba(168,85,247,0.3)",
        }}
        key={level}
        initial={{ scale: 1.4, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        <span className="font-display font-black text-sm text-accent-violet">
          {level}
        </span>
      </motion.div>

      {/* Bar + info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between mb-1">
          <span className="hidden sm:inline text-[10px] font-display font-bold text-text-secondary uppercase tracking-wider">
            {title}
          </span>
          <span className="text-[10px] text-text-secondary tabular-nums">
            <AnimatedNumber value={xpInLevel} />/{XP_PER_LEVEL} XP
          </span>
        </div>

        {/* Progress bar */}
        <div className="w-full h-2.5 bg-bg-primary rounded-full overflow-hidden border border-white/5">
          <motion.div
            className="h-full rounded-full relative"
            style={{
              background: "linear-gradient(90deg, #a855f7, #7c3aed, #06b6d4)",
            }}
            initial={{ width: 0 }}
            animate={{ width: `${progress * 100}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            {/* Shine effect */}
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.25) 50%, transparent 100%)",
                backgroundSize: "200% 100%",
              }}
              animate={{ backgroundPosition: ["-100% 0", "200% 0"] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
