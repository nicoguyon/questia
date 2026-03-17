"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Track = "adventure" | "boss" | "victory" | null;

interface MusicPlayerProps {
  track?: Track;
  intensity?: number; // 0 to 1, for countdown urgency
}

export default function MusicPlayer({ track = "adventure", intensity = 0 }: MusicPlayerProps) {
  const [muted, setMuted] = useState(true); // Start muted, user opts in
  const [playing, setPlaying] = useState(false);
  const [showTooltip, setShowTooltip] = useState(true);
  const bgRef = useRef<HTMLAudioElement | null>(null);
  const bossRef = useRef<HTMLAudioElement | null>(null);
  const victoryRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = useRef<Track>(null);
  const baseVolume = 0.25;

  // Initialize audio elements
  useEffect(() => {
    bgRef.current = new Audio("/assets/sounds/adventure.mp3");
    bgRef.current.loop = true;
    bgRef.current.volume = baseVolume;

    bossRef.current = new Audio("/assets/sounds/boss.mp3");
    bossRef.current.loop = true;
    bossRef.current.volume = baseVolume;

    victoryRef.current = new Audio("/assets/sounds/victory.mp3");
    victoryRef.current.volume = 0.4;

    // Hide tooltip after 5s
    const t = setTimeout(() => setShowTooltip(false), 5000);

    return () => {
      clearTimeout(t);
      bgRef.current?.pause();
      bossRef.current?.pause();
      victoryRef.current?.pause();
    };
  }, []);

  // Handle intensity changes (timer urgency)
  useEffect(() => {
    const clamped = Math.max(0, Math.min(1, intensity));
    const audio = currentTrack.current === "boss" ? bossRef.current : bgRef.current;
    if (audio && !muted && playing) {
      audio.volume = Math.min(baseVolume + clamped * 0.35, 0.8);
      audio.playbackRate = 1 + clamped * 0.2;
    }
  }, [intensity, muted, playing]);

  const fadeOut = useCallback((audio: HTMLAudioElement): Promise<void> => {
    return new Promise((resolve) => {
      const startVol = audio.volume;
      let step = 0;
      const interval = setInterval(() => {
        step++;
        audio.volume = Math.max(startVol - (startVol / 12) * step, 0);
        if (step >= 12) {
          clearInterval(interval);
          audio.pause();
          audio.playbackRate = 1;
          resolve();
        }
      }, 25);
    });
  }, []);

  const fadeIn = useCallback((audio: HTMLAudioElement, targetVol: number) => {
    audio.volume = 0;
    audio.play().catch(() => {});
    let step = 0;
    const interval = setInterval(() => {
      step++;
      audio.volume = Math.min((targetVol / 15) * step, targetVol);
      if (step >= 15) clearInterval(interval);
    }, 30);
  }, []);

  // Handle track changes
  useEffect(() => {
    if (muted || !playing) return;

    const switchTrack = async () => {
      if (track === currentTrack.current) return;

      // Fade out current
      if (currentTrack.current === "adventure" && bgRef.current) {
        await fadeOut(bgRef.current);
      } else if (currentTrack.current === "boss" && bossRef.current) {
        await fadeOut(bossRef.current);
      }

      // Play new track
      if (track === "adventure" && bgRef.current) {
        fadeIn(bgRef.current, baseVolume);
      } else if (track === "boss" && bossRef.current) {
        fadeIn(bossRef.current, baseVolume + 0.1);
      } else if (track === "victory" && victoryRef.current) {
        // Lower current music
        if (bgRef.current) bgRef.current.volume = 0.08;
        if (bossRef.current) bossRef.current.volume = 0.08;
        victoryRef.current.currentTime = 0;
        victoryRef.current.play().catch(() => {});
      }

      currentTrack.current = track;
    };

    switchTrack();
  }, [track, muted, playing, fadeOut, fadeIn]);

  const togglePlay = async () => {
    if (!playing && muted) {
      // First play: unmute and start
      setMuted(false);
      setPlaying(true);
      setShowTooltip(false);

      if (track === "boss" && bossRef.current) {
        fadeIn(bossRef.current, baseVolume + 0.1);
        currentTrack.current = "boss";
      } else if (bgRef.current) {
        fadeIn(bgRef.current, baseVolume);
        currentTrack.current = "adventure";
      }
      return;
    }

    if (playing) {
      // Pause
      setPlaying(false);
      if (bgRef.current && !bgRef.current.paused) await fadeOut(bgRef.current);
      if (bossRef.current && !bossRef.current.paused) await fadeOut(bossRef.current);
      currentTrack.current = null;
    } else {
      // Resume
      setPlaying(true);
      if (track === "boss" && bossRef.current) {
        fadeIn(bossRef.current, baseVolume + 0.1);
        currentTrack.current = "boss";
      } else if (bgRef.current) {
        fadeIn(bgRef.current, baseVolume);
        currentTrack.current = "adventure";
      }
    }
  };

  return (
    <div className="fixed bottom-20 sm:bottom-4 right-3 sm:right-4 z-50 flex items-center gap-2">
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="bg-bg-card border border-white/10 rounded-lg px-3 py-1.5 text-xs text-text-secondary"
          >
            🎵 Active la musique !
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={togglePlay}
        className={`w-10 h-10 rounded-full flex items-center justify-center text-lg cursor-pointer transition-all ${
          playing
            ? "bg-accent-violet/20 border-2 border-accent-violet glow-violet"
            : "bg-bg-card border border-white/10 hover:border-white/30"
        }`}
      >
        {playing ? "🔊" : "🔇"}
      </motion.button>
    </div>
  );
}
