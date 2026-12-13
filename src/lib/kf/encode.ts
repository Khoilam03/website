// Board and move encoding for KF-bot, a port of chessnet/encoding.py and model.unpack
// (github.com/Khoilam03/chess-model). It must match the Python code exactly: the network
// only understands positions encoded this way.
//
// Everything is seen from the side to move: when Black is to move, the board is flipped
// vertically and the colours swapped. Squares are numbered rank * 8 + file (a1 = 0, h8 = 63).
import type { Chess, Move } from "chess.js";

export const NUM_PLANES = 20;
export const NUM_MOVES = 1880;

const QUEEN_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const KNIGHT_JUMPS = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const PROMOS = ["q", "r", "b", "n"];

/** key `${from}-${to}${promo}` (White's point of view) -> policy index; same order as encoding.MOVES */
const INDEX = new Map<string, number>();
{
  let i = 0;
  for (let frm = 0; frm < 64; frm++) {
    const f = frm % 8, r = frm >> 3;
    for (const [df, dr] of QUEEN_DIRS) {
      for (let d = 1; d < 8; d++) {
        const nf = f + df * d, nr = r + dr * d;
        if (nf < 0 || nf > 7 || nr < 0 || nr > 7) break;
        INDEX.set(`${frm}-${nr * 8 + nf}`, i++);
      }
    }
    for (const [df, dr] of KNIGHT_JUMPS) {
      const nf = f + df, nr = r + dr;
      if (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) INDEX.set(`${frm}-${nr * 8 + nf}`, i++);
    }
    if (r === 6) {
      for (const df of [-1, 0, 1]) {
        const nf = f + df;
        if (nf >= 0 && nf < 8) for (const p of PROMOS) INDEX.set(`${frm}-${56 + nf}${p}`, i++);
      }
    }
  }
  if (i !== NUM_MOVES) throw new Error(`move table has ${i} moves, expected ${NUM_MOVES}`);
}

/** "e4" -> 28 */
export const squareIndex = (sq: string) => (sq.charCodeAt(1) - 49) * 8 + (sq.charCodeAt(0) - 97);

/** Policy index of a legal move for the side to move. */
export function moveIndex(m: Pick<Move, "from" | "to" | "promotion">, turn: "w" | "b"): number {
  const flip = turn === "b" ? 56 : 0;
  const i = INDEX.get(`${squareIndex(m.from) ^ flip}-${squareIndex(m.to) ^ flip}${m.promotion ?? ""}`);
  if (i === undefined) throw new Error(`no policy index for ${m.from}${m.to}${m.promotion ?? ""}`);
  return i;
}

const PIECE_PLANE: Record<string, number> = { p: 0, n: 1, b: 2, r: 3, q: 4, k: 5 };

/**
 * Write the 20 input planes of `game` into `out` (length 20 * 64) at `offset`.
 * `legal` is the list of legal moves (needed for the en-passant plane); `repetition` says
 * whether this exact position has occurred before.
 */
export function writePlanes(game: Chess, legal: Move[], repetition: boolean, out: Float32Array, offset = 0) {
  out.fill(0, offset, offset + NUM_PLANES * 64);
  const us = game.turn();
  const flip = us === "b" ? 56 : 0;
  const rows = game.board(); // rows[0] is rank 8
  for (let row = 0; row < 8; row++) {
    for (let file = 0; file < 8; file++) {
      const pc = rows[row][file];
      if (!pc) continue;
      const sq = ((7 - row) * 8 + file) ^ flip;
      const plane = PIECE_PLANE[pc.type] + (pc.color === us ? 0 : 6);
      out[offset + plane * 64 + sq] = 1;
    }
  }
  const ep = legal.find((m) => m.flags.includes("e"));
  if (ep) out[offset + 12 * 64 + (squareIndex(ep.to) ^ flip)] = 1;

  const them = us === "w" ? "b" : "w";
  const ours = game.getCastlingRights(us), theirs = game.getCastlingRights(them);
  const halfmove = Math.min(Number(game.fen().split(" ")[4]) || 0, 255) / 100;
  const scalars = [ours.k ? 1 : 0, ours.q ? 1 : 0, theirs.k ? 1 : 0, theirs.q ? 1 : 0, repetition ? 1 : 0, halfmove, 1];
  scalars.forEach((v, k) => {
    if (v) out.fill(v, offset + (13 + k) * 64, offset + (14 + k) * 64);
  });
}

/** The part of the FEN that identifies a position for repetition purposes. */
export const positionKey = (game: Chess) => game.fen().split(" ").slice(0, 4).join(" ");
