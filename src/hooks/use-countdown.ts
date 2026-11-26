"use client";

import { useEffect, useRef, useState } from "react";

/** Counts down to a server-issued deadline; the server stays authoritative on submit. */
export function useCountdown(deadline: string | undefined, onExpire?: () => void) {
  const target = deadline ? new Date(deadline).getTime() : 0;
  const [left, setLeft] = useState(() => Math.max(0, Math.floor((target - Date.now()) / 1000)));
  const fired = useRef(false);
  const expireRef = useRef(onExpire);
  useEffect(() => {
    expireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (!target) return;
    fired.current = false;
    const tick = () => {
      const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      setLeft(s);
      if (s === 0 && !fired.current) {
        fired.current = true;
        expireRef.current?.();
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  return { secondsLeft: left, label: `${mm}:${ss}` };
}
