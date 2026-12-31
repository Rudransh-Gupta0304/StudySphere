import { useEffect, useState } from 'react';
import { animate, useReducedMotion } from 'motion/react';

export function AnimatedNumber({ value, decimals = 0, suffix = '', prefix = '' }) {
  const prefersReducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    const controls = animate(0, value, {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayValue(latest),
    });

    return () => controls.stop();
  }, [value, prefersReducedMotion]);

  const activeValue = prefersReducedMotion ? value : displayValue;
  const formatted =
    decimals > 0 ? activeValue.toFixed(decimals) : Math.round(activeValue);

  return (
    <span>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
