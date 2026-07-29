import { useEffect, useState } from "react";
import { AppState } from "react-native";

/**
 * Re-renders on an interval so countdown displays stay live, and resyncs
 * immediately when the app returns to the foreground (timers are throttled or
 * paused while backgrounded).
 *
 * @param intervalMs how often to tick — use 1000 for second-precision displays,
 *   60000 for lists showing only days/hours.
 */
export function useCountdownTick(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") setNow(Date.now());
    });
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [intervalMs]);

  return now;
}
