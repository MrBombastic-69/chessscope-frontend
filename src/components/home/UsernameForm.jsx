"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function UsernameForm() {
  const [username, setUsername] = useState("");
  const router = useRouter();

  const handleSubmit = () => {
    if (!username.trim()) return;

    router.push(`/loading?user=${username}`);
  };

  return (
    <div className="flex flex-col md:flex-row gap-4">
      <input
        type="text"
        placeholder="Enter Chess.com username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        className="flex-1 rounded-xl border border-white/10 bg-black/30 px-5 py-4 text-white outline-none focus:border-indigo-400 transition"
      />

      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={handleSubmit}
        className="rounded-xl bg-indigo-500 px-8 py-4 font-semibold hover:bg-indigo-400 transition"
      >
        Analyze
      </motion.button>
    </div>
  );
}