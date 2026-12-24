import { useEffect, useRef, useState } from 'react';

const query = '(prefers-reduced-motion: reduce)';
export const prefersCalm = () => typeof matchMedia === 'function' && matchMedia(query).matches;

/** Calls `step` with seconds since the last frame while `running`. */
export function useFrames(running: boolean, step: (seconds: number) => void) {
  const latest = useRef(step);
  latest.current = step;
  useEffect(() => {
    if (!running) return;
    let id = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const seconds = Math.min(0.05, (now - last) / 1000);
      last = now;
      latest.current(seconds);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [running]);
}

/** A looping clock in seconds for background movement. Stands still for people who ask for less motion. */
export function useClock(running = true) {
  const [time, setTime] = useState(0);
  useFrames(running && !prefersCalm(), (dt) => setTime((t) => t + dt));
  return time;
}

/** Adds up `rate` per second, so a change of speed never makes moving things jump. */
export function useFlow(rate: number) {
  const [flow, setFlow] = useState(0);
  useFrames(rate > 0 && !prefersCalm(), (dt) => setFlow((f) => f + dt * rate));
  return flow;
}

/** Eases towards `target`; jumps there when less motion is asked for. */
export function useEased(target: number, speed = 3) {
  const [value, setValue] = useState(target);
  const moving = Math.abs(target - value) > 0.002;
  useFrames(moving, (dt) =>
    setValue((v) => {
      if (prefersCalm()) return target;
      const next = v + (target - v) * Math.min(1, dt * speed);
      return Math.abs(target - next) < 0.003 ? target : next;
    }),
  );
  return value;
}
