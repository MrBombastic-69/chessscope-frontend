"use client";

import { motion } from "framer-motion";

export default function DashboardHeader({ username }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-8"
    >
      <p className="uppercase tracking-[0.3em] text-sm text-indigo-400 mb-3">
        Chess Analytics Report
      </p>

      <h1 className="text-4xl md:text-5xl font-bold">
        {username}
      </h1>

      <p className="mt-3 text-zinc-400 text-lg">
        Premium performance breakdown from Chess.com match history.
      </p>
    </motion.div>
  );
}