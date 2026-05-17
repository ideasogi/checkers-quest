"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { PrimaryButton } from "../ui/PrimaryButton";
import { GradientPanel } from "../ui/GradientPanel";

export function OnboardingScreen({
  onGuest,
  onCreateAccount,
}: {
  onGuest: () => void;
  onCreateAccount: (name: string) => void;
}) {
  const [step, setStep] = useState<"main" | "register">("main");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleRegister = () => {
    if (name.trim().length < 2) {
      setError("Имя должно быть минимум 2 символа");
      return;
    }
    if (password.length < 4) {
      setError("Пароль минимум 4 символа");
      return;
    }
    onCreateAccount(name.trim());
  };

  return (
    <div className="flex min-h-[100dvh] flex-col justify-between px-4 pb-10 pt-10 sm:px-6">
      <div className="mx-auto flex w-full max-w-md flex-col items-center text-center">
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 20 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.28em] text-white/75 ring-1 ring-white/20"
        >
          <span aria-hidden>✨</span>
          Checkers Quest
        </motion.div>
        <motion.h1
          className="text-balance bg-gradient-to-r from-amber-200 via-fuchsia-200 to-sky-200 bg-clip-text text-4xl font-black tracking-tight text-transparent sm:text-5xl"
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.05, type: "spring", stiffness: 240, damping: 22 }}
        >
          {step === "main" ? "Добро пожаловать в Checkers Quest!": "Создать аккаунт"}
        </motion.h1>
        {step === "main" && (
          <motion.p
            className="mt-4 max-w-sm text-pretty text-base text-white/80 sm:text-lg"
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.12 }}
          >
            Выбери героя, зарабатывай золото и XP, открывай крутые стили и покоряй рейтинг!
          </motion.p>
        )}
      </div>

      <GradientPanel className="mx-auto mt-8 w-full max-w-md" delay={0.15}>
        {step === "main" ? (
          <>
            <p className="text-center text-sm font-medium text-white/85">
              Готов начать? Создай аккаунт чтобы сохранить прогресс, или играй сразу как гость.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <PrimaryButton
                variant="primary"
                className="sm:!min-w-0 sm:flex-1"
                onClick={onGuest}
              >
                Играть как гость
              </PrimaryButton>
              <PrimaryButton
                variant="secondary"
                className="sm:!min-w-0 sm:flex-1"
                onClick={() => setStep("register")}
              >
                Создать аккаунт
              </PrimaryButton>
            </div>
          </>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-3"
          >
            <div>
              <label className="mb-1 block text-xs font-semibold text-white/70">
                Никнейм
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => { setName(e.target.value); setError(""); }}
                placeholder="Твоё имя героя"
                className="w-full rounded-xl bg-white/10 px-4 py-3 text-sm text-white placeholder-white/40 outline-none ring-1 ring-white/20 focus:ring-fuchsia-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-white/70">
                Пароль
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                placeholder="Минимум 4 символа"
                className="w-full rounded-xl bg-white/10 px-4 py-3 text-sm text-white placeholder-white/40 outline-none ring-1 ring-white/20 focus:ring-fuchsia-400"
              />
            </div>
            {error && (
              <p className="text-xs text-red-400">{error}</p>
            )}
            <PrimaryButton variant="primary" onClick={handleRegister}>
              Готово 🎉
            </PrimaryButton>
            <PrimaryButton
              variant="ghost"
              onClick={() => { setStep("main"); setError(""); }}
            >
              ← Назад
            </PrimaryButton>
          </motion.div>
        )}
        <p className="mt-4 text-center text-xs text-white/55">
           Скоро появятся правила игры — пока что изучай меню и настраивай своего героя.
        </p>
      </GradientPanel>

      <motion.p
        className="mx-auto mt-8 max-w-md text-center text-xs text-white/45"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
      >
        Совет: родители могут перейти на Pro для дополнительных героев и стилей.
      </motion.p>
    </div>
  );
}