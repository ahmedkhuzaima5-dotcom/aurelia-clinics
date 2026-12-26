import { useCallback, useEffect, useRef, useState } from 'react';
import { MoveHorizontal, Sparkles, Clock, Stethoscope } from 'lucide-react';
import { WING_ORDER, WINGS } from '@/features/clinic-wings/data/clinicData';
import type { WingId } from '@/features/clinic-wings/types/clinic.types';
import { SmartImage } from '@/components/ui/SmartImage';
import { HairlineDrawing } from './HairlineDrawing';

interface BeforeAfterSliderProps {
  readonly activeWing: WingId;
  readonly onSelectWing: (wing: WingId) => void;
  readonly onBookCase: (summary: string) => void;
}

/**
 * 60fps Tactile Before/After Comparison Slider:
 * - Uses GPU-composited clip-path (zero layout recalculation while dragging)
 * - Full pointer capture for smooth thumb drag on iOS/Android & desktop
 * - Accessible ARIA slider + keyboard Left/Right support
 */
export function BeforeAfterSlider({
  activeWing,
  onSelectWing,
  onBookCase,
}: BeforeAfterSliderProps) {
  const caseData = WINGS[activeWing].beforeAfter;
  const [position, setPosition] = useState<number>(52);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const frameRef = useRef<HTMLDivElement>(null);

  // Reset gently to center split when switching clinic wing
  useEffect(() => {
    setPosition(52);
  }, [activeWing]);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.min(96, Math.max(4, rawPct));
    setPosition(clamped);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((p) => Math.max(4, p - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((p) => Math.min(96, p + 5));
    }
  };

  return (
    <section id="results" className="scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + Wing Switcher */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span
              className="font-mono-tabular text-xs font-medium uppercase tracking-[0.18em]"
              style={{ color: 'var(--wing-accent)' }}
            >
              Before and after
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-medium tracking-tight text-[#141514] sm:text-4xl lg:text-[2.75rem]">
              Drag to compare.
            </h2>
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
                    selected
                      ? 'text-white shadow-xs'
                      : 'text-[#4E524F] hover:text-[#141514]'
                  }`}
                  style={selected ? { backgroundColor: 'var(--wing-accent)' } : undefined}
                >
                  {WINGS[id].shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Split Stage + Clinical Documentation Card */}
        <div className="mt-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Interactive Drag Frame */}
          <div className="lg:col-span-7">
            <div
              ref={frameRef}
              role="slider"
              tabIndex={0}
              aria-label={`Before and after comparison for ${caseData.title}`}
              aria-valuemin={4}
              aria-valuemax={96}
              aria-valuenow={Math.round(position)}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onKeyDown={handleKeyDown}
              // Without this a mouse drag picks up the photo itself and the browser cancels the pointer
              onDragStart={(e) => e.preventDefault()}
              className="group relative aspect-[4/3] w-full cursor-ew-resize select-none overflow-hidden rounded-[28px] border border-black/10 bg-[#EAE4DB] shadow-[0_24px_60px_-24px_rgba(20,21,20,0.22)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141514]"
              style={{ touchAction: 'pan-y' }}
            >
              {/* Base Layer: AFTER Image (Full Right) */}
              <div className="absolute inset-0">
                {caseData.visual.kind === 'photo' ? (
                  <SmartImage
                    src={caseData.visual.afterImage}
                    alt={`${caseData.title}, ${caseData.afterLabel}`}
                  />
                ) : (
                  <HairlineDrawing state="after" label="Drawing of a head with a full hairline" />
                )}
              </div>

              {/* Clipped Layer: BEFORE Image (Left up to `position%`) */}
              <div
                className="absolute inset-0 will-change-[clip-path]"
                style={{
                  clipPath: `inset(0 ${100 - position}% 0 0)`,
                }}
              >
                {caseData.visual.kind === 'photo' ? (
                  <SmartImage
                    src={caseData.visual.beforeImage}
                    alt={`${caseData.title}, ${caseData.beforeLabel}`}
                  />
                ) : (
                  <HairlineDrawing state="before" label="Drawing of a head with receding temples and a thin forelock" />
                )}
              </div>

              {/* Top Floating Labels */}
              <span className="pointer-events-none absolute left-4 top-4 z-10 rounded-full bg-[#121413]/72 px-3 py-1.5 font-mono-tabular text-[11px] font-medium text-white backdrop-blur-md">
                {caseData.beforeLabel}
              </span>
              <span
                className="pointer-events-none absolute right-4 top-4 z-10 rounded-full px-3 py-1.5 font-mono-tabular text-[11px] font-medium text-white shadow-sm backdrop-blur-md"
                style={{ backgroundColor: 'var(--wing-accent)' }}
              >
                {caseData.afterLabel}
              </span>

              {/* Vertical Divider Hairline + Tactile 48px Handle */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 z-20 w-[2px] bg-white/95 shadow-[0_0_14px_rgba(0,0,0,0.35)]"
                style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
              >
                <div
                  className={`absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#141514]/90 text-white shadow-xl backdrop-blur-md transition-transform ${
                    isDragging ? 'scale-110' : 'group-hover:scale-105'
                  }`}
                >
                  <MoveHorizontal className="h-5 w-5" />
                </div>
              </div>

              {/* Subtle Bottom Drag Hint */}
              <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
                <span className="rounded-full bg-[#121413]/65 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md">
                  Drag left or right to compare
                </span>
              </div>
            </div>
            <p className="mt-3 text-xs text-[#5C605D]">
              {caseData.visual.kind === 'photo'
                ? 'Sample photos, edited to show how this works. A real clinic shows its own patients here, with their consent.'
                : 'An illustration, not a patient. A real clinic shows its own patients here, with their consent.'}
            </p>
          </div>

          {/* Case Notes & Instant Booking Card */}
          <div className="flex flex-col justify-between rounded-[28px] border border-black/8 bg-white p-6 shadow-xs sm:p-8 lg:col-span-5">
            <div>
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--wing-accent-soft)',
                  color: 'var(--wing-accent)',
                }}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Example case
              </span>

              <h3 className="mt-4 font-editorial text-2xl font-medium leading-snug text-[#141514] sm:text-3xl">
                {caseData.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-[#4E524F]">
                {caseData.subtitle}
              </p>

              {/* Protocol Metadata Grid */}
              <dl className="mt-6 space-y-3 rounded-2xl bg-[#FAF8F5] p-4">
                <div className="flex items-start gap-3">
                  <Stethoscope
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: 'var(--wing-accent)' }}
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#6C706D]">
                      Treatment
                    </dt>
                    <dd className="text-sm font-semibold text-[#141514]">
                      {caseData.protocol}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-black/6 pt-3">
                  <Clock
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{ color: 'var(--wing-accent)' }}
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#6C706D]">
                      Time
                    </dt>
                    <dd className="text-sm font-semibold text-[#141514]">
                      {caseData.timeline}
                    </dd>
                  </div>
                </div>
              </dl>

              {/* Physician Clinical Note */}
              <blockquote className="mt-5 border-l-2 pl-4 text-sm italic leading-relaxed text-[#4E524F]" style={{ borderColor: 'var(--wing-accent)' }}>
                “{caseData.doctorNote}”
              </blockquote>
            </div>

            <div className="mt-8 border-t border-black/8 pt-6">
              <button
                type="button"
                onClick={() =>
                  onBookCase(`I would like to ask about: ${caseData.title}`)
                }
                className="w-full min-h-[50px] rounded-full bg-[#141514] px-6 py-3.5 text-sm font-semibold text-white transition-transform hover:bg-[#262826] active:scale-[0.98]"
              >
                Ask about this treatment
              </button>
              <p className="mt-2.5 text-center text-[11px] text-[#6C706D]">
                The first visit includes a scan. No obligation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
