"use client";

import { motion } from "framer-motion";
import Link from "next/link";

const WORLDS_PREVIEW = [
  { emoji: "🔢", name: "Mathoria", color: "#a855f7" },
  { emoji: "📖", name: "Littéra", color: "#ec4899" },
  { emoji: "🌍", name: "Chronos", color: "#f97316" },
  { emoji: "🔬", name: "Labo", color: "#22c55e" },
  { emoji: "🇬🇧", name: "Babel", color: "#06b6d4" },
  { emoji: "💻", name: "CodeX", color: "#a855f7" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 pb-8 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(168,85,247,0.15),_transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(6,182,212,0.1),_transparent_50%)]" />

      {/* Floating particles */}
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-accent-violet/30"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.8, 0.2],
          }}
          transition={{
            duration: 3 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 3,
          }}
        />
      ))}

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center z-10 max-w-2xl"
      >
        {/* Logo */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.2 }}
          className="text-7xl mb-6"
        >
          ⚔️
        </motion.div>

        <h1
          className="text-4xl sm:text-5xl md:text-7xl font-bold mb-4 bg-gradient-to-r from-accent-violet via-accent-cyan to-accent-magenta bg-clip-text text-transparent"
          style={{ fontFamily: "var(--font-display)" }}
        >
          QuestIA
        </h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-lg sm:text-xl text-text-secondary mb-2"
        >
          Apprends en jouant. L&apos;IA s&apos;adapte à toi.
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-sm text-text-secondary/60 mb-10"
        >
          Un tuteur IA personnel déguisé en jeu d&apos;aventure
        </motion.p>

        {/* World preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="flex flex-wrap justify-center gap-3 sm:gap-4 mb-10"
        >
          {WORLDS_PREVIEW.map((world, i) => (
            <motion.div
              key={world.name}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1 + i * 0.1, type: "spring" }}
              className="flex flex-col items-center gap-1"
            >
              <div
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-xl sm:text-2xl bg-bg-card border border-white/10"
                style={{ boxShadow: `0 0 20px ${world.color}40` }}
              >
                {world.emoji}
              </div>
              <span className="text-xs text-text-secondary">{world.name}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5 }}
        >
          <Link href="/dashboard">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 sm:px-10 py-3 sm:py-4 rounded-2xl text-lg font-bold bg-gradient-to-r from-accent-violet to-accent-cyan text-white glow-violet cursor-pointer"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Commencer l&apos;aventure →
            </motion.button>
          </Link>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="mt-6 text-xs text-text-secondary/40"
        >
          Programme de 4ème • Propulsé par l&apos;IA
        </motion.p>
      </motion.div>
    </div>
  );
}
