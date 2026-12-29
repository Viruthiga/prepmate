import { useEffect, useRef, useState } from "react";

const secondsUntil = (endsAt) => Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));

/** Counts down to a timestamp and calls onExpire once. It stays right if the tab was asleep. */
export function useCountdown(endsAt, onExpire) {
  const [remaining, setRemaining] = useState(() => secondsUntil(endsAt));
  const expire = useRef(onExpire);

  useEffect(() => {
    expire.current = onExpire;
  });

  useEffect(() => {
    let done = false;
    const tick = () => {
      const left = secondsUntil(endsAt);
      setRemaining(left);
      if (left === 0 && !done) {
        done = true;
        clearInterval(id);
        expire.current();
      }
    };
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [endsAt]);

  return remaining;
}
