import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

export const AnimatedCounter = ({ value, prefix = '', suffix = '', durationMs = 900 }) => {
  const prefersReducedMotion = useReducedMotion();
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      return undefined;
    }

    let frameId;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * target));
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [target, durationMs, prefersReducedMotion]);

  const shown = prefersReducedMotion ? target : display;

  return (
    <span className="tabular-nums">
      {prefix}
      {shown.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
};

export default AnimatedCounter;
