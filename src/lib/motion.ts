import type { Transition, Variants } from 'framer-motion';

/**
 * Locked Motion Language Spec ("Premium" Calm-Luxury Clinical Personality)
 * - Easing Out (Enter/Land): cubic-bezier(0.22, 1, 0.36, 1) — smooth deceleration, 0% goofy bounce
 * - Easing In (Exit): cubic-bezier(0.7, 0, 0.84, 0)
 * - Base Timing Unit: 0.2s (micro: 0.18s, UI switch: 0.35s, hero stage: 0.52s)
 * - Strictly GPU-composited properties only (transform, opacity) for locked 60fps on mobile.
 */
export const EASE_PREMIUM_OUT = [0.22, 1, 0.36, 1] as const;
export const EASE_PREMIUM_IN = [0.7, 0, 0.84, 0] as const;

export const SPRING_TACTILE: Transition = {
  type: 'spring',
  stiffness: 340,
  damping: 32,
  mass: 0.85,
};

export const SPRING_SHEET: Transition = {
  type: 'spring',
  stiffness: 320,
  damping: 34,
  mass: 0.9,
};

export const TRANSITION_MICRO: Transition = {
  duration: 0.18,
  ease: EASE_PREMIUM_OUT,
};

export const TRANSITION_WING: Transition = {
  duration: 0.36,
  ease: EASE_PREMIUM_OUT,
};

export const TRANSITION_HERO: Transition = {
  duration: 0.52,
  ease: EASE_PREMIUM_OUT,
};

export const STAGGER_CONTAINER: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.04,
    },
  },
};

export const FADE_UP_ITEM: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.42,
      ease: EASE_PREMIUM_OUT,
    },
  },
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.18 as const,
};
