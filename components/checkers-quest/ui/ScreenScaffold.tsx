"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function ScreenScaffold({
  title,
  subtitle,
  onBack,
  children,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-[100dvh] flex-col px-4 pb-10 pt-6 sm:px-6">
      <header className="mx-auto flex w-full max-w-md items-center gap-3">
        {onBack ? (
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onBack}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-lg text-white ring-1 ring-white/20 backdrop-blur-md"
            aria-label="Back"
          >
            ←
          </motion.button>
        ) : (
          <div className="h-11 w-11 shrink-0" aria-hidden />
        )}
        <div className="min-w-0 flex-1 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/60">
            Checkers Quest
          </p>
          <h1 className="truncate text-lg font-bold text-white sm:text-xl">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-0.5 text-xs text-white/70 sm:text-sm">{subtitle}</p>
          ) : null}
        </div>
        <div className="h-11 w-11 shrink-0" aria-hidden />
      </header>
      <div className="mx-auto mt-6 w-full max-w-md flex-1">{children}</div>
    </div>
  );
}
