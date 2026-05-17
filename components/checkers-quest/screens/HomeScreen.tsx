"use client";

import { motion } from "framer-motion";
import { PrimaryButton } from "../ui/PrimaryButton";
import { GradientPanel } from "../ui/GradientPanel";
import type { QuestPersisted } from "../hooks/useLocalQuestState";
import { xpProgressFromXp } from "../progression/xp";
import { LevelProgressBar } from "../ui/LevelProgressBar";

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
  },
};

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 },
};

export function HomeScreen({
  data,
  onPlayAI,
  onFindMatch,
  onShop,
  onMyHero,
  onProfile,
}: {
  data: QuestPersisted;
  onPlayAI: () => void;
  onFindMatch: () => void;
  onShop: () => void;
  onMyHero: () => void;
  onProfile: () => void;
}) {
  const greeting =
    data.accountKind === "guest" ? "Привет, герой!" : "С возвращением!";
  const xpBar = xpProgressFromXp(data.xpPoints);

  return (
    <div className="flex min-h-[100dvh] flex-col px-4 pb-10 pt-8 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-white/60">
            Checkers Quest
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
            {greeting}
          </h1>
          <p className="mt-2 text-sm text-white/75">
            Выбери режим и отправляйся в яркое приключение.
          </p>
        </motion.div>

        <GradientPanel className="mt-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-white/55">
                Сокровища
              </p>
              <p className="text-2xl font-bold text-amber-200">
                {data.gold}{" "}
                <span className="text-base font-semibold text-white/80">
                  золота
                </span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-wide text-white/55">
                Уровень
              </p>
              <p className="text-2xl font-bold text-fuchsia-200">{data.level}</p>
            </div>
          </div>
          <div className="mt-4">
            <p className="mb-1.5 text-xs text-white/55">
              До уровня {data.level + 1}: {xpBar}/100 XP
            </p>
            <LevelProgressBar progress={xpBar} />
          </div>
        </GradientPanel>

        <motion.div
          className="mt-6 grid grid-cols-1 gap-3"
          variants={container}
          initial="hidden"
          animate="show"
        >
          <motion.div variants={item}>
            <PrimaryButton
              className="w-full !min-w-0 justify-between px-5 sm:justify-center"
              onClick={onPlayAI}
            >
              <span className="text-lg" aria-hidden>
                🤖
              </span>
              Играть против ИИ
            </PrimaryButton>
          </motion.div>
          <motion.div variants={item}>
            <PrimaryButton
              variant="secondary"
              className="w-full !min-w-0 justify-between px-5 sm:justify-center"
              onClick={onFindMatch}
            >
              <span className="text-lg" aria-hidden>
                🌐
              </span>
              Найти соперника
            </PrimaryButton>
          </motion.div>
          <motion.div variants={item}>
            <PrimaryButton
              variant="secondary"
              className="w-full !min-w-0 justify-between px-5 sm:justify-center"
              onClick={onShop}
            >
              <span className="text-lg" aria-hidden>
                🛒
              </span>
              Магазин
            </PrimaryButton>
          </motion.div>
          <motion.div variants={item}>
            <PrimaryButton
              variant="secondary"
              className="w-full !min-w-0 justify-between px-5 sm:justify-center"
              onClick={onMyHero}
            >
              <span className="text-lg" aria-hidden>
                🦸
              </span>
              Мой герой
            </PrimaryButton>
          </motion.div>
          <motion.div variants={item}>
            <PrimaryButton
              variant="ghost"
              className="w-full !min-w-0 justify-between px-5 ring-1 ring-white/20 sm:justify-center"
              onClick={onProfile}
            >
              <span className="text-lg" aria-hidden>
                ⭐
              </span>
              Профиль
            </PrimaryButton>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
