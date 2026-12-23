# Recitation Coach engine (self-hosted)

Used by the Recitation Coach page (`app/#coach`). Everything runs in the reader's browser; no audio leaves the device.

| File | Source | Licence |
|---|---|---|
| `tilawa-web.mjs` | `@tilawa/core` 2.5.1 web entry + `onnxruntime-web` 1.30.0 JS, bundled with esbuild (`onnxruntime-web/all` aliased to `onnxruntime-web/wasm`) | MIT (Tilawa), MIT (ONNX Runtime) |
| `v3/models/tilawa-v3-lite-c16-l256-int8/1/model.onnx` | tilawa.dev, sha256 `532f6195…9533a` (checked against the @tilawa/core registry) | MIT |
| `v3/models/tilawa-v5-word-microscope-int8/1/model.onnx` | tilawa.dev, sha256 `419d9d50…58013` | MIT |
| `v3/reference/ref-v3.json` | `@tilawa/core/assets/ref-v3.json` (Tanzil Uthmani via quran-transcript), sha256 `9e9cdfa8…5ed077` | MIT |
| `v3/runtime/ort/1.30.0/ort-wasm-simd-threaded.{mjs,wasm}` | `onnxruntime-web` 1.30.0 dist | MIT |
| `words/<surah>.json` | Words of each ayah, split from `ref-v3.json` (no changes to the text) | as above |

Tilawa's notices are in `NOTICE-tilawa.md` and `LICENSE-tilawa.txt`. Telemetry is turned off (`telemetry: false`).
The page loads the model and reference through Tilawa, which checks each file's sha256 and keeps it in the Cache API (`tilawa-models`).
