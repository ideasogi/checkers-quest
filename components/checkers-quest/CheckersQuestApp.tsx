"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useState } from "react";
import { useLocalQuestState } from "./hooks/useLocalQuestState";
import type { HeroId, Screen } from "./types";
import { GameScreen } from "./screens/GameScreen";
import { HeroSelectionScreen } from "./screens/HeroSelectionScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { OnboardingScreen } from "./screens/OnboardingScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { ShopScreen } from "./screens/ShopScreen";
import { LevelUpModal } from "./ui/LevelUpModal";
import { Modal } from "./ui/Modal";
import { PrimaryButton } from "./ui/PrimaryButton";

function RegisterModal({
  onClose,
  onRegistered,
}: {
  onClose: () => void;
  onRegistered: () => void;
}) {
  const [nick, setNick] = useState("");
  const [pass, setPass] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit() {
    if (nick.trim().length < 2) { setError("Никнейм слишком короткий"); return; }
    if (pass.length < 4) { setError("Пароль минимум 4 символа"); return; }
    localStorage.setItem("guest_account", JSON.stringify({ nick: nick.trim(), pass }));
    setDone(true);
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="mx-4 w-full max-w-sm rounded-3xl bg-gradient-to-b from-slate-800 to-slate-900 p-6 ring-1 ring-white/20 shadow-2xl"
      >
        {done ? (
          <div className="text-center space-y-4">
            <div className="text-5xl">🎉</div>
            <h3 className="text-2xl font-black text-emerald-300">Аккаунт создан!</h3>
            <p className="text-white/60 text-sm">Привет, <span className="text-white font-bold">{nick}</span>!</p>
            <button
              onClick={onRegistered}
              className="w-full rounded-2xl bg-emerald-500 py-3 font-bold text-white text-base hover:bg-emerald-400 transition"
            >
              Отлично!
            </button>
          </div>
        ) : (
          <>
            <h3 className="text-xl font-black text-white mb-1">Создать аккаунт</h3>
            <p className="text-white/50 text-sm mb-5">Сохрани прогресс навсегда</p>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-white/50 uppercase tracking-wide">Никнейм</label>
                <input
                  type="text"
                  value={nick}
                  onChange={(e) => { setNick(e.target.value); setError(""); }}
                  placeholder="Например: DragonSlayer"
                  className="mt-1 w-full rounded-xl bg-white/10 px-4 py-2.5 text-white placeholder-white/30 outline-none ring-1 ring-white/20 focus:ring-amber-400 transition text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-white/50 uppercase tracking-wide">Пароль</label>
                <input
                  type="password"
                  value={pass}
                  onChange={(e) => { setPass(e.target.value); setError(""); }}
                  placeholder="Минимум 4 символа"
                  className="mt-1 w-full rounded-xl bg-white/10 px-4 py-2.5 text-white placeholder-white/30 outline-none ring-1 ring-white/20 focus:ring-amber-400 transition text-sm"
                />
              </div>
              {error && <p className="text-red-400 text-xs font-medium">{error}</p>}
            </div>
            <div className="mt-5 space-y-2">
              <button
                onClick={handleSubmit}
                className="w-full rounded-2xl bg-amber-400 py-3 font-bold text-slate-900 text-base hover:bg-amber-300 transition"
              >
                Зарегистрироваться
              </button>
              <button
                onClick={onClose}
                className="w-full rounded-2xl bg-white/10 py-2.5 font-semibold text-white/60 text-sm hover:bg-white/15 transition"
              >
                Отмена
              </button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}

type HubScreen = "home" | "heroes" | "game" | "profile" | "shop";

export function CheckersQuestApp() {
  const { data, patch } = useLocalQuestState();
  const [hub, setHub] = useState<HubScreen>("home");
  const [homeDialog, setHomeDialog] = useState<null | "match">(null);
  const [levelUpLevel, setLevelUpLevel] = useState<number | null>(null);
  const [guestPromptOpen, setGuestPromptOpen] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false); // ← ФИХ

  const screen: Screen = data.onboardingComplete ? hub : "onboarding";

  const enterOnboarding = (kind: "guest" | "account", name?: string) => {
    patch({
      onboardingComplete: true,
      accountKind: kind,
      // @ts-ignore
      username: name || (kind === "guest" ? "Гость" : "Игрок"),
    });
    if (kind === "guest") {
      setHub("game");
    } else {
      setHub("home");
    }
  };

  const handleMatchComplete = useCallback(() => {
    patch((d) => ({ matchesPlayed: d.matchesPlayed + 1 }));
  }, [patch]);

  const handleLevelUp = useCallback((level: number) => {
    setLevelUpLevel(level);
  }, []);

  const leaveGame = useCallback(() => {
  const isRegistered = !!localStorage.getItem("guest_account");
  if (
    data.accountKind === "guest" &&
    data.matchesPlayed >= 1 &&
    !data.guestSavePromptSeen &&
    !isRegistered
  ) {
    patch({ guestSavePromptSeen: true });
    setGuestPromptOpen(true);
  } else {
    setHub("home");
  }
 }, [data.accountKind, data.matchesPlayed, data.guestSavePromptSeen, patch]);
  const handleRegistered = useCallback(() => {
    setShowRegister(false);
    setGuestPromptOpen(false);
    setIsRegistered(true); // ← ФИХ
    patch({ accountKind: "account", guestSavePromptSeen: true });
    setHub("home");
  }, [patch]);

  const shell = (
    <motion.div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="absolute -left-20 top-10 h-64 w-64 rounded-full bg-fuchsia-500/30 blur-3xl" />
      <motion.div
        className="absolute -right-16 top-40 h-72 w-72 rounded-full bg-amber-300/25 blur-3xl"
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl"
        animate={{ x: [0, 12, 0] }}
        transition={{ repeat: Infinity, duration: 10, ease: "easeInOut" }}
      />
    </motion.div>
  );

  return (
    <div
      className="relative min-h-[100dvh] bg-slate-950 text-white"
      style={{
        backgroundImage: `
          radial-gradient(circle at 18% 12%, rgba(167, 139, 250, 0.35), transparent 42%),
          radial-gradient(circle at 82% 8%, rgba(251, 191, 36, 0.3), transparent 38%),
          radial-gradient(circle at 52% 92%, rgba(56, 189, 248, 0.22), transparent 45%)
        `,
      }}
    >
      {shell}

      {showRegister && (
        <RegisterModal
          onClose={() => setShowRegister(false)}
          onRegistered={handleRegistered}
        />
      )}

      <div className="relative z-10">
        <AnimatePresence mode="wait">
          {screen === "onboarding" ? (
            <motion.div
              key="onboarding"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <OnboardingScreen
                onGuest={() => enterOnboarding("guest")}
                onCreateAccount={() => enterOnboarding("account")}
              />
            </motion.div>
          ) : null}

          {screen === "home" ? (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <HomeScreen
                data={data}
                onPlayAI={() => setHub("game")}
                onFindMatch={() => setHomeDialog("match")}
                onShop={() => setHub("shop")}
                onMyHero={() => setHub("heroes")}
                onProfile={() => setHub("profile")}
              />
            </motion.div>
          ) : null}

          {screen === "shop" ? (
            <motion.div
              key="shop"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.22 }}
            >
              <ShopScreen data={data} patch={patch} onBack={() => setHub("home")} />
            </motion.div>
          ) : null}

          {screen === "heroes" ? (
            <motion.div
              key="heroes"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.22 }}
            >
              <HeroSelectionScreen
                data={data}
                onSelect={(id: HeroId) => patch({ selectedHeroId: id })}
                onBack={() => setHub("home")}
                onOpenShop={() => setHub("shop")}
              />
            </motion.div>
          ) : null}

          {screen === "game" ? (
            <motion.div
              key="game"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.22 }}
            >
              <GameScreen
                data={data}
                patch={patch}
                onExit={leaveGame}
                onMatchComplete={handleMatchComplete}
                onLevelUp={handleLevelUp}
                onRegister={() => setShowRegister(true)}
                onRegistered={() => {
              // Если у тебя есть функция после успешной регистрации, 
              // вызови её здесь, например: handleRegistered();
              // Если нет — оставляем пустые скобки, это устроит TypeScript
            }}
              />
            </motion.div>
          ) : null}

          {screen === "profile" ? (
            <motion.div
              key="profile"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.22 }}
            >
              <ProfileScreen
                data={data}
                onBack={() => setHub("home")}
                onUpgradeFake={() => patch({ isPro: true })}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <LevelUpModal
        open={levelUpLevel !== null}
        level={levelUpLevel ?? 1}
        onClose={() => setLevelUpLevel(null)}
      />

      <Modal
        open={guestPromptOpen}
        onClose={() => {
          setGuestPromptOpen(false);
          setHub("home");
        }}
        title="Сохрани прогресс"
        footer={
          <motion.div
            className="flex flex-col gap-2"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <PrimaryButton
              onClick={() => {
                setGuestPromptOpen(false);
                setShowRegister(true);
              }}
            >
              Создать аккаунт
            </PrimaryButton>
            <PrimaryButton
              variant="secondary"
              onClick={() => {
                setGuestPromptOpen(false);
                setHub("home");
              }}
            >
              Позже
            </PrimaryButton>
          </motion.div>
        }
      >
        <p>
          Создай аккаунт и сохрани прогресс — золото, XP, победы и герои
          останутся с тобой на этом устройстве.
        </p>
      </Modal>

      <Modal
        open={homeDialog === "match"}
        onClose={() => setHomeDialog(null)}
        title="Поиск соперника"
        footer={
          <div className="flex flex-col gap-2 sm:flex-row">
            <PrimaryButton
              className="sm:flex-1"
              onClick={() => {
                setHomeDialog(null);
                setHub("game");
              }}
            >
              Тренировка с ботом
            </PrimaryButton>
            <PrimaryButton
              variant="secondary"
              className="sm:flex-1"
              onClick={() => setHomeDialog(null)}
            >
              Подождать поиск
            </PrimaryButton>
          </div>
        }
      >
        <p>
          Мы представляем очередь матчмейкинга с дружелюбными соперниками. Пока сеть
          готовится, можешь сыграть против ИИ или вернуться чуть позже.
        </p>
      </Modal>
    </div>
  );
}