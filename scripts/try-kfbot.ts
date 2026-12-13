// Plays KF-bot's search on a few positions from the command line, to check it works:
//   node scripts/try-kfbot.ts [public/kfbot/kfbot.onnx]
import { readFileSync } from "node:fs";
import * as ort from "onnxruntime-web";
import { NUM_PLANES } from "../src/lib/kf/encode.ts";
import { Search } from "../src/lib/kf/search.ts";

ort.env.wasm.numThreads = 1;
const session = await ort.InferenceSession.create(new Uint8Array(readFileSync(process.argv[2] ?? "public/kfbot/kfbot.onnx")));
let evals = 0;
const search = new Search(async (planes) => {
  evals++;
  const out = await session.run({ planes: new ort.Tensor("float32", planes, [1, NUM_PLANES, 8, 8]) });
  return { policy: out.policy.data as Float32Array, value: (out.value.data as Float32Array)[0] };
});

// Scholar's mate set up: White to play Qxf7#
const mate = ["e2e4", "e7e5", "f1c4", "b8c6", "d1h5", "g8f6"];
let r = await search.think(mate, { sims: 200, ms: 20000 });
console.log(`mate in 1: plays ${r.san} (value ${r.value.toFixed(2)}, ${r.sims} sims)`);

search.reset();
const history: string[] = [];
const t0 = performance.now();
evals = 0;
const sans: string[] = [];
for (let ply = 0; ply < 8; ply++) {
  r = await search.think(history, { sims: 100, ms: 20000 });
  history.push(r.uci);
  sans.push(r.san);
}
const s = (performance.now() - t0) / 1000;
console.log(`opening: ${sans.join(" ")}`);
console.log(`${evals} network calls in ${s.toFixed(1)} s (${(evals / s).toFixed(0)}/s); last candidates:`,
  r.candidates.map((c) => `${c.san} ${(c.share * 100).toFixed(0)}%`).join(", "));
