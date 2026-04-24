"use client";

import { motion } from "framer-motion";

export default function StatCard({ label, value }) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-5"
    >
      <p className="text-sm text-zinc-400">{label}</p>
      <h3 className="text-2xl font-bold mt-2">{value}</h3>
    </motion.div>
  );
}