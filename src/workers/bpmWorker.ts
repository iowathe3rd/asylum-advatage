import type { BeatPayload, BeatWorkerMessage } from "@/types/beat";

let bpm = 122;
let tick = 0;
let intensity = 0;
let timer: ReturnType<typeof setInterval> | null = null;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

function emitBeat() {
  const payload: BeatPayload = {
    tick: tick++,
    bpm,
    intensity,
    timestamp: performance.now(),
  };

  postMessage({ type: "BEAT", payload } satisfies BeatWorkerMessage);
}

function reschedule() {
  if (timer) {
    clearInterval(timer);
  }

  const interval = clamp(60_000 / bpm, 60_000 / 180, 60_000 / 60);
  intensity = clamp((bpm - 90) / 70, 0, 1);

  timer = setInterval(emitBeat, interval);
}

self.addEventListener("message", (event: MessageEvent<BeatWorkerMessage>) => {
  const message = event.data;

  switch (message?.type) {
    case "INIT":
    case "SET_BPM":
      bpm = message.bpm;
      reschedule();
      break;
    default:
      break;
  }
});

reschedule();
