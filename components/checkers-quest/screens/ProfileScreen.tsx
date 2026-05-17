"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { getHeroById } from "../constants/heroes";
import type { QuestPersisted } from "../hooks/useLocalQuestState";
import { xpProgressFromXp } from "../progression/xp";
import { GradientPanel } from "../ui/GradientPanel";
import { LevelProgressBar } from "../ui/LevelProgressBar";
import { Modal } from "../ui/Modal";
import { PrimaryButton } from "../ui/PrimaryButton";
import { ScreenScaffold } from "../ui/ScreenScaffold";

export function ProfileScreen({
  data,
  onBack,
  onUpgradeFake,
}: {
  data: QuestPersisted;
  onBack: () => void;
  onUpgradeFake: () => void;
}) {
  const [premiumOpen, setPremiumOpen] = useState(false);
  const hero = getHeroById(data.selectedHeroId);
  const barProgress = xpProgressFromXp(data.xpPoints);

  return (
    <>
      <ScreenScaffold title="Профиль" subtitle="Твой прогресс и герой" onBack={onBack}>
        <motion.div
          className="space-y-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <GradientPanel>
            <motion.div
              className="flex items-center justify-between gap-3"
              layout
            >
              <motion.div>
                <p className="text-xs uppercase tracking-wide text-white/60">
                  Уровень {data.level}
                </p>
                <p className="mt-1 text-sm text-white/80">
                  {barProgress} / 100 XP до следующего
                </p>
              </motion.div>
              <motion.p
                key={barProgress}
                className="text-lg font-bold text-fuchsia-200"
                initial={{ scale: 1.2 }}
                animate={{ scale: 1 }}
              >
                {barProgress}%
              </motion.p>
            </motion.div>
            <LevelProgressBar progress={barProgress} className="mt-3" />
          </GradientPanel>

          <GradientPanel delay={0.05}>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                <p className="text-xs uppercase tracking-wide text-white/55">Победы</p>
                <p className="mt-1 text-2xl font-black text-emerald-200">{data.wins}</p>
              </div>
              <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                <p className="text-xs uppercase tracking-wide text-white/55">Поражения</p>
                <p className="mt-1 text-2xl font-black text-rose-200">{data.losses}</p>
              </div>
            </div>
          </GradientPanel>

          <GradientPanel delay={0.05}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-white/55">Золото</p>
                <p className="mt-1 text-2xl font-bold text-amber-200">{data.gold}</p>
              </div>
              <motion.div className="text-right">
                <p className="text-xs uppercase tracking-wide text-white/55">Всего XP</p>
                <p className="mt-1 text-2xl font-bold text-sky-200">{data.xpPoints}</p>
              </motion.div>
            </div>
          </GradientPanel>

          <GradientPanel delay={0.1}>
            <p className="text-xs uppercase tracking-wide text-white/55">Текущий герой</p>
            <div className="mt-2 flex items-center gap-3">
              <motion.div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${hero?.accent ?? "from-amber-300 to-fuchsia-500"} text-2xl shadow-lg`}
                whileHover={{ rotate: [-3, 3, 0] }}
              >
                {hero?.emoji ?? "🦸"}
              </motion.div>
              <motion.div>
                <p className="text-lg font-bold text-white">{hero?.name ?? "Герой"}</p>
                <p className="text-sm text-white/70">{hero?.tagline}</p>
              </motion.div>
            </div>
          </GradientPanel>

          <PrimaryButton onClick={() => setPremiumOpen(true)}>
            Upgrade to Pro
          </PrimaryButton>

          {data.isPro ? (
            <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-amber-200">
              Pro активирован (демо)
            </p>
          ) : null}
        </motion.div>
      </ScreenScaffold>

      <Modal
        open={premiumOpen}
        onClose={() => setPremiumOpen(false)}
        title="Checkers Quest Pro"
        footer={
          <>
            <PrimaryButton
              onClick={() => {
                onUpgradeFake();
                setPremiumOpen(false);
              }}
            >
              Получить Pro — демо
            </PrimaryButton>
            <button
              type="button"
              onClick={() => setPremiumOpen(false)}
              className="text-center text-sm text-white/70 underline-offset-4 hover:text-white hover:underline"
            >
              Может быть позже
            </button>
          </>
        }
      >
        <ul className="list-disc space-y-2 pl-5">
          <li>Герои Dragon Master и Shadow Ninja без размытия</li>
          <li>Наборы эмодзи-эффектов и тропические доски</li>
          <li>Еженедельные испытания и бонусное золото</li>
        </ul>
        <p className="mt-4 rounded-2xl bg-white/5 px-3 py-2 text-xs text-white/65 ring-1 ring-white/10">
          Это демонстрационное окно: оплата не обрабатывается, мы просто показываем,
          как может выглядеть экран подписки.
        </p>
      </Modal>
    </>
  );
}
