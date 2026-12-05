import React, { useEffect, useRef, useState } from 'react';
import { useInView, useSpring } from 'framer-motion';

interface AnimatedCounterProps {
  value: number;
  formatter?: (n: number) => string;
  className?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  formatter = (n) => Math.round(n).toLocaleString('pl-PL'),
  className = '',
}) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, margin: '-10px' });
  const spring = useSpring(value, { stiffness: 120, damping: 24, restDelta: 0.001 });
  const [display, setDisplay] = useState(formatter(value));

  useEffect(() => {
    const unsub = spring.on('change', (latest) => {
      setDisplay(formatter(latest));
    });
    return () => unsub();
  }, [spring, formatter]);

  useEffect(() => {
    if (inView) {
      spring.set(value);
      // Guarantee exact settled display value
      const timer = setTimeout(() => setDisplay(formatter(value)), 650);
      return () => clearTimeout(timer);
    }
  }, [inView, value, spring, formatter]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {display}
    </span>
  );
};
