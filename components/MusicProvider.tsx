"use client";

import { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Track = "adventure" | "boss" | null;

interface MusicContextType {
  playing: boolean;
  togglePlay: () => void;
  setTrack: (track: Track) => void;
  setIntensity: (level: number) => void;
  playVictory: () => void;
}

const MusicContext = createContext<MusicContextType>({
  playing: false,
  togglePlay: () => {},
  setTrack: () => {},
  setIntensity: () => {},
  playVictory: () => {},
});

export function useMusic() {
  return useContext(MusicContext);
}

export default function MusicProvider({ children }: { children: React.ReactNode }) {
  const [playing, setPlaying] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const bgRef = useRef<HTMLAudioElement | null>(null);
  const bossRef = useRef<HTMLAudioElement | null>(null);
  const victoryRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = useRef<Track>(null);
  const baseVolume = 0.2;

  useEffect(() => {
    bgRef.current = new Audio("/assets/sounds/adventure.mp3");
    bgRef.current.loop = true;
    bgRef.current.volume = baseVolume;

    bossRef.current = new Audio("/assets/sounds/boss.mp3");
    bossRef.current.loop = true;
    bossRef.current.volume = baseVolume;

    victoryRef.current = new Audio("/assets/sounds/victory.mp3");
    victoryRef.current.volume = 0.35;

    const t = setTimeout(() => setShowHint(false), 6000);
    return () => {
      clearTimeout(t);
      bgRef.current?.pause();
      bossRef.current?.pause();
      victoryRef.current?.pause();
    };
  }, []);

  const fadeIn = useCallback((audio: HTMLAudioElement, targetVol: number) => {
    audio.volume = 0;
    audio.play().catch(() => {});
    let step = 0;
    const iv = setInterval(() => {
      step++;
      audio.volume = Math.min((targetVol / 15) * step, targetVol);
      if (step >= 15) clearInterval(iv);
    }, 30);
  }, []);

  const fadeOut = useCallback((audio: HTMLAudioElement): Promise<void> => {
    return new Promise((resolve) => {
      const startVol = audio.volume;
      let step = 0;
      const iv = setInterval(() => {
        step++;
        audio.volume = Math.max(startVol - (startVol / 10) * step, 0);
        if (step >= 10) {
          clearInterval(iv);
          audio.pause();
          audio.playbackRate = 1;
          resolve();
        }
      }, 25);
    });
  }, []);

  const togglePlay = useCallback(async () => {
    if (!playing) {
      setPlaying(true);
      setShowHint(false);
      if (currentTrack.current === "boss" && bossRef.current) {
        fadeIn(bossRef.current, baseVolume);
      } else if (bgRef.current) {
        fadeIn(bgRef.current, baseVolume);
        currentTrack.current = "adventure";
      }
    } else {
      setPlaying(false);
      if (bgRef.current && !bgRef.current.paused) await fadeOut(bgRef.current);
      if (bossRef.current && !bossRef.current.paused) await fadeOut(bossRef.current);
      currentTrack.current = null;
    }
  }, [playing, fadeIn, fadeOut]);

  const setTrack = useCallback(async (track: Track) => {
    if (track === currentTrack.current || !playing) {
      currentTrack.current = track;
      return;
    }

    // Fade out current
    if (currentTrack.current === "adventure" && bgRef.current && !bgRef.current.paused) {
      await fadeOut(bgRef.current);
    }
    if (currentTrack.current === "boss" && bossRef.current && !bossRef.current.paused) {
      await fadeOut(bossRef.current);
    }

    // Fade in new
    if (track === "adventure" && bgRef.current) {
      fadeIn(bgRef.current, baseVolume);
    } else if (track === "boss" && bossRef.current) {
      fadeIn(bossRef.current, baseVolume + 0.05);
    }
    currentTrack.current = track;
  }, [playing, fadeIn, fadeOut]);

  const setIntensity = useCallback((level: number) => {
    const clamped = Math.max(0, Math.min(1, level));
    const audio = currentTrack.current === "boss" ? bossRef.current : bgRef.current;
    if (audio && playing) {
      audio.volume = Math.min(baseVolume + clamped * 0.25, 0.6);
      audio.playbackRate = 1 + clamped * 0.15;
    }
  }, [playing]);

  const playVictory = useCallback(() => {
    if (!playing) return;
    // Lower bg
    if (bgRef.current) bgRef.current.volume = 0.05;
    if (bossRef.current) bossRef.current.volume = 0.05;
    if (victoryRef.current) {
      victoryRef.current.currentTime = 0;
      victoryRef.current.play().catch(() => {});
      victoryRef.current.onended = () => {
        const audio = currentTrack.current === "boss" ? bossRef.current : bgRef.current;
        if (audio) audio.volume = baseVolume;
      };
    }
  }, [playing]);

  return (
    <MusicContext.Provider value={{ playing, togglePlay, setTrack, setIntensity, playVictory }}>
      {children}

      {/* Floating music button */}
      <div className="fixed bottom-20 sm:bottom-4 right-3 sm:right-4 z-50 flex items-center gap-2">
        <AnimatePresence>
          {showHint && (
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
    </MusicContext.Provider>
  );
}
