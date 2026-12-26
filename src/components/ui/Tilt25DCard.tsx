import { type ReactNode, useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

interface Tilt25DCardProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly maxTiltDeg?: number;
}

/**
 * Pure GPU 2.5D spatial card:
 * - On desktop fine-pointer devices: subtle spring-damped rotateX/rotateY depth (max ±5.5°)
 * - On touch / mobile devices: zero pointer listeners, zero jank, crisp native scrolling
 * - Respects prefers-reduced-motion automatically
 */
export function Tilt25DCard({
  children,
  className = '',
  maxTiltDeg = 5.5,
}: Tilt25DCardProps) {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 26, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 26, mass: 0.6 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse' || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width - 0.5;
    const yRatio = (e.clientY - rect.top) / rect.height - 0.5;
    rawRotateY.set(xRatio * maxTiltDeg * 2);
    rawRotateX.set(-yRatio * maxTiltDeg * 2);
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`stage-25d ${className}`}
    >
      <motion.div
        style={prefersReduced ? undefined : { rotateX, rotateY }}
        className="plane-25d relative h-full w-full"
      >
        {children}
      </motion.div>
    </div>
  );
}
