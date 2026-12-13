// Web worker that runs KF-bot: downloads the network, runs it with onnxruntime-web
// (WebAssembly) and searches with it, so the page itself never freezes.
//
// in:  { type: "load", url }
//      { type: "think", id, history: string[] (UCI moves from the start), sims, ms, sample }
//      { type: "reset" }
// out: { type: "loading", loaded, total } | { type: "ready", threads } | { type: "error", message }
//      { type: "progress", id, sims, uci, san, value } | { type: "move", id, ...ThinkResult }
import * as ort from "onnxruntime-web/wasm";
import { NUM_MOVES, NUM_PLANES } from "./encode.ts";
import { Search } from "./search.ts";

// The WebAssembly runtime is bundled by Vite and served with the site.
// Several threads need a cross-origin-isolated page; otherwise onnxruntime uses one.
ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;

let session: ort.InferenceSession | null = null;
let search: Search | null = null;
const post = (msg: object) => (self as unknown as Worker).postMessage(msg);

async function load(url: string) {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`could not download the model (${res.status})`);
  const total = Number(res.headers.get("content-length")) || 0;
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;
  let lastPost = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    if (performance.now() - lastPost > 100) {
      lastPost = performance.now();
      post({ type: "loading", loaded, total });
    }
  }
  const bytes = new Uint8Array(loaded);
  let at = 0;
  for (const c of chunks) {
    bytes.set(c, at);
    at += c.length;
  }
  post({ type: "loading", loaded, total: loaded });
  session = await ort.InferenceSession.create(bytes, { executionProviders: ["wasm"] });
  const s = session;
  search = new Search(async (planes) => {
    const out = await s.run({ planes: new ort.Tensor("float32", planes, [1, NUM_PLANES, 8, 8]) });
    const policy = out.policy.data as Float32Array;
    if (policy.length !== NUM_MOVES) throw new Error("unexpected model output");
    return { policy, value: (out.value.data as Float32Array)[0] };
  });
  post({ type: "ready", threads: ort.env.wasm.numThreads });
}

// Messages are handled one at a time, in order.
let queue = Promise.resolve();
self.onmessage = (e: MessageEvent) => {
  const msg = e.data;
  queue = queue.then(async () => {
    try {
      if (msg.type === "load") await load(msg.url);
      else if (msg.type === "reset") search?.reset();
      else if (msg.type === "think") {
        if (!search) throw new Error("the model is not loaded yet");
        const result = await search.think(msg.history, {
          sims: msg.sims,
          ms: msg.ms,
          sample: msg.sample,
          onProgress: (p) => post({ type: "progress", id: msg.id, ...p }),
        });
        post({ type: "move", id: msg.id, ...result });
      }
    } catch (err) {
      post({ type: "error", id: msg.id, message: err instanceof Error ? err.message : String(err) });
    }
  });
};
