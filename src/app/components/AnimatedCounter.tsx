import React from 'react';
import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionValue, useSpring } from 'motion/react';

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
  formatFn?: (v: number) => string;
}

export function AnimatedCounter({
  value,
  duration = 1.5,
  suffix = '',
  prefix = '',
  className = '',
  formatFn,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, { duration: duration * 1000, bounce: 0 });
  const [display, setDisplay] = useState('0');

  useEffect(() => {
    if (isInView) {
      motionValue.set(value);
    }
  }, [isInView, value, motionValue]);

  useEffect(() => {
    return springValue.on('change', (latest) => {
      const rounded = Math.round(latest);
      if (formatFn) {
        setDisplay(formatFn(rounded));
      } else if (rounded >= 1000) {
        setDisplay(rounded.toLocaleString('en-IN'));
      } else {
        setDisplay(String(rounded));
      }
    });
  }, [springValue, formatFn]);

  return (
    <span ref={ref} className={className}>
      {prefix}{display}{suffix}
    </span>
  );
}
