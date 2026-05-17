export type Side = "red" | "blue";

export interface Piece {
  side: Side;
  king: boolean;
}

export type Cell = Piece | null;
export type Board = Cell[][];

export interface Pos {
  r: number;
  c: number;
}

export interface Step {
  fromR: number;
  fromC: number;
  toR: number;
  toC: number;
  jumped: Pos[];
}

const RED_DIRS: [number, number][] = [[-1, -1], [-1, 1]];
const BLUE_DIRS: [number, number][] = [[1, -1], [1, 1]];
const KING_DIRS: [number, number][] = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

export function isDark(r: number, c: number): boolean {
  return (r + c) % 2 === 1;
}

export function inBounds(r: number, c: number): boolean {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: 8 }, () =>
    Array.from({ length: 8 }, () => null),
  );
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if (!isDark(r, c)) continue;
      if (r < 3) board[r][c] = { side: "blue", king: false };
      else if (r > 4) board[r][c] = { side: "red", king: false };
    }
  }
  return board;
}

function dirsFor(piece: Piece): [number, number][] {
  if (piece.king) return KING_DIRS;
  return piece.side === "red" ? RED_DIRS : BLUE_DIRS;
}

// ✅ Король бьёт через всю диагональ, обычная шашка — только через соседа
export function listCapturesFrom(board: Board, r: number, c: number): Step[] {
  const piece = board[r][c];
  if (!piece) return [];
  const out: Step[] = [];

  for (const [dr, dc] of KING_DIRS) {
    if (piece.king) {
      // Король: скользим по диагонали до первой фигуры
      let mr = r + dr;
      let mc = c + dc;
      while (inBounds(mr, mc) && board[mr][mc] === null) {
        mr += dr;
        mc += dc;
      }
      if (!inBounds(mr, mc)) continue;
      const mid = board[mr][mc];
      if (!mid || mid.side === piece.side) continue;
      // Все пустые клетки за врагом — туда можно приземлиться
      let tr = mr + dr;
      let tc = mc + dc;
      while (inBounds(tr, tc) && isDark(tr, tc) && board[tr][tc] === null) {
        out.push({
          fromR: r,
          fromC: c,
          toR: tr,
          toC: tc,
          jumped: [{ r: mr, c: mc }],
        });
        tr += dr;
        tc += dc;
      }
    } else {
      // Обычная шашка: прыжок только через соседа
      const mr = r + dr;
      const mc = c + dc;
      const tr = r + 2 * dr;
      const tc = c + 2 * dc;
      if (!inBounds(tr, tc) || !isDark(tr, tc)) continue;
      const mid = board[mr][mc];
      if (!mid || mid.side === piece.side) continue;
      if (board[tr][tc] !== null) continue;
      out.push({
        fromR: r,
        fromC: c,
        toR: tr,
        toC: tc,
        jumped: [{ r: mr, c: mc }],
      });
    }
  }
  return out;
}

// ✅ Король ходит на любое расстояние по диагонали (как слон в шахматах)
export function listSimpleMovesFrom(board: Board, r: number, c: number): Step[] {
  const piece = board[r][c];
  if (!piece) return [];
  const out: Step[] = [];
  const dirs = dirsFor(piece);

  for (const [dr, dc] of dirs) {
    if (piece.king) {
      // Король скользит по всей диагонали
      let tr = r + dr;
      let tc = c + dc;
      while (inBounds(tr, tc) && isDark(tr, tc)) {
        if (board[tr][tc] !== null) break; // упёрся в фигуру — стоп
        out.push({ fromR: r, fromC: c, toR: tr, toC: tc, jumped: [] });
        tr += dr;
        tc += dc;
      }
    } else {
      // Обычная шашка: только один шаг
      const tr = r + dr;
      const tc = c + dc;
      if (!inBounds(tr, tc) || !isDark(tr, tc)) continue;
      if (board[tr][tc] !== null) continue;
      out.push({ fromR: r, fromC: c, toR: tr, toC: tc, jumped: [] });
    }
  }
  return out;
}

export function hasAnyCapture(board: Board, side: Side): boolean {
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p || p.side !== side) continue;
      if (listCapturesFrom(board, r, c).length > 0) return true;
    }
  }
  return false;
}

export function getAllLegalSteps(
  board: Board,
  side: Side,
  mustContinueFrom: Pos | null,
): Step[] {
  const steps: Step[] = [];

  if (mustContinueFrom) {
    const { r, c } = mustContinueFrom;
    return listCapturesFrom(board, r, c);
  }

  // ❌ Убрали force — теперь игрок сам выбирает бить или ходить
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece || piece.side !== side) continue;
      
      // Добавляем И взятия И обычные ходы — игрок выбирает сам
      for (const cap of listCapturesFrom(board, r, c)) steps.push(cap);
      for (const s of listSimpleMovesFrom(board, r, c)) steps.push(s);
    }
  }

  return steps;
}

export function applyStep(board: Board, step: Step): Board {
  const next: Board = board.map((row) => row.slice());
  const piece = next[step.fromR][step.fromC];
  if (!piece) return next;

  next[step.fromR][step.fromC] = null;
  for (const j of step.jumped) {
    next[j.r][j.c] = null;
  }

  const moved: Piece = { ...piece };
  if (piece.side === "red" && step.toR === 0) moved.king = true;
  if (piece.side === "blue" && step.toR === 7) moved.king = true;

  next[step.toR][step.toC] = moved;
  return next;
}

export function countPieces(board: Board, side: Side): number {
  let n = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p?.side === side) n++;
    }
  }
  return n;
}

export function opponent(side: Side): Side {
  return side === "red" ? "blue" : "red";
}

export function findWinnerAfterTurn(
  board: Board,
  nextTurn: Side,
): Side | null {
  const mover = opponent(nextTurn);
  if (countPieces(board, nextTurn) === 0) return mover;
  if (countPieces(board, mover) === 0) return nextTurn;
  const steps = getAllLegalSteps(board, nextTurn, null);
  if (steps.length === 0) return mover;
  return null;
}
