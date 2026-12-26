import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Clock, Shield, Sparkles } from 'lucide-react';
import { WING_ORDER, WINGS } from '@/features/clinic-wings/data/clinicData';
import type { BookingPrefill, WingId } from '@/features/clinic-wings/types/clinic.types';
import {
  calculateHairGraftPlan,
  calculateSkinProtocol,
  calculateSmilePlan,
  type ArchSelection,
  type DentalGoal,
  type DensityPreference,
  type HairTechnique,
  type NorwoodStage,
  type SkinConcern,
  type SkinSensitivity,
  type SmileShade,
} from '../logic/estimators.logic';
import { TRANSITION_WING } from '@/lib/motion';

interface WingEstimatorProps {
  readonly activeWing: WingId;
  readonly onSelectWing: (wing: WingId) => void;
  readonly onLockEstimate: (prefill: BookingPrefill) => void;
}

/**
 * Clean medical top-down Norwood Stage SVG schematic (renders instantly, <2KB, zero lag)
 */
function NorwoodScalpSchematic({ stage }: { readonly stage: NorwoodStage }) {
  // Coverage parameters per Norwood stage
  const templeRecession = stage <= 1 ? 0 : (stage - 1) * 7;
  const crownRadius = stage >= 4 ? (stage - 3) * 7.5 : 0;
  const bridgeOpacity = stage >= 6 ? 0.12 : stage === 5 ? 0.45 : 0.92;

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-black/8 bg-[#FAF8F5] p-4">
      <svg
        viewBox="0 0 120 120"
        className="h-20 w-20 shrink-0"
        role="img"
        aria-label={`Norwood Stage ${stage} scalp coverage schematic`}
      >
        {/* Head outline */}
        <ellipse cx="60" cy="60" rx="38" ry="46" fill="#F2E6D8" stroke="#141514" strokeOpacity="0.18" strokeWidth="1.5" />
        {/* Hair base coverage */}
        <path
          d={`M 25 ${38 + templeRecession * 0.45}
              Q 40 ${24 + templeRecession * 0.85}, 60 ${22 + templeRecession * 0.5}
              Q 80 ${24 + templeRecession * 0.85}, 95 ${38 + templeRecession * 0.45}
              C 100 68, 92 102, 60 105
              C 28 102, 20 68, 25 ${38 + templeRecession * 0.45} Z`}
          fill="#185D47"
          fillOpacity={bridgeOpacity}
          style={{ transition: 'all 220ms ease-out' }}
        />
        {/* Donor safe horseshoe zone (always strong) */}
        <path
          d="M 23 56 C 21 84, 34 105, 60 106 C 86 105, 99 84, 97 56 C 92 78, 80 91, 60 92 C 40 91, 28 78, 23 56 Z"
          fill="#124736"
        />
        {/* Crown thinning highlight */}
        {crownRadius > 0 && (
          <ellipse
            cx="60"
            cy="70"
            rx={crownRadius}
            ry={crownRadius * 0.85}
            fill="#F2E6D8"
            fillOpacity="0.9"
            style={{ transition: 'all 220ms ease-out' }}
          />
        )}
        {/* Frontal target zone ring */}
        {stage >= 2 && (
          <ellipse
            cx="60"
            cy={30 + templeRecession * 0.3}
            rx={18 + stage * 1.8}
            ry={8 + stage * 1.1}
            fill="none"
            stroke="#288164"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
        )}
      </svg>

      <div className="min-w-0">
        <span className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#185D47]">
          Norwood Stage {stage} / 7
        </span>
        <p className="mt-1 text-xs leading-relaxed text-[#4E524F]">
          Seen from above. The dashed line is where grafts would go, the dark band at the back is where they come from.
        </p>
      </div>
    </div>
  );
}

const SKIN_CONCERNS: readonly { id: SkinConcern; label: string; hint: string }[] = [
  { id: 'glass-glow', label: 'Dull or dry skin', hint: 'A fresher look' },
  { id: 'pigmentation', label: 'Pigmentation', hint: 'Melasma, sun spots, marks' },
  { id: 'acne-scars', label: 'Acne scars and pores', hint: 'Pitted or rough skin' },
  { id: 'anti-aging', label: 'Loose skin', hint: 'Jawline and lower face' },
  { id: 'laser-hair', label: 'Laser hair removal', hint: 'Face or body' },
];

const DENTAL_GOALS: readonly { id: DentalGoal; label: string; hint: string }[] = [
  { id: 'veneers', label: 'Veneers', hint: 'Shape and shade' },
  { id: 'aligners', label: 'Clear aligners', hint: 'Straighter teeth' },
  { id: 'whitening', label: 'Whitening', hint: '60 minutes' },
  { id: 'implants', label: 'Implants', hint: 'Missing teeth' },
];

const SMILE_SHADES: readonly { id: SmileShade; label: string; swatch: string }[] = [
  { id: 'natural-pearl', label: 'Natural (BL4)', swatch: '#F6F1E6' },
  { id: 'swiss-bright', label: 'Bright (BL3)', swatch: '#FAF8F3' },
  { id: 'editorial-white', label: 'Very bright (BL2)', swatch: '#FFFFFF' },
];

export function WingEstimator({
  activeWing,
  onSelectWing,
  onLockEstimate,
}: WingEstimatorProps) {
  // Hair Estimator State
  const [norwoodStage, setNorwoodStage] = useState<NorwoodStage>(3);
  const [hairTech, setHairTech] = useState<HairTechnique>('sapphire-fue');
  const [density, setDensity] = useState<DensityPreference>('natural');

  // Skin Estimator State
  const [skinConcern, setSkinConcern] = useState<SkinConcern>('glass-glow');
  const [skinSensitivity, setSkinSensitivity] = useState<SkinSensitivity>('balanced');

  // Dental Estimator State
  const [dentalGoal, setDentalGoal] = useState<DentalGoal>('veneers');
  const [smileShade, setSmileShade] = useState<SmileShade>('swiss-bright');
  const [dentalArch, setDentalArch] = useState<ArchSelection>('upper');

  const hairResult = useMemo(
    () => calculateHairGraftPlan({ stage: norwoodStage, technique: hairTech, density }),
    [norwoodStage, hairTech, density],
  );
  const skinResult = useMemo(
    () => calculateSkinProtocol({ concern: skinConcern, sensitivity: skinSensitivity }),
    [skinConcern, skinSensitivity],
  );
  const dentalResult = useMemo(
    () => calculateSmilePlan({ goal: dentalGoal, shade: smileShade, arch: dentalArch }),
    [dentalGoal, smileShade, dentalArch],
  );

  const wing = WINGS[activeWing];

  return (
    <section
      id="estimator"
      className="scroll-mt-24 border-y border-black/8 bg-[#F3EFE9]/70 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span
              className="font-mono-tabular text-xs font-medium uppercase tracking-[0.18em]"
              style={{ color: 'var(--wing-accent)' }}
            >
              Instant estimate
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-medium tracking-tight text-[#141514] sm:text-4xl lg:text-[2.75rem]">
              {wing.estimatorTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4E524F]">
              {wing.estimatorSubtitle}
            </p>
          </div>

          <div className="inline-flex self-start rounded-full border border-black/10 bg-white p-1 shadow-xs">
            {WING_ORDER.map((id) => {
              const selected = id === activeWing;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectWing(id)}
                  className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    selected ? 'text-white' : 'text-[#4E524F] hover:text-[#141514]'
                  }`}
                  style={selected ? { backgroundColor: 'var(--wing-accent)' } : undefined}
                >
                  {WINGS[id].shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Calculator Body */}
        <div className="mt-10">
          <AnimatePresence mode="wait">
            {/* ==================== HAIR GRAFT CALCULATOR ==================== */}
            {activeWing === 'hair' && (
              <motion.div
                key="est-hair"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={TRANSITION_WING}
                className="grid grid-cols-1 gap-6 lg:grid-cols-12"
              >
                {/* Controls */}
                <div className="space-y-6 rounded-[28px] border border-black/8 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="norwood-range" className="text-sm font-semibold text-[#141514]">
                        1. Your hair loss stage (Norwood scale)
                      </label>
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-[#E8F4EF] px-3 py-1 font-mono-tabular text-xs font-semibold text-[#185D47]">
                        Stage {norwoodStage}
                      </span>
                    </div>

                    <input
                      id="norwood-range"
                      type="range"
                      min={1}
                      max={7}
                      step={1}
                      value={norwoodStage}
                      onChange={(e) => setNorwoodStage(Number(e.target.value) as NorwoodStage)}
                      className="clinic-slider mt-2"
                    />
                    <div className="flex justify-between px-1 font-mono-tabular text-[11px] text-[#6C706D]">
                      {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setNorwoodStage(n as NorwoodStage)}
                          className={`min-h-[28px] min-w-[28px] rounded-md font-medium ${
                            norwoodStage === n ? 'bg-[#185D47] text-white' : 'hover:bg-black/5'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>

                  <NorwoodScalpSchematic stage={norwoodStage} />

                  {/* Technique Selector */}
                  <div>
                    <p className="text-sm font-semibold text-[#141514]">
                      2. Technique
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {(
                        [
                          { id: 'sapphire-fue', label: 'Sapphire FUE', sub: 'Larger areas' },
                          { id: 'dhi-micro', label: 'DHI Choi pen', sub: 'No-shave option' },
                          { id: 'hybrid-prp', label: 'FUE with PRP', sub: 'Adds PRP visits' },
                        ] as const
                      ).map((opt) => {
                        const active = hairTech === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setHairTech(opt.id)}
                            className={`flex min-h-[56px] flex-col items-start justify-center rounded-2xl border p-3.5 text-left transition-all active:scale-[0.98] ${
                              active
                                ? 'border-[#185D47] bg-[#E8F4EF]/70'
                                : 'border-black/10 bg-[#FAF8F5] hover:border-black/25'
                            }`}
                          >
                            <span className="text-sm font-semibold text-[#141514]">{opt.label}</span>
                            <span className="text-xs text-[#4E524F]">{opt.sub}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Density Toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/8 pt-4">
                    <span className="text-sm font-semibold text-[#141514]">3. Density</span>
                    <div className="inline-flex rounded-full border border-black/10 bg-[#FAF8F5] p-1">
                      {(
                        [
                          { id: 'natural', label: 'Natural' },
                          { id: 'high-density', label: 'Denser (+15% grafts)' },
                        ] as const
                      ).map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => setDensity(d.id)}
                          className={`min-h-[38px] rounded-full px-3.5 text-xs font-semibold transition-colors ${
                            density === d.id
                              ? 'bg-[#185D47] text-white'
                              : 'text-[#4E524F] hover:text-[#141514]'
                          }`}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Live Output Dossier */}
                <div className="flex flex-col justify-between rounded-[28px] bg-[#121413] p-6 text-white shadow-xl sm:p-8 lg:col-span-5">
                  <div>
                    <span className="font-mono-tabular text-[11px] uppercase tracking-[0.16em] text-[#59C29F]">
                      Your estimate
                    </span>
                    <h3 className="mt-2 font-editorial text-2xl font-medium text-white sm:text-3xl">
                      {hairResult.stageLabel}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/70">
                      {hairResult.stageDescription}
                    </p>

                    <div className="mt-6 grid grid-cols-2 gap-3">
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3 sm:p-4">
                        <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-white/60">
                          Grafts
                        </span>
                        <p className="font-mono-tabular mt-1 whitespace-nowrap text-[15px] font-semibold sm:text-xl text-[#59C29F]">
                          {norwoodStage === 1
                            ? 'No surgery'
                            : `${hairResult.graftsMin.toLocaleString()}–${hairResult.graftsMax.toLocaleString()}`}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3 sm:p-4">
                        <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-white/60">
                          Estimated price
                        </span>
                        <p className="font-mono-tabular mt-1 whitespace-nowrap text-[15px] font-semibold sm:text-xl text-white">
                          {hairResult.priceRangeLabel}
                        </p>
                      </div>
                    </div>

                    <ul className="mt-6 space-y-2.5 text-sm text-white/80">
                      <li className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 shrink-0 text-[#59C29F]" aria-hidden="true" />
                        <span>Method: <strong>{hairResult.techniqueName}</strong></span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Clock className="h-4 w-4 shrink-0 text-[#59C29F]" aria-hidden="true" />
                        <span>{hairResult.sessionsLabel} · {hairResult.durationHours}</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Shield className="h-4 w-4 shrink-0 text-[#59C29F]" aria-hidden="true" />
                        <span>Recovery: {hairResult.recoveryDays}</span>
                      </li>
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onLockEstimate({
                        wing: 'hair',
                        treatmentName: hairResult.techniqueName,
                        estimatedRange: hairResult.priceRangeLabel,
                        summaryNote: hairResult.summaryForBooking,
                      })
                    }
                    className="mt-8 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#288164] px-6 py-3.5 text-sm font-semibold text-white transition-transform hover:bg-[#319776] active:scale-[0.98]"
                  >
                    <span>Book with this estimate</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* ==================== SKIN PROTOCOL MATCHER ==================== */}
            {activeWing === 'skin' && (
              <motion.div
                key="est-skin"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={TRANSITION_WING}
                className="grid grid-cols-1 gap-6 lg:grid-cols-12"
              >
                <div className="space-y-6 rounded-[28px] border border-black/8 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
                  <div>
                    <p className="text-sm font-semibold text-[#141514]">
                      1. What would you like to change?
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {SKIN_CONCERNS.map((item) => {
                        const active = skinConcern === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSkinConcern(item.id)}
                            className={`flex min-h-[60px] flex-col items-start justify-center rounded-2xl border p-4 text-left transition-all active:scale-[0.98] ${
                              active
                                ? 'border-[#9E7435] bg-[#F7EFE2]/80'
                                : 'border-black/10 bg-[#FAF8F5] hover:border-black/25'
                            }`}
                          >
                            <span className="text-sm font-semibold text-[#141514]">{item.label}</span>
                            <span className="text-xs text-[#4E524F]">{item.hint}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-black/8 pt-5">
                    <p className="text-sm font-semibold text-[#141514]">
                      2. How does your skin behave?
                    </p>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'balanced', label: 'Balanced / Dry' },
                          { id: 'sensitive', label: 'Sensitive / Reactive' },
                          { id: 'oily-acne', label: 'Oily / Breakout' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSkinSensitivity(opt.id)}
                          className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                            skinSensitivity === opt.id
                              ? 'border-[#9E7435] bg-[#9E7435] text-white'
                              : 'border-black/10 bg-[#FAF8F5] text-[#4E524F] hover:text-[#141514]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Live Skin Prescription Output */}
                <div className="flex flex-col justify-between rounded-[28px] bg-[#121413] p-6 text-white shadow-xl sm:p-8 lg:col-span-5">
                  <div>
                    <span className="font-mono-tabular text-[11px] uppercase tracking-[0.16em] text-[#D8B478]">
                      Suggested treatment
                    </span>
                    <h3 className="mt-2 font-editorial text-2xl font-medium text-white sm:text-3xl">
                      {skinResult.protocolName}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                      {skinResult.clinicalSummary}
                    </p>

                    <div className="mt-6 grid grid-cols-2 gap-3">
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3 sm:p-4">
                        <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-white/60">
                          Price
                        </span>
                        <p className="font-mono-tabular mt-1 whitespace-nowrap text-[15px] font-semibold sm:text-lg text-[#D8B478]">
                          {skinResult.priceRangeLabel}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3 sm:p-4">
                        <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-white/60">
                          Downtime
                        </span>
                        <p className="mt-1 text-sm font-semibold text-white">
                          {skinResult.downtime}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5">
                      <p className="font-mono-tabular text-[10px] uppercase tracking-wider text-white/55">
                        What is included
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {skinResult.includedSteps.map((step) => (
                          <span
                            key={step}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/6 px-3 py-1 text-xs text-white/90"
                          >
                            <Sparkles className="h-3 w-3 text-[#D8B478]" aria-hidden="true" />
                            {step}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onLockEstimate({
                        wing: 'skin',
                        treatmentName: skinResult.protocolName,
                        estimatedRange: skinResult.priceRangeLabel,
                        summaryNote: skinResult.summaryForBooking,
                      })
                    }
                    className="mt-8 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#B88A44] px-6 py-3.5 text-sm font-semibold text-white transition-transform hover:bg-[#C69C57] active:scale-[0.98]"
                  >
                    <span>Book with this estimate</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* ==================== DENTAL SMILE DESIGNER ==================== */}
            {activeWing === 'dental' && (
              <motion.div
                key="est-dental"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={TRANSITION_WING}
                className="grid grid-cols-1 gap-6 lg:grid-cols-12"
              >
                <div className="space-y-6 rounded-[28px] border border-black/8 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
                  <div>
                    <p className="text-sm font-semibold text-[#141514]">
                      1. Treatment
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {DENTAL_GOALS.map((g) => {
                        const active = dentalGoal === g.id;
                        return (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => setDentalGoal(g.id)}
                            className={`flex min-h-[60px] flex-col items-start justify-center rounded-2xl border p-4 text-left transition-all active:scale-[0.98] ${
                              active
                                ? 'border-[#1C5673] bg-[#E8F3F8]/80'
                                : 'border-black/10 bg-[#FAF8F5] hover:border-black/25'
                            }`}
                          >
                            <span className="text-sm font-semibold text-[#141514]">{g.label}</span>
                            <span className="text-xs text-[#4E524F]">{g.hint}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Interactive Ceramic Shade Selector */}
                  <div className="border-t border-black/8 pt-5">
                    <p className="text-sm font-semibold text-[#141514]">
                      2. Shade
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {SMILE_SHADES.map((s) => {
                        const active = smileShade === s.id;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setSmileShade(s.id)}
                            className={`flex min-h-[52px] items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                              active
                                ? 'border-[#1C5673] bg-[#E8F3F8]'
                                : 'border-black/10 bg-[#FAF8F5] hover:border-black/25'
                            }`}
                          >
                            <span
                              className="h-7 w-7 shrink-0 rounded-full border border-black/15 shadow-inner"
                              style={{ backgroundColor: s.swatch }}
                              aria-hidden="true"
                            />
                            <span className="text-xs font-semibold text-[#141514]">{s.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Arch Selection */}
                  {dentalGoal !== 'whitening' && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/8 pt-4">
                      <span className="text-sm font-semibold text-[#141514]">3. How many teeth</span>
                      <div className="inline-flex rounded-full border border-black/10 bg-[#FAF8F5] p-1">
                        {(
                          [
                            { id: 'upper', label: dentalGoal === 'implants' ? '1 tooth' : 'Upper teeth' },
                            { id: 'both', label: dentalGoal === 'implants' ? '2 teeth' : 'Upper and lower' },
                          ] as const
                        ).map((a) => (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => setDentalArch(a.id)}
                            className={`min-h-[38px] rounded-full px-4 text-xs font-semibold transition-colors ${
                              dentalArch === a.id
                                ? 'bg-[#1C5673] text-white'
                                : 'text-[#4E524F] hover:text-[#141514]'
                            }`}
                          >
                            {a.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Live Smile Design Output */}
                <div className="flex flex-col justify-between rounded-[28px] bg-[#121413] p-6 text-white shadow-xl sm:p-8 lg:col-span-5">
                  <div>
                    <span className="font-mono-tabular text-[11px] uppercase tracking-[0.16em] text-[#66BBE0]">
                      Your estimate
                    </span>
                    <h3 className="mt-2 font-editorial text-2xl font-medium text-white sm:text-3xl">
                      {dentalResult.treatmentTitle}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                      {dentalResult.clinicalApproach}
                    </p>

                    <div className="mt-6 grid grid-cols-2 gap-3">
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3 sm:p-4">
                        <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-white/60">
                          Estimated price
                        </span>
                        <p className="font-mono-tabular mt-1 whitespace-nowrap text-[15px] font-semibold sm:text-lg text-[#66BBE0]">
                          {dentalResult.priceRangeLabel}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3 sm:p-4">
                        <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-white/60">
                          Timeline
                        </span>
                        <p className="mt-1 text-sm font-semibold text-white">
                          {dentalResult.totalTimeline}
                        </p>
                      </div>
                    </div>

                    <ul className="mt-6 space-y-2.5 text-sm text-white/80">
                      <li className="flex items-center gap-2.5">
                        <Check className="h-4 w-4 shrink-0 text-[#66BBE0]" aria-hidden="true" />
                        <span>Shade: {dentalResult.shadeLabel}</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Clock className="h-4 w-4 shrink-0 text-[#66BBE0]" aria-hidden="true" />
                        <span>Visits: {dentalResult.visitsRequired}</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Shield className="h-4 w-4 shrink-0 text-[#66BBE0]" aria-hidden="true" />
                        <span>{dentalResult.warranty}</span>
                      </li>
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onLockEstimate({
                        wing: 'dental',
                        treatmentName: dentalResult.treatmentTitle,
                        estimatedRange: dentalResult.priceRangeLabel,
                        summaryNote: dentalResult.summaryForBooking,
                      })
                    }
                    className="mt-8 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#2F7A9F] px-6 py-3.5 text-sm font-semibold text-white transition-transform hover:bg-[#3A8DB6] active:scale-[0.98]"
                  >
                    <span>Book with this estimate</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <p className="mt-5 text-xs text-[#6C706D]">
            This is an estimate, not a diagnosis. The doctor confirms the plan and the price at your first visit.
          </p>
        </div>
      </div>
    </section>
  );
}
