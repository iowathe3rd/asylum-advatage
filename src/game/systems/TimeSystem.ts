import { GAME_END_HOUR, GAME_START_HOUR, REAL_SECONDS_PER_GAME_HOUR } from "@/game/config/constants";
import type { GameState, GameTime } from "@/types/game";

export class TimeSystem {
  private startRealTime: number;
  private paused = false;
  private pausedAt = 0;
  private pauseDuration = 0;

  constructor() {
    this.startRealTime = performance.now();
  }

  public getGameTime(): GameTime {
    if (this.paused) {
      return this.calculateTime(this.pausedAt);
    }
    return this.calculateTime(performance.now());
  }

  private calculateTime(now: number): GameTime {
    const elapsed = (now - this.startRealTime - this.pauseDuration) / 1000;
    const gameHours = elapsed / REAL_SECONDS_PER_GAME_HOUR;

    let totalHour = GAME_START_HOUR + gameHours;

    // Handle overnight wraparound (23:00 -> 0:00 -> 4:00)
    if (totalHour >= 24) {
      totalHour -= 24;
    }

    const hour = Math.floor(totalHour);
    const minute = Math.floor((totalHour - hour) * 60);
    const totalMinutes = Math.floor(gameHours * 60);

    return { hour, minute, totalMinutes };
  }

  public isGameOver(state: GameState): boolean {
    const time = state.time;

    // Check if it's past 4:00 AM
    if (time.hour >= GAME_END_HOUR && time.hour < GAME_START_HOUR) {
      return true;
    }

    // Check failure conditions
    if (state.failureState) {
      return true;
    }

    return false;
  }

  public pause(): void {
    if (!this.paused) {
      this.paused = true;
      this.pausedAt = performance.now();
    }
  }

  public resume(): void {
    if (this.paused) {
      this.pauseDuration += performance.now() - this.pausedAt;
      this.paused = false;
    }
  }

  public formatTime(time: GameTime): string {
    const h = time.hour.toString().padStart(2, "0");
    const m = time.minute.toString().padStart(2, "0");
    return `${h}:${m}`;
  }
}
