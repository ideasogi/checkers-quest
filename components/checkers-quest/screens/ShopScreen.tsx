"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { HEROES } from "../constants/heroes";
import type { QuestPatch, QuestPersisted } from "../hooks/useLocalQuestState";
import { isHeroUnlocked } from "../progression/heroes";
import type { HeroId } from "../types";
import { GradientPanel } from "../ui/GradientPanel";
import { Modal } from "../ui/Modal";
import { PrimaryButton } from "../ui/PrimaryButton";
import { ProBadge } from "../ui/ProBadge";
import { ScreenScaffold } from "../ui/ScreenScaffold";

export function ShopScreen({
  data,
  patch,
  onBack,
}: {
  data: QuestPersisted;
  patch: (p: QuestPatch) => void;
  onBack: () => void;
}) {
  const [premiumOpen, setPremiumOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const buyHero = (heroId: HeroId, price: number) => {
    if (data.gold < price) {
      setToast("Не хватает золота — сыграй ещё матч!");
      return;
    }
    patch((d) => ({
      gold: d.gold - price,
      unlockedHeroIds: d.unlockedHeroIds.includes(heroId)
        ? d.unlockedHeroIds
        : [...d.unlockedHeroIds, heroId],
      selectedHeroId: heroId,
    }));
    setToast("Герой куплен!");
  };

  return (
    <>
      <ScreenScaffold
        title="Магазин"
        subtitle={`У тебя ${data.gold} золота`}
        onBack={onBack}
      >
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 rounded-2xl bg-amber-400/15 px-4 py-2 text-center text-sm text-amber-100 ring-1 ring-amber-300/30"
        >
          Покупай героев за золото или открой Pro-скины
        </motion.div>

        {toast ? (
          <p className="mb-3 text-center text-sm font-semibold text-emerald-200">
            {toast}
          </p>
        ) : null}

        <motion.div
          className="flex flex-col gap-4"
          initial="hidden"
          animate="show"
          variants={{
            hidden: { opacity: 0 },
            show: { opacity: 1, transition: { staggerChildren: 0.05 } },
          }}
        >
          {HEROES.map((hero) => {
            const unlocked = isHeroUnlocked(hero.id, data);
            const owned = unlocked && !hero.proOnly;
            const selected = data.selectedHeroId === hero.id;

            return (
              <motion.div
                key={hero.id}
                variants={{
                  hidden: { opacity: 0, y: 10 },
                  show: { opacity: 1, y: 0 },
                }}
              >
                <GradientPanel className="p-0" delay={0}>
                  <motion.div
                    className={`relative flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between ${
                      hero.proOnly && !data.isPro ? "select-none" : ""
                    }`}
                  >
                    <div
                      className={`flex items-start gap-4 ${
                        hero.proOnly && !data.isPro ? "blur-sm" : ""
                      }`}
                    >
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${hero.accent} text-2xl shadow-lg`}
                      >
                        {hero.emoji}
                      </motion.div>
                      <motion.div>
                        <p className="text-lg font-bold text-white">{hero.name}</p>
                        <p className="text-sm text-white/70">{hero.tagline}</p>
                        {hero.proOnly ? (
                          <p className="mt-1 text-xs text-amber-200/90">Только Pro</p>
                        ) : hero.price > 0 ? (
                          <p className="mt-1 text-xs text-amber-200/90">
                            {hero.price} золота
                          </p>
                        ) : (
                          <p className="mt-1 text-xs text-emerald-200/90">Бесплатно</p>
                        )}
                      </motion.div>
                    </div>

                    {hero.proOnly && !data.isPro ? (
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center sm:pointer-events-auto sm:static sm:inset-auto">
                        <motion.div
                          className="flex flex-col items-center gap-2 rounded-2xl bg-slate-950/55 px-4 py-3 ring-1 ring-white/25 backdrop-blur-md sm:bg-transparent sm:ring-0 sm:backdrop-blur-none"
                          whileHover={{ scale: 1.02 }}
                        >
                          <ProBadge />
                          <PrimaryButton
                            variant="secondary"
                            className="!min-w-[140px] !py-2.5 text-sm pointer-events-auto"
                            onClick={() => setPremiumOpen(true)}
                          >
                            Upgrade to Pro
                          </PrimaryButton>
                        </motion.div>
                      </div>
                    ) : unlocked ? (
                      <div className="flex flex-col items-stretch gap-2 sm:items-end">
                        {selected ? (
                          <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-center text-xs font-bold uppercase tracking-wide text-emerald-100 ring-1 ring-emerald-300/40">
                            Экипирован
                          </span>
                        ) : (
                          <PrimaryButton
                            variant="secondary"
                            className="!min-w-[140px] !py-2.5 text-sm"
                            onClick={() => patch({ selectedHeroId: hero.id })}
                          >
                            Экипировать
                          </PrimaryButton>
                        )}
                        {owned ? (
                          <span className="text-center text-xs text-white/50">
                            В коллекции
                          </span>
                        ) : null}
                      </div>
                    ) : (
                      <PrimaryButton
                        variant="primary"
                        className="!min-w-[140px] !py-2.5 text-sm"
                        onClick={() => buyHero(hero.id, hero.price)}
                        disabled={data.gold < hero.price}
                      >
                        Купить
                      </PrimaryButton>
                    )}
                  </motion.div>
                </GradientPanel>
              </motion.div>
            );
          })}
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
                patch({ isPro: true });
                setPremiumOpen(false);
                setToast("Pro активирован — герои открыты!");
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
          <li>Dragon Master и Shadow Ninja без блокировки</li>
          <li>Уникальные эффекты захвата и свечение фишек</li>
          <li>Бонусное золото в испытаниях (скоро)</li>
        </ul>
        <p className="mt-4 rounded-2xl bg-white/5 px-3 py-2 text-xs text-white/65 ring-1 ring-white/10">
          Демо-подписка: оплата не списывается.
        </p>
      </Modal>
    </>
  );
}
