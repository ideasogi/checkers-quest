"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import type {
  QuestPatch,
  QuestPersisted,
} from "../hooks/useLocalQuestState";
import { getHeroById } from "../constants/heroes";
import {
  applyStep,
  type Board,
  createInitialBoard,
  type Pos,
  findWinnerAfterTurn,
  getAllLegalSteps,
  isDark,
  opponent,
  type Side,
  type Step,
} from "../game/checkers";
import { applyXpGain, VICTORY_XP } from "../progression/xp";
import { PrimaryButton } from "../ui/PrimaryButton";
import { ScreenScaffold } from "../ui/ScreenScaffold";

// ── Константы наград ────────────────────────────────────────────────────────
const GOLD_PER_LEVEL = 50;        // золото за каждый новый уровень
const SPEED_BONUS_GOLD = 100;     // бонус за быструю победу
const SPEED_BONUS_SECONDS = 180;  // 3 минуты = быстрая победа
// ───────────────────────────────────────────────────────────────────────────

interface GameModel {
  board: Board;
  turn: Side;
  mustContinueFrom: Pos | null;
  selected: Pos | null;
  winner: Side | null;
}

type GameAction =
  | { type: "RESET" }
  | { type: "SELECT"; pos: Pos | null }
  | { type: "STEP"; step: Step }
  | { type: "DECLARE_WINNER"; winner: Side };

function initialGame(): GameModel {
  return {
    board: createInitialBoard(),
    turn: "red",
    mustContinueFrom: null,
    selected: null,
    winner: null,
  };
}

function gameReducer(state: GameModel, action: GameAction): GameModel {
  switch (action.type) {
    case "RESET":
      return initialGame();
    case "SELECT":
      return { ...state, selected: action.pos };
    case "DECLARE_WINNER":
      return { ...state, winner: action.winner };
    case "STEP": {
      const step = action.step;
      const nextBoard = applyStep(state.board, step);
      const fromPiece = nextBoard[step.toR][step.toC];
      const more =
        fromPiece && step.jumped.length > 0
          ? getAllLegalSteps(nextBoard, state.turn, {
              r: step.toR,
              c: step.toC,
            })
          : [];

      if (step.jumped.length > 0 && more.length > 0) {
        return {
          board: nextBoard,
          turn: state.turn,
          mustContinueFrom: { r: step.toR, c: step.toC },
          selected: { r: step.toR, c: step.toC },
          winner: null,
        };
      }

      const nextTurn = opponent(state.turn);
      const winner = findWinnerAfterTurn(nextBoard, nextTurn);

      return {
        board: nextBoard,
        turn: nextTurn,
        mustContinueFrom: null,
        selected: null,
        winner,
      };
    }
    default:
      return state;
  }
}

function CaptureBurst({
  reducedMotion,
  particleClass,
}: {
  reducedMotion: boolean;
  particleClass: string;
}) {
  const bursts = Array.from({ length: 8 }, (_, i) => i);
  return (
    <span className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
      {bursts.map((i) => {
        const angle = (i / 8) * Math.PI * 2;
        const dist = reducedMotion ? 6 : 18 + (i % 3) * 4;
        return (
          <motion.span
            key={i}
            aria-hidden
            className={`absolute h-1.5 w-1.5 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.5)] ${particleClass}`}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x: Math.cos(angle) * dist,
              y: Math.sin(angle) * dist,
              opacity: 0,
              scale: reducedMotion ? 1 : 0.2,
            }}
            transition={{ duration: reducedMotion ? 0.15 : 0.55, ease: "easeOut" }}
          />
        );
      })}
    </span>
  );
}

// ── Модалка регистрации ─────────────────────────────────────────────────────
function RegisterModal({ onClose, onRegistered }: { onClose: () => void; onRegistered: () => void;  }) {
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
            <button onClick={onRegistered} className="w-full rounded-2xl bg-emerald-500 py-3 font-bold text-white text-base hover:bg-emerald-400 transition">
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
                <input type="text" value={nick} onChange={(e) => { setNick(e.target.value); setError(""); }}
                  placeholder="Например: DragonSlayer"
                  className="mt-1 w-full rounded-xl bg-white/10 px-4 py-2.5 text-white placeholder-white/30 outline-none ring-1 ring-white/20 focus:ring-amber-400 transition text-sm" />
              </div>
              <div>
                <label className="text-xs font-semibold text-white/50 uppercase tracking-wide">Пароль</label>
                <input type="password" value={pass} onChange={(e) => { setPass(e.target.value); setError(""); }}
                  placeholder="Минимум 4 символа"
                  className="mt-1 w-full rounded-xl bg-white/10 px-4 py-2.5 text-white placeholder-white/30 outline-none ring-1 ring-white/20 focus:ring-amber-400 transition text-sm" />
              </div>
              {error && <p className="text-red-400 text-xs font-medium">{error}</p>}
            </div>
            <div className="mt-5 space-y-2">
              <button onClick={handleSubmit} className="w-full rounded-2xl bg-amber-400 py-3 font-bold text-slate-900 text-base hover:bg-amber-300 transition">
                Зарегистрироваться
              </button>
              <button onClick={onClose} className="w-full rounded-2xl bg-white/10 py-2.5 font-semibold text-white/60 text-sm hover:bg-white/15 transition">
                Отмена
              </button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}
// ───────────────────────────────────────────────────────────────────────────

export function GameScreen({
  data,
  patch,
  onExit,
  onMatchComplete,
  onLevelUp,
  onRegister,
  onRegistered,
}: {
  data: QuestPersisted;
  patch: (p: QuestPatch) => void;
  onExit: () => void;
  onMatchComplete: () => void;
  onLevelUp: (level: number) => void;
  onRegister: () => void;
  onRegistered: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const hero = getHeroById(data.selectedHeroId) ?? getHeroById("knight")!;
  const [game, dispatch] = useReducer(gameReducer, undefined, initialGame);

  const [burstCells, setBurstCells] = useState<Map<string, number>>(new Map());
  const [goldPopup, setGoldPopup] = useState<{ key: number; label: string } | null>(null);
  const [xpPopup, setXpPopup]     = useState<{ key: number; label: string } | null>(null);
  const [showRegister, setShowRegister] = useState(false);

  // Итоговые бонусы для показа в модалке
  const [endRewards, setEndRewards] = useState<{
    levelGoldBonus: number;
    speedBonus: number;
    isSpeedWin: boolean;
  } | null>(null);

  const rewardsForWinner = useRef<Side | null>(null);
  const matchCounted = useRef(false);

  // Засекаем время начала игры
  const gameStartTime = useRef<number>(Date.now());

  const mustContinue = game.mustContinueFrom;

  useEffect(() => {
    if (mustContinue) {
      dispatch({ type: "SELECT", pos: { ...mustContinue } });
    }
  }, [mustContinue]);

  useEffect(() => {
    if (!game.winner) {
      rewardsForWinner.current = null;
      matchCounted.current = false;
      gameStartTime.current = Date.now(); // сброс таймера при новой игре
      setEndRewards(null);
      return;
    }
    if (!matchCounted.current) {
      matchCounted.current = true;
      onMatchComplete();
    }
    if (rewardsForWinner.current === game.winner) return;
    rewardsForWinner.current = game.winner;

    if (game.winner === "red") {
      let levelsGained = 0;
      let newLevel = 1;

      // Считаем время игры
      const elapsedSeconds = (Date.now() - gameStartTime.current) / 1000;
      const isSpeedWin = elapsedSeconds <= SPEED_BONUS_SECONDS;
      const speedBonus = isSpeedWin ? SPEED_BONUS_GOLD : 0;

      patch((d) => {
        const xp = applyXpGain(d.xpPoints, VICTORY_XP);
        levelsGained = xp.levelsGained;
        newLevel = xp.level;

        // Золото за повышение уровня: уровень × GOLD_PER_LEVEL
        const levelGoldBonus = levelsGained * newLevel * GOLD_PER_LEVEL;
        const totalGoldBonus = levelGoldBonus + speedBonus;

        return {
          wins: d.wins + 1,
          xpPoints: xp.xpPoints,
          xpProgress: xp.xpProgress,
          level: xp.level,
          gold: d.gold + totalGoldBonus,
        };
      });

      const t = window.setTimeout(() => {
        setXpPopup({ key: Date.now(), label: `+${VICTORY_XP} XP` });

        const levelGoldBonus = levelsGained * newLevel * GOLD_PER_LEVEL;
        setEndRewards({ levelGoldBonus, speedBonus, isSpeedWin });

        if (levelsGained > 0) {
          setGoldPopup({ key: Date.now() + 1, label: `+${levelGoldBonus} 🪙` });
          onLevelUp(newLevel);
        }
        if (isSpeedWin) {
          window.setTimeout(() => {
            setGoldPopup({ key: Date.now() + 2, label: `+${SPEED_BONUS_GOLD} ⚡` });
          }, 400);
        }
      }, 0);
      return () => window.clearTimeout(t);
    }

    patch((d) => ({ losses: d.losses + 1 }));
  }, [game.winner, patch, onMatchComplete, onLevelUp]);

  // ХУК ХОДА УМНОГО ИИ (МИНИМАКС)
  useEffect(() => {
    if (game.turn !== "blue" || game.winner) return;

    const t = window.setTimeout(() => {
      const steps = getAllLegalSteps(game.board, "blue", game.mustContinueFrom);

      if (steps.length === 0) {
        dispatch({ type: "DECLARE_WINNER", winner: "red" });
        return;
      }

      function scoreBoard(board: Board): number {
        let score = 0;
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            const p = board[r][c];
            if (!p) continue;
            const val = p.king ? 3 : 1;
            score += p.side === "blue" ? val : -val;
          }
        }
        return score;
      }

      function minimax(board: Board, depth: number, side: Side, mustFrom: Pos | null): number {
        if (depth === 0) return scoreBoard(board);
        const moves = getAllLegalSteps(board, side, mustFrom);
        if (moves.length === 0) return side === "blue" ? -100 : 100;
        if (side === "blue") {
          let best = -Infinity;
          for (const s of moves) {
            const nb = applyStep(board, s);
            const fromPiece = nb[s.toR][s.toC];
            const more = fromPiece && s.jumped.length > 0 ? getAllLegalSteps(nb, "blue", { r: s.toR, c: s.toC }) : [];
            const nextSide = (s.jumped.length > 0 && more.length > 0) ? "blue" : "red";
            const nextMust = nextSide === "blue" ? { r: s.toR, c: s.toC } : null;
            best = Math.max(best, minimax(nb, depth - 1, nextSide, nextMust));
          }
          return best;
        } else {
          let best = Infinity;
          for (const s of moves) {
            const nb = applyStep(board, s);
            const fromPiece = nb[s.toR][s.toC];
            const more = fromPiece && s.jumped.length > 0 ? getAllLegalSteps(nb, "red", { r: s.toR, c: s.toC }) : [];
            const nextSide = (s.jumped.length > 0 && more.length > 0) ? "red" : "blue";
            const nextMust = nextSide === "red" ? { r: s.toR, c: s.toC } : null;
            best = Math.min(best, minimax(nb, depth - 1, nextSide, nextMust));
          }
          return best;
        }
      }

      let bestStep = steps[0]!;
      let bestScore = -Infinity;
      for (const s of steps) {
        const nb = applyStep(game.board, s);
        const fromPiece = nb[s.toR][s.toC];
        const more = fromPiece && s.jumped.length > 0 ? getAllLegalSteps(nb, "blue", { r: s.toR, c: s.toC }) : [];
        const nextSide = (s.jumped.length > 0 && more.length > 0) ? "blue" : "red";
        const nextMust = nextSide === "blue" ? { r: s.toR, c: s.toC } : null;
        const score = minimax(nb, 3, nextSide, nextMust);
        if (score > bestScore) { bestScore = score; bestStep = s; }
      }

      const jumped = bestStep.jumped;
      if (jumped.length > 0) {
        jumped.forEach((pos) => {
          const id = `${pos.r}-${pos.c}`;
          setBurstCells((prev) => new Map(prev).set(id, Date.now()));
          window.setTimeout(() => {
            setBurstCells((prev) => { const next = new Map(prev); next.delete(id); return next; });
          }, 600);
        });
      }

      dispatch({ type: "STEP", step: bestStep });
    }, 480);

    return () => window.clearTimeout(t);
  }, [game.turn, game.board, game.mustContinueFrom, game.winner]);

  const humanActive = game.turn === "red" && !game.winner;

  const legal = useMemo(
    () => humanActive ? getAllLegalSteps(game.board, "red", game.mustContinueFrom) : [],
    [humanActive, game.board, game.mustContinueFrom],
  );

  const targetKeys = useMemo(() => {
    const keys = new Set<string>();
    if (!humanActive) return keys;
    if (game.mustContinueFrom) {
      for (const s of legal) keys.add(`${s.toR}-${s.toC}`);
    } else if (game.selected) {
      for (const s of legal) {
        if (s.fromR === game.selected.r && s.fromC === game.selected.c) keys.add(`${s.toR}-${s.toC}`);
      }
    }
    return keys;
  }, [humanActive, legal, game.mustContinueFrom, game.selected]);

  const canSelectPiece = useCallback(
    (r: number, c: number) => {
      if (!humanActive) return false;
      const cell = game.board[r][c];
      if (!cell || cell.side !== "red") return false;
      if (game.mustContinueFrom && (game.mustContinueFrom.r !== r || game.mustContinueFrom.c !== c)) return false;
      return legal.some((s) => s.fromR === r && s.fromC === c);
    },
    [humanActive, game.board, game.mustContinueFrom, legal],
  );

  const onCellPress = useCallback(
    (r: number, c: number) => {
      if (!humanActive || !isDark(r, c)) return;
      const cell = game.board[r][c];
      if (cell?.side === "red" && canSelectPiece(r, c)) {
        dispatch({ type: "SELECT", pos: { r, c } });
        return;
      }
      const stepPick = legal.find(
        (s) =>
          s.toR === r && s.toC === c &&
          ((game.selected && s.fromR === game.selected.r && s.fromC === game.selected.c) ||
           (game.mustContinueFrom && s.fromR === game.mustContinueFrom.r && s.fromC === game.mustContinueFrom.c)),
      );
      if (stepPick) {
        if (stepPick.jumped.length > 0) {
          stepPick.jumped.forEach((pos) => {
            const id = `${pos.r}-${pos.c}`;
            setBurstCells((prev) => new Map(prev).set(id, Date.now()));
            window.setTimeout(() => {
              setBurstCells((prev) => { const next = new Map(prev); next.delete(id); return next; });
            }, 600);
          });
          const gain = 10 * stepPick.jumped.length;
          patch((d) => ({ gold: d.gold + gain }));
          setGoldPopup({ key: Date.now(), label: `+${gain}` });
        }
        dispatch({ type: "STEP", step: stepPick });
      }
    },
    [humanActive, game.board, game.selected, game.mustContinueFrom, legal, canSelectPiece, patch],
  );

  const subtitle = game.winner
    ? game.winner === "red" ? "Победа!" : "Победа ИИ"
    : game.turn === "red"
      ? game.mustContinueFrom ? "Бей дальше той же шашкой!" : "Твой ход"
      : "Ход синих…";

  return (
    <ScreenScaffold title="Игра" subtitle={subtitle} onBack={onExit}>

      {showRegister && (
        <RegisterModal
          onClose={() => setShowRegister(false)}
          onRegistered={() => {
            setShowRegister(false);
            patch({ accountKind: "account", guestSavePromptSeen: true }); // ← добавь guestSavePromptSeen: true
            onExit();
}}
       />
      )}

      {/* ── Модалка конца игры ── */}
      {game.winner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="mx-4 rounded-3xl bg-gradient-to-b from-violet-900 to-indigo-900 p-8 text-center ring-1 ring-white/20 shadow-2xl">
            {game.winner === "red" ? (
              <>
                <div className="text-6xl mb-3">🏆</div>
                <h2 className="text-3xl font-black text-amber-300 mb-1">Победа!</h2>
                <p className="text-amber-200/80 text-sm font-semibold mb-3">
                  Уровень {data.level} · {data.xpPoints} XP
                </p>

                {/* Блок наград */}
                <div className="mb-5 rounded-2xl bg-white/10 px-4 py-3 space-y-1.5 text-sm text-left">
                  {endRewards?.isSpeedWin && (
                    <div className="flex items-center justify-between text-yellow-300 font-semibold">
                      <span>⚡ Быстрая победа (&lt;{Math.floor(SPEED_BONUS_SECONDS / 60)} мин)</span>
                      <span>+{endRewards.speedBonus} 🪙</span>
                    </div>
                  )}
                  {endRewards && endRewards.levelGoldBonus > 0 && (
                    <div className="flex items-center justify-between text-violet-300 font-semibold">
                      <span>🆙 Новый уровень {data.level}</span>
                      <span>+{endRewards.levelGoldBonus} 🪙</span>
                    </div>
                  )}
                  {endRewards && endRewards.speedBonus === 0 && endRewards.levelGoldBonus === 0 && (
                    <p className="text-white/50 text-xs text-center">
                      Победи быстрее {Math.floor(SPEED_BONUS_SECONDS / 60)} мин для бонуса ⚡
                    </p>
                  )}
                  <div className="border-t border-white/15 pt-1.5 flex items-center justify-between text-white font-bold">
                    <span>Итого золото</span>
                    <span className="text-amber-300">{data.gold} 🪙</span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="text-6xl mb-3">😔</div>
                <h2 className="text-3xl font-black text-sky-300 mb-1">Победа ИИ</h2>
                <p className="text-sky-200/70 text-sm font-semibold mb-3">
                  Уровень {data.level} · {data.xpPoints} XP
                </p>
                {/* Подсказка что нужно для бонуса */}
                <div className="mb-5 rounded-2xl bg-white/10 px-4 py-3 text-sm text-white/60 text-left space-y-1">
                  <p>💡 Победи менее чем за <span className="text-white font-bold">{Math.floor(SPEED_BONUS_SECONDS / 60)} мин</span> — получи <span className="text-yellow-300 font-bold">+{SPEED_BONUS_GOLD} 🪙</span></p>
                  <p>🆙 При повышении уровня — <span className="text-violet-300 font-bold">уровень × {GOLD_PER_LEVEL} 🪙</span></p>
                </div>
              </>
            )}

            <button
              onClick={() => setShowRegister(true)}
              className="w-full rounded-2xl bg-emerald-500 py-3 font-bold text-white text-base hover:bg-emerald-400 transition mb-2"
            >
              🧑‍💻 Создать аккаунт
            </button>
            <button
              onClick={onExit}
              className="w-full rounded-2xl bg-amber-400 py-3 font-bold text-slate-900 text-lg hover:bg-amber-300 transition"
            >
              В главное меню
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <div className="relative overflow-visible">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between gap-3 rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/15 backdrop-blur-md"
          >
            <div className="relative">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-white/55">Золото</p>
              <motion.p key={data.gold} className="text-xl font-bold text-amber-200"
                animate={reducedMotion ? {} : { scale: [1, 1.08, 1] }} transition={{ duration: 0.35 }}>
                {data.gold}
              </motion.p>
              <AnimatePresence>
                {goldPopup ? (
                  <motion.span key={goldPopup.key} initial={{ opacity: 1, y: 0 }} animate={{ opacity: 0, y: -18 }}
                    exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: "easeOut" }}
                    onAnimationComplete={() => setGoldPopup(null)}
                    className="pointer-events-none absolute -right-1 -top-1 text-sm font-bold text-amber-300 drop-shadow-md">
                    {goldPopup.label}
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </div>

            {/* Уровень в центре */}
            <div className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-white/55">Уровень</p>
              <motion.p key={data.level} className="text-xl font-bold text-violet-300"
                animate={reducedMotion ? {} : { scale: [1, 1.12, 1] }} transition={{ duration: 0.4 }}>
                {data.level}
              </motion.p>
            </div>

            <div className="relative text-right">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-white/55">Опыт</p>
              <motion.p key={data.xpPoints} className="text-xl font-bold text-sky-200"
                animate={reducedMotion ? {} : { scale: [1, 1.08, 1] }} transition={{ duration: 0.35 }}>
                {data.xpPoints} XP
              </motion.p>
              <AnimatePresence>
                {xpPopup ? (
                  <motion.span key={xpPopup.key} initial={{ opacity: 1, y: 0 }} animate={{ opacity: 0, y: -18 }}
                    exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: "easeOut" }}
                    onAnimationComplete={() => setXpPopup(null)}
                    className="pointer-events-none absolute -right-1 -top-1 text-sm font-bold text-sky-300 drop-shadow-md">
                    {xpPopup.label}
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ scale: 0.97, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className="rounded-3xl bg-gradient-to-b from-white/15 to-white/5 p-3 ring-1 ring-white/20 backdrop-blur-lg"
        >
          <div className="grid grid-cols-8 gap-1 sm:gap-1.5">
            {Array.from({ length: 64 }, (_, i) => {
              const row = Math.floor(i / 8);
              const col = i % 8;
              const light = (row + col) % 2 === 0;
              const piece = game.board[row][col];
              const isSel = game.selected?.r === row && game.selected?.c === col;
              const isTarget = targetKeys.has(`${row}-${col}`);
              const burst = burstCells.has(`${row}-${col}`);
              const playable = isDark(row, col);

              return (
                <button
                  key={i}
                  type="button"
                  disabled={!playable || !!game.winner}
                  onClick={() => onCellPress(row, col)}
                  className={`relative aspect-square rounded-lg sm:rounded-xl ${
                    light
                      ? "cursor-default bg-gradient-to-br from-amber-100 to-orange-100 opacity-90"
                      : `bg-gradient-to-br from-indigo-700 to-fuchsia-800 ${
                          playable && !game.winner
                            ? "cursor-pointer ring-1 ring-white/10 transition hover:brightness-110 active:brightness-95"
                            : ""
                        }`
                  } ${isTarget && humanActive ? "ring-2 ring-emerald-300/90 ring-offset-1 ring-offset-slate-900/20" : ""}`}
                >
                  {burst ? <CaptureBurst reducedMotion={!!reducedMotion} particleClass={hero.captureParticle} /> : null}
                  {piece ? (
                    <motion.span
                      layout
                      className={`absolute inset-[12%] flex items-center justify-center rounded-full shadow-lg ring-2 ${
                        piece.side === "red"
                          ? `bg-gradient-to-br ${hero.pieceGradient} ring-white/30`
                          : "bg-gradient-to-br from-sky-400 to-blue-800 ring-sky-200/50"
                      } ${isSel && humanActive && piece.side === "red" ? "ring-amber-200" : ""}`}
                      animate={
                        isSel && humanActive && piece.side === "red" && !reducedMotion
                          ? { boxShadow: [
                              `0 0 12px rgba(${hero.glowColor},0.85)`,
                              `0 0 22px rgba(${hero.glowColor},0.65)`,
                              `0 0 12px rgba(${hero.glowColor},0.85)`,
                            ]}
                          : {}
                      }
                      transition={{
                        repeat: isSel && humanActive && piece.side === "red" ? Infinity : 0,
                        duration: 1.4,
                        ease: "easeInOut",
                      }}
                    >
                      {piece.side === "red" ? (
                        <span className="text-sm drop-shadow sm:text-base" aria-hidden>
                          {piece.king ? <span className="text-lg drop-shadow" aria-hidden>👑</span> : hero.emoji}
                        </span>
                      ) : piece.king ? (
                        <span className="text-lg drop-shadow" aria-hidden>👑</span>
                      ) : null}
                    </motion.span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </motion.div>

        <PrimaryButton variant="ghost" className="ring-1 ring-white/25" onClick={onExit}>
          Выйти в меню
        </PrimaryButton>
      </div>
    </ScreenScaffold>
  );
}