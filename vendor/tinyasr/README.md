# tinyasr, Arabic only

Speech recognition that runs in the browser, on the device. Unchanged files from https://github.com/dkaraush/tinyasr,
commit 82df8aaa266baacd80f54f80459028dd24e55b31.

- `tinyasr.wasm`, `tinyasr-relaxed.wasm`, `ar.tzf.gz`: Apache License 2.0 (`LICENSE`). The model was trained mainly on YODAS v3 (ESPnet, CC BY 3.0).
- `silero_vad.onnx.gz`: Silero VAD, MIT, https://github.com/snakers4/silero-vad

Used by `js/speech/ear.js` and `js/speech/ear_worker.js`.
