// Hearing on this device, with no key: the same open speech model the PC app
// uses (Moonshine, through transformers.js), run inside the browser. A Quest
// headset's browser can't turn speech into words by itself, so without this
// a missing or dead key left the headset deaf (Meta's review,
// VRC.Quest.Functional.3). The recording never leaves the device; the library
// and the model are downloaded once (about 60 MB) and kept by the browser.
(function () {
  const LIB = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js";
  const MODEL = "onnx-community/moonshine-base-ONNX";
  let asr = null;
  let loaded = false;

  function load() {
    if (!asr) {
      asr = import(LIB).then((t) => t.pipeline("automatic-speech-recognition", MODEL, { dtype: "q8", device: "wasm" }));
      asr.then(() => { loaded = true; }, () => { asr = null; });
    }
    return asr;
  }

  /** A recording (any format the browser plays) as 16 kHz mono samples. */
  async function samples(b64) {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    try {
      const buf = await ctx.decodeAudioData(bytes.buffer);
      const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(buf.duration * 16000)), 16000);
      const src = off.createBufferSource();
      src.buffer = buf;
      src.connect(off.destination);
      src.start();
      return (await off.startRendering()).getChannelData(0);
    } finally {
      ctx.close?.();
    }
  }

  window.IzukiEars = {
    /** Whether the model is already loaded (no first-time wait). */
    ready: () => loaded,
    /** Start the one-time download early, so the first words aren't slow. */
    warm: () => load().then(() => true, () => false),
    /** The words in a recording ({ b64, type }), or "" when nobody spoke. */
    async hear(audio) {
      let run;
      try {
        run = await load();
      } catch {
        throw new Error("I couldn't get hearing ready on this device. Check the internet connection and try again, or type instead.");
      }
      const out = await run(await samples(audio.b64));
      return String((out && out.text) || "").trim();
    },
  };
})();
