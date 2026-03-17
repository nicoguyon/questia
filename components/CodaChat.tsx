"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import katex from "katex";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface CodaChatProps {
  initialContext?: string;
  initialMessage?: string;
}

function renderWithLatex(text: string): string {
  // Replace $$...$$ (display math) first, then $...$ (inline math)
  return text
    .replace(/\$\$([\s\S]*?)\$\$/g, (_, tex) => {
      try {
        return katex.renderToString(tex.trim(), {
          displayMode: true,
          throwOnError: false,
        });
      } catch {
        return `$$${tex}$$`;
      }
    })
    .replace(/(?<!\$)\$(?!\$)(.*?)\$/g, (_, tex) => {
      try {
        return katex.renderToString(tex.trim(), {
          displayMode: false,
          throwOnError: false,
        });
      } catch {
        return `$${tex}$`;
      }
    });
}

const DEFAULT_MESSAGE =
  "Hey ! \u{1F44B} Je suis Coda, ton guide dans QuestIA. Pose-moi n'importe quelle question, je suis l\u00E0 pour t'aider \u00E0 comprendre \u2014 mais je ne te donnerai pas la r\u00E9ponse directement \u{1F60F}";

export default function CodaChat({
  initialContext,
  initialMessage,
}: CodaChatProps) {
  const greeting = initialMessage ?? DEFAULT_MESSAGE;

  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: greeting },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMessage: Message = { role: "user", content: trimmed };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          context: initialContext,
        }),
      });

      if (!res.ok) throw new Error("API error");
      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Oups, j'ai eu un bug \u{1F635} Retente dans quelques secondes !",
        },
      ]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }

  return (
    <div className="flex flex-col h-full max-h-[100dvh] bg-[var(--color-bg-primary)]">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-[var(--color-bg-secondary)] border-b border-[var(--color-accent-violet)]/20">
        <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-[var(--color-bg-card)] glow-violet text-xl">
          <span role="img" aria-label="Coda">
            {"\u{1F916}"}
          </span>
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[var(--color-accent-green)] border-2 border-[var(--color-bg-secondary)]" />
        </div>
        <div>
          <h2 className="font-display font-bold text-[var(--color-text-primary)] text-sm leading-tight">
            Coda
          </h2>
          <p className="text-[var(--color-text-secondary)] text-xs">
            Tuteur IA &middot; En ligne
          </p>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-3 scroll-ios"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className={`flex items-end gap-2 ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {/* Coda avatar */}
              {msg.role === "assistant" && (
                <div className="flex-shrink-0 flex items-center justify-center w-7 h-7 rounded-full bg-[var(--color-bg-card)] border border-[var(--color-accent-violet)]/30 text-sm mb-0.5">
                  {"\u{1F916}"}
                </div>
              )}

              {/* Bubble */}
              <div
                className={`max-w-[80%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-[var(--color-accent-violet)] text-white rounded-br-md"
                    : "bg-[var(--color-bg-card)] text-[var(--color-text-primary)] border border-[var(--color-accent-violet)]/10 rounded-bl-md"
                }`}
              >
                <span
                  dangerouslySetInnerHTML={{
                    __html: renderWithLatex(msg.content),
                  }}
                />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-end gap-2"
          >
            <div className="flex items-center justify-center w-7 h-7 rounded-full bg-[var(--color-bg-card)] border border-[var(--color-accent-violet)]/30 text-sm">
              {"\u{1F916}"}
            </div>
            <div className="bg-[var(--color-bg-card)] border border-[var(--color-accent-violet)]/10 rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1.5">
              {[0, 1, 2].map((dot) => (
                <motion.span
                  key={dot}
                  className="w-2 h-2 rounded-full bg-[var(--color-accent-violet)]"
                  animate={{ y: [0, -6, 0] }}
                  transition={{
                    duration: 0.6,
                    repeat: Infinity,
                    delay: dot * 0.15,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Input bar */}
      <form
        onSubmit={handleSend}
        className="flex items-center gap-2 px-4 py-3 pb-4 sm:pb-3 bg-[var(--color-bg-secondary)] border-t border-[var(--color-accent-violet)]/20 safe-bottom"
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Pose ta question..."
          disabled={isLoading}
          className="flex-1 bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] rounded-xl px-4 py-2.5 text-base sm:text-sm border border-[var(--color-accent-violet)]/30 focus:border-[var(--color-accent-violet)] focus:outline-none focus:ring-1 focus:ring-[var(--color-accent-violet)]/40 transition-colors disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="flex items-center justify-center w-10 h-10 rounded-xl bg-[var(--color-accent-violet)] text-white transition-all hover:brightness-110 active:scale-95 disabled:opacity-40 disabled:hover:brightness-100 disabled:active:scale-100 glow-violet"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-5 h-5"
          >
            <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
          </svg>
        </button>
      </form>
    </div>
  );
}
