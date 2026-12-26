import { useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Calculator, CheckCircle2, ShieldCheck } from 'lucide-react';
import { WINGS, WING_ORDER } from '../data/clinicData';
import type { WingId } from '../types/clinic.types';
import { Tilt25DCard } from '@/components/ui/Tilt25DCard';
import { SmartImage } from '@/components/ui/SmartImage';
import { EASE_PREMIUM_OUT, TRANSITION_HERO, TRANSITION_WING } from '@/lib/motion';

interface HeroStage25DProps {
  readonly activeWing: WingId;
  readonly onSelectWing: (wing: WingId) => void;
  readonly onOpenBooking: () => void;
  readonly onJumpToEstimator: () => void;
}

export function HeroStage25D({
  activeWing,
  onSelectWing,
  onOpenBooking,
  onJumpToEstimator,
}: HeroStage25DProps) {
  const wing = WINGS[activeWing];
  const prefersReduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);

  // Subtle GPU-only scroll parallax on mobile & desktop for 2.5D floating planes
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end start'],
  });
  const floatObjY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const metricBadgeY = useTransform(scrollYProgress, [0, 1], [0, 22]);

  return (
    <section
      id="top"
      ref={stageRef}
      className="bg-clinic-radial relative overflow-x-clip pb-16 pt-8 sm:pb-24 sm:pt-12 lg:pt-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={wing.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={TRANSITION_WING}
              >
                {/* Wing Eyebrow Pill */}
                <div
                  className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold tracking-wide"
                  style={{
                    backgroundColor: 'var(--wing-accent-soft)',
                    borderColor: 'var(--wing-accent-tint)',
                    color: 'var(--wing-accent)',
                  }}
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{wing.eyebrow}</span>
                </div>

                {/* Editorial Display Headline */}
                <h1 className="mt-6 font-editorial text-[2.6rem] font-medium leading-[1.08] tracking-[-0.028em] text-[#141514] sm:text-[3.5rem] lg:text-[4rem]">
                  {wing.headlinePrefix}
                  <em
                    className="italic font-normal transition-colors duration-300"
                    style={{ color: 'var(--wing-accent)' }}
                  >
                    {wing.headlineEmphasis}
                  </em>
                  {wing.headlineSuffix}
                </h1>

                {/* Strict 45–65ch Optimal Reading Measure */}
                <p className="mt-5 max-w-[54ch] text-base leading-[1.65] text-[#4E524F] sm:text-lg">
                  {wing.description}
                </p>

                {/* Primary & Interactive Tool CTAs (44px+ Touch Targets) */}
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={onJumpToEstimator}
                    className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold text-white shadow-md transition-transform hover:brightness-110 active:scale-[0.98]"
                    style={{ backgroundColor: 'var(--wing-accent)' }}
                  >
                    <Calculator className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {activeWing === 'hair'
                        ? 'Calculate My Grafts'
                        : activeWing === 'skin'
                          ? 'Match Skin Protocol'
                          : 'Design My Smile'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenBooking}
                    className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-black/14 bg-white px-7 py-3.5 text-sm font-semibold text-[#141514] shadow-xs transition-all hover:border-black/28 hover:bg-[#F3EFE9] active:scale-[0.98]"
                  >
                    <span>Book Private Consultation</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Live Clinical Telemetry Strip */}
                <div className="mt-10 grid grid-cols-2 gap-4 border-t border-black/8 pt-6 sm:max-w-md">
                  {wing.heroMetrics.map((metric) => (
                    <div key={metric.label}>
                      <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[#6C706D]">
                        {metric.label}
                      </p>
                      <p className="mt-1 font-editorial text-3xl font-medium text-[#141514]">
                        {metric.value}
                      </p>
                      <p className="mt-0.5 text-xs text-[#4E524F]">{metric.subtext}</p>
                    </div>
                  ))}
                </div>

                {/* Subtle 3-Specialty Discovery Hint */}
                <div className="mt-8 flex flex-wrap items-center gap-2 text-xs text-[#6C706D]">
                  <span className="font-medium text-[#141514]">Three Specialist Wings:</span>
                  {WING_ORDER.map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onSelectWing(id)}
                      className={`rounded-full px-2.5 py-1 transition-colors ${
                        id === activeWing
                          ? 'bg-[#141514] font-medium text-white'
                          : 'bg-black/5 text-[#4E524F] hover:bg-black/10'
                      }`}
                    >
                      {WINGS[id].shortLabel}
                    </button>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* 2.5D Spatial Visual Stage (Pure GPU Perspective + Floating 3D Clinical Render) */}
          <div className="relative lg:col-span-6">
            <Tilt25DCard maxTiltDeg={5} className="mx-auto max-w-[460px] lg:max-w-[520px]">
              {/* Back Ambient Aura Plane */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[40px] opacity-75 blur-2xl transition-colors duration-500"
                style={{
                  background:
                    'radial-gradient(circle at 70% 25%, var(--wing-glow), transparent 70%)',
                  transform: 'translateZ(-30px)',
                }}
              />

              {/* Primary Editorial Portrait Frame (Aspect 4:5 Locked — Zero CLS) */}
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[32px] border border-white/70 bg-[#EAE4DB] shadow-[0_28px_70px_-24px_rgba(20,21,20,0.28)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={wing.heroImage}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.99 }}
                    transition={TRANSITION_HERO}
                    className="h-full w-full"
                  >
                    <SmartImage
                      src={wing.heroImage}
                      alt={wing.heroAlt}
                      priority
                      objectPosition="center top"
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Subtle bottom gradient for foreground legibility */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#121413]/55 via-[#121413]/15 to-transparent"
                />

                {/* Bottom Inside Frame Doctor Verification Chip */}
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-2xl bg-[#121413]/72 px-4 py-3 text-white backdrop-blur-md">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold tracking-wide">
                      {wing.specialist.name}
                    </p>
                    <p className="truncate text-[11px] text-white/75">
                      {wing.specialist.role}
                    </p>
                  </div>
                  <span
                    className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white"
                    style={{ backgroundColor: 'var(--wing-accent)' }}
                  >
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Verified
                  </span>
                </div>
              </div>

              {/* Floating 2.5D Plane #1: Top-Left Glass Clinical Telemetry Badge */}
              <motion.div
                style={{
                  y: prefersReduced ? 0 : metricBadgeY,
                  transform: 'translateZ(38px)',
                }}
                className="glass-clinical absolute -left-2 top-5 z-20 max-w-[195px] rounded-2xl p-3.5 sm:-left-6 sm:top-8"
              >
                <span className="block font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-[#6C706D]">
                  Active Suite
                </span>
                <p className="mt-0.5 text-sm font-semibold text-[#141514]">
                  {wing.fullName}
                </p>
                <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium" style={{ color: 'var(--wing-accent)' }}>
                  <span className="h-2 w-2 rounded-full animate-pulse" style={{ backgroundColor: 'var(--wing-accent)' }} />
                  <span>Same-week slots open</span>
                </div>
              </motion.div>

              {/* Floating 2.5D Plane #2: Bottom-Right 3D Clinical Object Card */}
              <motion.div
                style={{
                  y: prefersReduced ? 0 : floatObjY,
                  transform: 'translateZ(56px)',
                }}
                animate={
                  prefersReduced
                    ? undefined
                    : {
                        y: [0, -7, 0],
                      }
                }
                transition={{
                  duration: 4.6,
                  repeat: Infinity,
                  ease: EASE_PREMIUM_OUT,
                }}
                className="glass-clinical absolute -right-2 bottom-20 z-20 flex w-[172px] flex-col rounded-2xl p-2.5 sm:-right-7 sm:bottom-24 sm:w-[196px]"
              >
                <div className="aspect-square w-full overflow-hidden rounded-xl bg-[#F6F3EE]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={wing.floatingObjectImage}
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.94 }}
                      transition={TRANSITION_WING}
                      className="h-full w-full"
                    >
                      <SmartImage
                        src={wing.floatingObjectImage}
                        alt={wing.floatingObjectLabel}
                        priority
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="mt-2 px-1">
                  <p className="truncate text-xs font-semibold text-[#141514]">
                    {wing.floatingObjectLabel}
                  </p>
                  <p
                    className="font-mono-tabular mt-0.5 truncate text-[10px] font-medium"
                    style={{ color: 'var(--wing-accent)' }}
                  >
                    {wing.floatingObjectTag}
                  </p>
                </div>
              </motion.div>
            </Tilt25DCard>
          </div>
        </div>
      </div>
    </section>
  );
}
