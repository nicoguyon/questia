import type { Metadata, Viewport } from "next";
import "katex/dist/katex.min.css";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import MusicProvider from "@/components/MusicProvider";

export const metadata: Metadata = {
  title: "QuestIA — Apprends en jouant",
  description: "Tuteur IA personnel déguisé en jeu d'aventure",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "QuestIA",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a0a1a",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className="dark">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-[100dvh] bg-bg-primary antialiased">
        <MusicProvider>
          {children}
          <BottomNav />
        </MusicProvider>
      </body>
    </html>
  );
}
