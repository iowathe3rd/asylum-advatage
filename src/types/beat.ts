export type BeatPayload = {
  tick: number;
  bpm: number;
  intensity: number;
  timestamp: number;
};

export type BeatWorkerMessage =
  | { type: "INIT"; bpm: number }
  | { type: "SET_BPM"; bpm: number }
  | { type: "BEAT"; payload: BeatPayload };
