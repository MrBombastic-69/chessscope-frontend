"use client";

import { motion } from "framer-motion";
import UsernameForm from "./UsernameForm";

export default function HeroSection() {
  return (
    <section className="relative flex min-h-screen items-center justify-center px-6 py-16">
      
      {/* Background Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#1e293b,transparent_40%),radial-gradient(circle_at_bottom_left,#312e81,transparent_35%)]" />

      <motion.div
        initial={{ opacity: 0, y: 35 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 w-full max-w-4xl rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-8 md:p-14 shadow-2xl"
      >
        <p className="text-sm uppercase tracking-[0.3em] text-indigo-400 mb-4">
          Premium Chess Analytics
        </p>

        <h1 className="text-4xl md:text-6xl font-bold leading-tight">
          Understand Your Chess Like a{" "}
          <span className="text-indigo-400">Grandmaster</span>
        </h1>

        <p className="mt-6 text-zinc-300 text-lg max-w-2xl leading-relaxed">
          Discover win patterns, performance by color, country matchups,
          playtime insights, and hidden weaknesses from your Chess.com games.
        </p>

        <div className="mt-10">
          <UsernameForm />
        </div>
      </motion.div>
    </section>
  );
}