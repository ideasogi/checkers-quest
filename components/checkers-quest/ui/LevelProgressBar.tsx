"use client";

import { motion } from "framer-motion";

export function LevelProgressBar({
  progress,
  className = "",
}: {
  progress: number;
  className?: string;
}) {
  const pct = Math.min(100, Math.max(0, progress));

  return (
    <motion.div
      className={`h-3 w-full overflow-hidden rounded-full bg-white/10 ring-1 ring-white/15 ${className}`}
      layout
    >
      <motion.div
        className="h-full rounded-full bg-gradient-to-r from-fuchsia-400 to-amber-300"
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={{ type: "spring", stiffness: 120, damping: 18 }}
      />
    </motion.div>
  );
}
