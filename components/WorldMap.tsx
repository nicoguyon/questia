"use client";

import { motion } from "framer-motion";
import { WORLDS, World } from "@/lib/curriculum";

interface WorldMapProps {
  completedQuests: string[];
  currentWorld: string;
  onSelectWorld: (worldId: string) => void;
}

function getWorldProgress(world: World, completedQuests: string[]): number {
  if (world.quests.length === 0) return 0;
  const completed = world.quests.filter((q) =>
    completedQuests.includes(q.id)
  ).length;
  return Math.round((completed / world.quests.length) * 100);
}

function isWorldUnlocked(worldIndex: number, completedQuests: string[]): boolean {
  if (worldIndex === 0) return true;
  // Unlock worlds that have quests defined, even if previous world isn't complete
  const world = WORLDS[worldIndex];
  if (world.quests.length > 0) return true;
  const prevWorld = WORLDS[worldIndex - 1];
  if (prevWorld.quests.length === 0) return false;
  const prevCompleted = prevWorld.quests.filter((q) =>
    completedQuests.includes(q.id)
  ).length;
  return prevCompleted >= Math.ceil(prevWorld.quests.length * 0.6);
}

// Node positions on a winding path (alternating left-right)
const NODE_POSITIONS = [
  { x: 50, y: 90 },
  { x: 75, y: 74 },
  { x: 35, y: 58 },
  { x: 70, y: 42 },
  { x: 30, y: 26 },
  { x: 55, y: 10 },
];

function buildPath(): string {
  const pts = NODE_POSITIONS;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const cpY = (prev.y + curr.y) / 2;
    d += ` C ${prev.x} ${cpY}, ${curr.x} ${cpY}, ${curr.x} ${curr.y}`;
  }
  return d;
}

export default function WorldMap({
  completedQuests,
  currentWorld,
  onSelectWorld,
}: WorldMapProps) {
  const pathD = buildPath();

  return (
    <div className="relative w-full max-w-md mx-auto" style={{ aspectRatio: "3/5" }}>
      {/* SVG path connecting nodes */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="pathGrad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#a855f7" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.6" />
          </linearGradient>
        </defs>
        {/* Glow layer */}
        <path
          d={pathD}
          fill="none"
          stroke="url(#pathGrad)"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeOpacity="0.3"
          filter="blur(2px)"
        />
        {/* Main dashed path */}
        <path
          d={pathD}
          fill="none"
          stroke="url(#pathGrad)"
          strokeWidth="0.6"
          strokeDasharray="2 2"
          strokeLinecap="round"
        />
      </svg>

      {/* World nodes */}
      {WORLDS.map((world, index) => {
        const pos = NODE_POSITIONS[index];
        const unlocked = isWorldUnlocked(index, completedQuests);
        const progress = getWorldProgress(world, completedQuests);
        const isCurrent = currentWorld === world.id;
        const isComplete = progress === 100;

        return (
          <motion.button
            key={world.id}
            className="absolute flex flex-col items-center gap-1 -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
            }}
            onClick={() => unlocked && onSelectWorld(world.id)}
            whileHover={unlocked ? { scale: 1.15 } : undefined}
            whileTap={unlocked ? { scale: 0.95 } : undefined}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.12, type: "spring", stiffness: 200 }}
          >
            {/* Outer ring (progress) */}
            <div className="relative">
              <svg width="72" height="72" viewBox="0 0 72 72" className="absolute -inset-0">
                <circle
                  cx="36"
                  cy="36"
                  r="33"
                  fill="none"
                  stroke={unlocked ? world.color : "#333"}
                  strokeWidth="3"
                  strokeOpacity="0.2"
                />
                {progress > 0 && (
                  <motion.circle
                    cx="36"
                    cy="36"
                    r="33"
                    fill="none"
                    stroke={world.color}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 33}`}
                    strokeDashoffset={`${2 * Math.PI * 33 * (1 - progress / 100)}`}
                    transform="rotate(-90 36 36)"
                    initial={{ strokeDashoffset: 2 * Math.PI * 33 }}
                    animate={{
                      strokeDashoffset: 2 * Math.PI * 33 * (1 - progress / 100),
                    }}
                    transition={{ duration: 1, delay: index * 0.12 + 0.3 }}
                  />
                )}
              </svg>

              {/* Node circle */}
              <motion.div
                className={`
                  relative z-10 w-[72px] h-[72px] rounded-full flex items-center justify-center
                  border-2 text-3xl
                  ${unlocked
                    ? `${world.glowClass} border-[${world.color}]/60 bg-bg-card cursor-pointer`
                    : "border-gray-700 bg-bg-primary/80 cursor-not-allowed opacity-40"
                  }
                  ${isCurrent && unlocked ? "node-pulse" : ""}
                `}
                style={{
                  borderColor: unlocked ? `${world.color}99` : undefined,
                  color: unlocked ? world.color : undefined,
                  boxShadow: unlocked
                    ? `0 0 20px ${world.color}66, 0 0 60px ${world.color}1a, inset 0 0 20px ${world.color}0d`
                    : undefined,
                  background: unlocked
                    ? `radial-gradient(circle at 40% 35%, ${world.color}15, #1a1a3e 70%)`
                    : undefined,
                }}
                animate={
                  isCurrent && unlocked
                    ? {
                        boxShadow: [
                          `0 0 15px ${world.color}66, 0 0 40px ${world.color}1a`,
                          `0 0 30px ${world.color}99, 0 0 70px ${world.color}33`,
                          `0 0 15px ${world.color}66, 0 0 40px ${world.color}1a`,
                        ],
                      }
                    : undefined
                }
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              >
                {unlocked ? (
                  <span>{isComplete ? "✅" : world.emoji}</span>
                ) : (
                  <span className="text-2xl">🔒</span>
                )}
              </motion.div>
            </div>

            {/* Label */}
            <div className="text-center mt-1">
              <p
                className={`text-xs font-display font-bold tracking-wide ${
                  unlocked ? "text-text-primary" : "text-gray-600"
                }`}
              >
                {world.name}
              </p>
              {unlocked && (
                <p className="text-[10px] text-text-secondary">
                  {progress}%
                </p>
              )}
            </div>

            {/* Current world indicator */}
            {isCurrent && unlocked && (
              <motion.div
                className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-accent-cyan border border-bg-primary"
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
