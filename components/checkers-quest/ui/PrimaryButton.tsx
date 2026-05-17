"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";

const variantClasses: Record<
  Variant,
  string
> = {
  primary:
    "bg-gradient-to-r from-fuchsia-500 via-orange-400 to-amber-300 text-white shadow-[0_10px_30px_rgba(244,114,182,0.35)]",
  secondary:
    "bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-md hover:bg-white/20",
  ghost: "bg-transparent text-white/90 hover:bg-white/10",
};

export function PrimaryButton({
  children,
  className = "",
  variant = "primary",
  type = "button",
  ...props
}: HTMLMotionProps<"button"> & {
  children: ReactNode;
  variant?: Variant;
}) {
  return (
    <motion.button
      type={type}
      whileHover={{ scale: 1.02, y: -1 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-base font-semibold tracking-tight shadow-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:min-w-[200px] ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
