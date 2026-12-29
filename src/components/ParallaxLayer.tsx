import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

interface ParallaxMediaProps {
  children: React.ReactNode;
  offset?: number;
  scale?: number;
  className?: string;
}

/**
 * Smooth, compositor-only vertical parallax wrapper for framed images/visuals.
 * Automatically scales inner media slightly so vertical travel never exposes edges,
 * and disables motion when the user prefers reduced motion.
 */
export const ParallaxMedia: React.FC<ParallaxMediaProps> = ({
  children,
  offset = 20,
  scale = 1.08,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [0, 0] : [-offset, offset]
  );

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${className}`}>
      <motion.div
        style={{
          y,
          scale: prefersReduced ? 1 : scale,
          willChange: prefersReduced ? undefined : 'transform',
        }}
        className="w-full h-full"
      >
        {children}
      </motion.div>
    </div>
  );
};

interface ParallaxLayerProps {
  children?: React.ReactNode;
  offset?: number;
  className?: string;
  'aria-hidden'?: boolean;
}

/**
 * Lightweight parallax container for background ambient glows and grid layers.
 */
export const ParallaxLayer: React.FC<ParallaxLayerProps> = ({
  children,
  offset = 40,
  className = '',
  'aria-hidden': ariaHidden,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [0, 0] : [-offset, offset]
  );

  return (
    <motion.div
      ref={ref}
      aria-hidden={ariaHidden}
      style={{
        y,
        willChange: prefersReduced ? undefined : 'transform',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
