"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Stagger offset in seconds. */
  delay?: number;
  /** Animate on mount (hero) instead of on scroll into view. */
  immediate?: boolean;
}

/**
 * One restrained entrance motion, used across the page.
 * Animates opacity and transform only, and renders statically
 * when the user prefers reduced motion.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  immediate = false,
}: RevealProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const transition = {
    duration: 0.8,
    delay,
    ease: [0.22, 1, 0.36, 1] as const,
  };

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      {...(immediate
        ? { animate: { opacity: 1, y: 0 } }
        : {
            whileInView: { opacity: 1, y: 0 },
            viewport: { once: true, margin: "-64px" },
          })}
      transition={transition}
    >
      {children}
    </motion.div>
  );
}
