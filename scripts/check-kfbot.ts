// Checks that the browser port of KF-bot matches the Python code, using the test file that
// `python -m chessnet.export_web ... --test kfbot_test.json` writes:
//   node scripts/check-kfbot.ts <kfbot_test.json> [public/kfbot/kfbot.onnx]
import { readFileSync } from "node:fs";
import { Chess } from "chess.js";
import * as ort from "onnxruntime-web";
import { NUM_PLANES, moveIndex, positionKey, writePlanes } from "../src/lib/kf/encode.ts";

const [testPath, modelPath = "public/kfbot/kfbot.onnx"] = process.argv.slice(2);
const { positions } = JSON.parse(readFileSync(testPath, "utf8"));
ort.env.wasm.numThreads = 1;
const session = await ort.InferenceSession.create(new Uint8Array(readFileSync(modelPath)));

let bad = 0;
const t0 = performance.now();
for (const [k, pos] of positions.entries()) {
  const game = new Chess();
  const seen = new Map<string, number>([[positionKey(game), 1]]);
  for (const u of pos.moves) {
    game.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    const key = positionKey(game);
    seen.set(key, (seen.get(key) ?? 0) + 1);
  }
  const legal = game.moves({ verbose: true });
  const planes = new Float32Array(NUM_PLANES * 64);
  writePlanes(game, legal, (seen.get(positionKey(game)) ?? 0) >= 2, planes);
  const want = pos.planes.split(",").filter(Boolean).map(Number);
  const diff = want.findIndex((v: number, i: number) => Math.abs(v - planes[i]) > 1e-6);
  const idx = legal.map((m) => moveIndex(m, game.turn())).sort((a, b) => a - b);
  const idxOk = JSON.stringify(idx) === JSON.stringify(pos.legal_idx);
  const out = await session.run({ planes: new ort.Tensor("float32", planes, [1, NUM_PLANES, 8, 8]) });
  const logits = out.policy.data as Float32Array;
  const best = idx.reduce((a, b) => (logits[b] > logits[a] ? b : a));
  const value = (out.value.data as Float32Array)[0];
  const ok = diff < 0 && idxOk && best === pos.best_idx && Math.abs(value - pos.value) < 1e-3;
  if (!ok) {
    bad++;
    console.log(`#${k} ${pos.fen}: planes ${diff < 0 ? "ok" : `differ at ${diff} (plane ${Math.floor(diff / 64)})`}, ` +
      `moves ${idxOk ? "ok" : "differ"}, best ${best} vs ${pos.best_idx}, value ${value.toFixed(4)} vs ${pos.value.toFixed(4)}`);
  }
}
const ms = (performance.now() - t0) / positions.length;
console.log(`${positions.length - bad}/${positions.length} positions match (${ms.toFixed(1)} ms per position)`);
process.exit(bad ? 1 : 0);
