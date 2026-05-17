"use client";

import { motion } from "framer-motion";
import { HEROES } from "../constants/heroes";
import type { QuestPersisted } from "../hooks/useLocalQuestState";
import { canSelectHero, isHeroUnlocked } from "../progression/heroes";
import type { HeroId } from "../types";
import { GradientPanel } from "../ui/GradientPanel";
import { PrimaryButton } from "../ui/PrimaryButton";
import { ProBadge } from "../ui/ProBadge";
import { ScreenScaffold } from "../ui/ScreenScaffold";

export function HeroSelectionScreen({
  data,
  onSelect,
  onBack,
  onOpenShop,
}: {
  data: QuestPersisted;
  onSelect: (id: HeroId) => void;
  onBack: () => void;
  onOpenShop: () => void;
}) {
  return (
    <ScreenScaffold
      title="Мой герой"
      subtitle="Выбери героя для ближайших матчей"
      onBack={onBack}
    >
      <div className="flex flex-col gap-4">
        {HEROES.map((hero, index) => {
          const unlocked = isHeroUnlocked(hero.id, data);
          const selectable = canSelectHero(hero.id, data);
          const proLocked = hero.proOnly && !data.isPro;
          const shopLocked = !hero.proOnly && !unlocked;
          const selected = selectable && hero.id === data.selectedHeroId;

          return (
            <motion.div
              key={hero.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <GradientPanel
                className={`p-0 ${proLocked || shopLocked ? "opacity-95" : ""}`}
                delay={0}
              >
                <motion.div
                  className={`relative flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between ${
                    proLocked || shopLocked ? "select-none" : ""
                  }`}
                >
                  <div
                    className={`flex items-start gap-4 ${
                      proLocked ? "blur-sm" : ""
                    }`}
                  >
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${hero.accent} text-2xl shadow-lg`}
                    >
                      {hero.emoji}
                    </div>
                    <div>
                      <p className="text-lg font-bold text-white">{hero.name}</p>
                      <p className="text-sm text-white/70">{hero.tagline}</p>
                    </div>
                  </div>

                  {proLocked ? (
                    <motion.div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div className="flex flex-col items-center gap-2 rounded-2xl bg-slate-950/55 px-4 py-3 ring-1 ring-white/25 backdrop-blur-md">
                        <ProBadge />
                        <p className="text-xs font-semibold text-white/90">
                          Доступно в Pro
                        </p>
                      </div>
                    </motion.div>
                  ) : shopLocked ? (
                    <div className="flex flex-col items-stretch gap-2 sm:items-end">
                      <p className="text-center text-xs text-white/60 sm:text-right">
                        Купи в магазине за {hero.price} золота
                      </p>
                      <PrimaryButton
                        variant="secondary"
                        className="!min-w-[140px] !py-2.5 text-sm"
                        onClick={onOpenShop}
                      >
                        В магазин
                      </PrimaryButton>
                    </div>
                  ) : (
                    <div className="flex flex-col items-stretch gap-2 sm:items-end">
                      {selected ? (
                        <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-center text-xs font-bold uppercase tracking-wide text-emerald-100 ring-1 ring-emerald-300/40">
                          Выбран
                        </span>
                      ) : null}
                      <PrimaryButton
                        variant="secondary"
                        className="!min-w-[140px] !py-2.5 text-sm"
                        onClick={() => onSelect(hero.id)}
                      >
                        Выбрать
                      </PrimaryButton>
                    </div>
                  )}
                </motion.div>
              </GradientPanel>
            </motion.div>
          );
        })}
      </div>
    </ScreenScaffold>
  );
}
