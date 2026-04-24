"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

const loadingTexts = [
  "Fetching game archives...",
  "Reading opening choices...",
  "Calculating country stats...",
  "Measuring win patterns...",
  "Building dashboard...",
];

const chessFacts = [
  "The word checkmate comes from the Persian phrase shah mat, meaning the king is helpless.",
  "A knight always switches square color after every legal move.",
  "There are more possible chess games than estimated atoms in the observable universe.",
  "The queen was once a much weaker piece before modern chess rules made it powerful.",
  "Castling is the only move where two pieces move at the same time.",
  "A pawn can promote to a queen, rook, bishop, or knight.",
  "The longest official chess game lasted 269 moves.",
  "The fifty-move rule can declare a draw when no pawn move or capture happens for 50 moves.",
  "The bishop was represented as an elephant in older versions of chess.",
  "The first move 1. e4 is one of the oldest and most played openings in chess history.",
];

function isComplete(data) {
  const currentStatus =
    (data?.status || "").toLowerCase();

  return (
    currentStatus.includes("finished") ||
    currentStatus.includes("complete") ||
    currentStatus.includes("done") ||
    Number(data?.progress) >= 100
  );
}

export default function AnalysisLoading({ username }) {
  const router = useRouter();
  const safeUsername = useMemo(
    () => username.trim(),
    [username]
  );

  const [progress, setProgress] = useState(8);
  const [statusText, setStatusText] = useState(
    "Initializing..."
  );
  const [step, setStep] = useState(0);
  const [factIndex, setFactIndex] = useState(() =>
    Math.floor(Math.random() * chessFacts.length)
  );
  const [error, setError] = useState("");

  useEffect(() => {
    if (!safeUsername) return;

    const startAnalysis = async () => {
      try {
        setError("");

        await fetch(
          `/api/analyze/${encodeURIComponent(safeUsername)}`,
          { cache: "no-store" }
        );
      } catch (err) {
        console.error(err);
        setError("Could not start analysis yet.");
      }
    };

    startAnalysis();
  }, [safeUsername]);

  useEffect(() => {
    if (!safeUsername) return;

    const factTimer = setInterval(() => {
      setFactIndex((current) =>
        (current + 1) % chessFacts.length
      );
    }, 4200);

    return () => clearInterval(factTimer);
  }, [safeUsername]);

  useEffect(() => {
    if (!safeUsername) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(
          `/api/status/${encodeURIComponent(safeUsername)}`,
          {
            cache: "no-store",
          }
        );

        if (!res.ok) {
          throw new Error("Failed to read status");
        }

        const data = await res.json();

        setStep((current) => {
          const next = (current + 1) % loadingTexts.length;
          setStatusText(loadingTexts[next]);
          return next;
        });

        setProgress((current) => {
          const serverProgress = Number(data?.progress);

          if (Number.isFinite(serverProgress)) {
            return Math.min(
              Math.max(serverProgress, current),
              100
            );
          }

          return Math.min(current + 8, 92);
        });

        if (isComplete(data)) {
          clearInterval(interval);

          setProgress(100);
          setStatusText("Analysis complete.");

          setTimeout(() => {
            router.push(
              `/dashboard/${encodeURIComponent(safeUsername)}`
            );
          }, 800);
        }
      } catch (err) {
        console.error(err);
        setError(
          "Still waiting for the analysis server..."
        );
      }
    }, 2200);

    return () => clearInterval(interval);
  }, [router, safeUsername]);

  if (!safeUsername) {
    return (
      <main className="min-h-screen bg-[#0a0a0f] text-white flex items-center justify-center px-6">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center">
          <h1 className="text-3xl font-bold">
            No username provided
          </h1>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="mt-6 rounded-xl bg-indigo-500 px-6 py-3 font-semibold hover:bg-indigo-400 transition"
          >
            Go back
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-white flex items-center justify-center px-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#1e293b,transparent_40%),radial-gradient(circle_at_bottom_left,#312e81,transparent_35%)]" />

      <motion.div
        initial={{ opacity: 0, y: 35 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-2xl rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-8 md:p-12"
      >
        <div className="flex justify-center mb-6">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{
              repeat: Infinity,
              duration: 5,
              ease: "linear",
            }}
            className="flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-black/30 text-3xl font-bold text-indigo-300"
          >
            N
          </motion.div>
        </div>

        <h1 className="text-3xl md:text-4xl font-bold text-center">
          Analyzing {safeUsername}
        </h1>

        <p className="text-zinc-400 text-center mt-3">
          Live engine processing your Chess.com profile
        </p>

        <div className="mt-8">
          <div className="h-3 rounded-full bg-white/10 overflow-hidden">
            <motion.div
              className="h-full bg-indigo-500"
              animate={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-3 flex justify-between gap-4 text-sm text-zinc-400">
            <span>{statusText}</span>
            <span>{Math.round(progress)}%</span>
          </div>
        </div>

        <motion.div
          key={factIndex}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 rounded-2xl border border-white/10 bg-black/25 p-5"
        >
          <p className="text-xs uppercase tracking-[0.25em] text-indigo-300">
            Chess Fact
          </p>
          <p className="mt-3 leading-relaxed text-zinc-300">
            {chessFacts[factIndex]}
          </p>
        </motion.div>

        {error && (
          <p className="mt-5 text-center text-sm text-amber-300">
            {error}
          </p>
        )}
      </motion.div>
    </main>
  );
}
