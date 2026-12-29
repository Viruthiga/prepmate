import { useEffect, useState } from "react";

/** A stopwatch in seconds that can be paused and reset. */
export function useElapsedTime() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  return {
    seconds,
    running,
    toggle: () => setRunning((value) => !value),
    reset: () => setSeconds(0),
  };
}
