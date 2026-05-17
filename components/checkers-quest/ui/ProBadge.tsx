"use client";

import { motion } from "framer-motion";

export function ProBadge({ className = "" }: { className?: string }) {
  return (
    <motion.span
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`inline-flex items-center rounded-full bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-amber-950 shadow-md ring-2 ring-white/40 ${className}`}
    >
      Pro
    </motion.span>
  );
}
