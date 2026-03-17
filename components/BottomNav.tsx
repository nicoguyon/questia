"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Carte", emoji: "🗺️" },
  { href: "/arena", label: "Arena", emoji: "⚡" },
  { href: "/chat", label: "Coda", emoji: "🤖" },
  { href: "/profile", label: "Profil", emoji: "👤" },
];

export default function BottomNav() {
  const pathname = usePathname();

  // Hide on quest pages, landing, and chat (has its own input bar)
  if (
    pathname === "/" ||
    pathname.startsWith("/quest/") ||
    pathname === "/chat"
  ) {
    return null;
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-bg-secondary/95 backdrop-blur-xl border-t border-white/5 safe-bottom sm:hidden">
      <div className="flex items-center justify-around px-2 py-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} className="flex-1">
              <motion.div
                whileTap={{ scale: 0.9 }}
                className={`flex flex-col items-center py-2 px-1 rounded-xl transition-colors ${
                  isActive
                    ? "text-accent-violet"
                    : "text-text-secondary"
                }`}
              >
                <span className={`text-xl ${isActive ? "" : "opacity-60"}`}>
                  {item.emoji}
                </span>
                <span
                  className={`text-[10px] mt-0.5 font-medium ${
                    isActive ? "text-accent-violet" : "text-text-secondary/60"
                  }`}
                >
                  {item.label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="bottomNavIndicator"
                    className="w-5 h-0.5 bg-accent-violet rounded-full mt-0.5"
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
