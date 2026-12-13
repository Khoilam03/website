// KF-bot's search: a port of chessnet/mcts.py (PUCT Monte Carlo tree search) for play in
// the browser. One tree, one network call per simulation, no exploration noise; the most
// visited move is played. The tree below the moves actually played is kept between moves.
import { Chess, type Move } from "chess.js";
import { NUM_PLANES, moveIndex, positionKey, writePlanes } from "./encode.ts";

export type Evaluate = (planes: Float32Array) => Promise<{ policy: Float32Array; value: number }>;

const uciOf = (m: Pick<Move, "from" | "to" | "promotion">) => m.from + m.to + (m.promotion ?? "");

class Node {
  moves: Move[] | null = null; // set on expansion
  idx!: Int32Array;
  P!: Float32Array;
  N!: Float32Array;
  W!: Float32Array;
  children!: (Node | null)[];
  total = 0;
  wsum = 0;
  visitedP = 0;
  v = 0;

  terminal: number | null; // exact value for the side to move, if the game is over
  pending: Move[] | null; // legal moves, found before evaluation

  constructor(terminal: number | null = null, pending: Move[] | null = null) {
    this.terminal = terminal;
    this.pending = pending;
  }

  get expanded() {
    return this.moves !== null;
  }

  expand(moves: Move[], idx: Int32Array, priors: Float32Array, value: number) {
    const n = moves.length;
    this.moves = moves;
    this.idx = idx;
    this.P = priors;
    this.v = value;
    this.N = new Float32Array(n);
    this.W = new Float32Array(n);
    this.children = new Array(n).fill(null);
    this.pending = null;
  }

  record(i: number, value: number) {
    this.N[i] += 1;
    this.W[i] += value;
    this.total += 1;
    this.wsum += value;
    if (this.N[i] === 1) this.visitedP += this.P[i];
  }

  q(i: number) {
    return this.N[i] > 0 ? this.W[i] / this.N[i] : this.v;
  }

  select(cPuct: number, fpuReduction: number) {
    // Unvisited moves are assumed a bit worse than this node's average so far.
    const fpu = (this.v + this.wsum) / (1 + this.total) - fpuReduction * Math.sqrt(this.visitedP);
    const uScale = cPuct * Math.sqrt(Math.max(this.total, 1));
    let best = 0;
    let bestScore = -Infinity;
    for (let i = 0; i < this.P.length; i++) {
      const n = this.N[i];
      const score = (n > 0 ? this.W[i] / n : fpu) + (this.P[i] * uScale) / (1 + n);
      if (score > bestScore) {
        bestScore = score;
        best = i;
      }
    }
    return best;
  }
}

export type Candidate = { uci: string; san: string; share: number; q: number; prior: number };
export type ThinkResult = {
  uci: string;
  san: string;
  value: number; // expected score for the side that moved, -1..1
  sims: number;
  candidates: Candidate[];
};
export type ThinkOptions = {
  sims: number; // most simulations to run (0: play the network's instinct)
  ms: number; // stop after this many milliseconds, whatever happens first
  sample?: boolean; // casual play: pick a move at random, in proportion to the network's probabilities
  onProgress?: (p: { sims: number; uci: string; san: string; value: number }) => void;
};

/** A game replayed from its moves, with a count of how often each position has occurred. */
class Game {
  chess = new Chess();
  seen = new Map<string, number>();

  constructor(history: string[]) {
    this.count(1);
    for (const u of history) this.push({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
  }

  private count(delta: number) {
    const key = positionKey(this.chess);
    this.seen.set(key, (this.seen.get(key) ?? 0) + delta);
  }

  push(m: { from: string; to: string; promotion?: string }) {
    this.chess.move(m);
    this.count(1);
  }

  pop() {
    this.count(-1);
    this.chess.undo();
  }

  /** How often the current position has occurred, this time included. */
  occurrences() {
    return this.seen.get(positionKey(this.chess)) ?? 0;
  }

  halfmoveClock() {
    return Number(this.chess.fen().split(" ")[4]) || 0;
  }
}

/** New node for the current position. Inside the search, a single repetition counts as a draw. */
function makeNode(game: Game, inSearch: boolean) {
  const moves = game.chess.moves({ verbose: true });
  if (moves.length === 0) return new Node(game.chess.inCheck() ? -1 : 0);
  if (game.chess.isInsufficientMaterial() || game.halfmoveClock() >= 100 || game.occurrences() >= (inSearch ? 2 : 3)) {
    return new Node(0);
  }
  return new Node(null, moves);
}

export class Search {
  private root: Node | null = null;
  private rootHistory: string[] = [];
  private planes = new Float32Array(NUM_PLANES * 64);

  private evaluate: Evaluate;
  private cPuct: number;
  private fpuReduction: number;

  constructor(evaluate: Evaluate, cPuct = 1.75, fpuReduction = 0.3) {
    this.evaluate = evaluate;
    this.cPuct = cPuct;
    this.fpuReduction = fpuReduction;
  }

  /** Forget the tree (for a new game). */
  reset() {
    this.root = null;
    this.rootHistory = [];
  }

  /** Reuse the subtree for `history` if it continues the game the tree was built for. */
  private reuse(history: string[]) {
    const old = this.rootHistory;
    let node = this.root;
    if (node && history.length >= old.length && old.every((u, i) => history[i] === u)) {
      for (const u of history.slice(old.length)) {
        if (!node || !node.expanded) {
          node = null;
          break;
        }
        const i = node.moves!.findIndex((m) => uciOf(m) === u);
        node = i >= 0 ? node.children[i] : null;
      }
    } else {
      node = null;
    }
    this.root = node && node.terminal === null ? node : null;
    this.rootHistory = history.slice();
  }

  private async expand(node: Node, game: Game, repetition: boolean) {
    const moves = node.pending ?? game.chess.moves({ verbose: true });
    const turn = game.chess.turn();
    const idx = Int32Array.from(moves, (m) => moveIndex(m, turn));
    writePlanes(game.chess, moves, repetition, this.planes);
    const { policy, value } = await this.evaluate(this.planes);
    let max = -Infinity;
    for (const i of idx) max = Math.max(max, policy[i]);
    const p = Float32Array.from(idx, (i) => Math.exp(policy[i] - max));
    const sum = p.reduce((a, b) => a + b, 0);
    for (let k = 0; k < p.length; k++) p[k] /= sum;
    node.expand(moves, idx, p, value);
    return value;
  }

  private backup(path: [Node, number][], value: number) {
    let v = -value; // the edge into the leaf belongs to the opponent of the leaf's side to move
    for (let k = path.length - 1; k >= 0; k--) {
      const [node, i] = path[k];
      node.record(i, v);
      v = -v;
    }
  }

  private async simulate(root: Node, game: Game) {
    let node = root;
    const path: [Node, number][] = [];
    while (node.expanded) {
      const i = node.select(this.cPuct, this.fpuReduction);
      game.push(node.moves![i]);
      path.push([node, i]);
      let child = node.children[i];
      if (!child) child = node.children[i] = makeNode(game, true);
      node = child;
      if (node.terminal !== null) break;
    }
    const value = node.terminal !== null ? node.terminal : await this.expand(node, game, false);
    this.backup(path, value);
    for (let k = 0; k < path.length; k++) game.pop();
  }

  async think(history: string[], opts: ThinkOptions): Promise<ThinkResult> {
    const started = performance.now();
    const game = new Game(history);
    this.reuse(history);
    if (!this.root) {
      this.root = makeNode(game, false);
      if (this.root.terminal !== null) throw new Error("the game is already over");
    }
    const root = this.root;
    if (!root.expanded) await this.expand(root, game, game.occurrences() >= 2);
    const moves = root.moves!;

    if (opts.sample) {
      let r = Math.random();
      let i = 0;
      while (i < moves.length - 1 && (r -= root.P[i]) > 0) i++;
      return this.result(root, i, 0);
    }

    let sims = 0;
    let lastReport = started;
    if (moves.length > 1) {
      while (sims < opts.sims && performance.now() - started < opts.ms) {
        await this.simulate(root, game);
        sims++;
        const now = performance.now();
        if (opts.onProgress && now - lastReport > 150) {
          lastReport = now;
          const b = this.bestIndex(root);
          opts.onProgress({ sims, uci: uciOf(moves[b]), san: moves[b].san, value: root.q(b) });
        }
      }
    }
    return this.result(root, this.bestIndex(root), sims);
  }

  private bestIndex(root: Node) {
    let best = 0;
    for (let i = 1; i < root.moves!.length; i++) {
      if (root.N[i] > root.N[best] || (root.N[i] === root.N[best] && root.P[i] > root.P[best])) best = i;
    }
    return best;
  }

  private result(root: Node, i: number, sims: number): ThinkResult {
    const moves = root.moves!;
    const total = root.N.reduce((a, b) => a + b, 0);
    const order = moves.map((_, k) => k).sort((a, b) => root.N[b] - root.N[a] || root.P[b] - root.P[a]);
    return {
      uci: uciOf(moves[i]),
      san: moves[i].san,
      value: root.N[i] > 0 ? root.q(i) : root.v,
      sims,
      candidates: order.slice(0, 5).map((k) => ({
        uci: uciOf(moves[k]),
        san: moves[k].san,
        share: total > 0 ? root.N[k] / total : root.P[k],
        q: root.q(k),
        prior: root.P[k],
      })),
    };
  }
}
