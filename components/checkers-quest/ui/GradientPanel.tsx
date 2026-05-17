"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function GradientPanel({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 26, delay }}
      className={`relative overflow-hidden rounded-3xl border border-white/15 bg-white/10 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.35)] backdrop-blur-xl ${className}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-fuchsia-400/25 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-amber-300/20 blur-3xl"
      />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
