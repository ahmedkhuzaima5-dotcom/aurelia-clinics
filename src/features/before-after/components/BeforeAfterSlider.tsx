import { useCallback, useEffect, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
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
    <section id="results" className="wrap scroll-mt-24 py-16 sm:py-28">
      <div>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 className="title">Drag to see the change</h2>
          <div className="tabs">
            {WING_ORDER.map((id) => (
              <button key={id} type="button" aria-pressed={id === activeWing} onClick={() => onSelectWing(id)}>
                {WINGS[id].shortLabel}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Split Stage + Clinical Documentation Card */}
        <div className="mt-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Interactive Drag Frame */}
          <div className="lg:col-span-8">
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
              className="group relative aspect-[4/3] w-full lg:aspect-[16/10] cursor-ew-resize select-none overflow-hidden bg-[#E9E9E6] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141514]"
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
              <span className="pointer-events-none absolute left-4 top-4 z-10 rounded-full bg-[#121413]/72 px-3 py-1.5 font-mono-tabular text-[13px] font-medium text-white backdrop-blur-md">
                {caseData.beforeLabel}
              </span>
              <span
                className="pointer-events-none absolute right-4 top-4 z-10 rounded-full px-3 py-1.5 font-mono-tabular text-[13px] font-medium text-white shadow-sm backdrop-blur-md"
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
                <span className="rounded-full bg-[#121413]/65 px-3 py-1 text-[13px] font-medium text-white/90 backdrop-blur-md">
                  Drag left or right to compare
                </span>
              </div>
            </div>
            <p className="mt-3 text-sm text-[#5C605D]">
              {caseData.visual.kind === 'photo'
                ? 'Sample photos, edited to show how this works. A real clinic shows its own patients here, with their consent.'
                : 'An illustration, not a patient. A real clinic shows its own patients here, with their consent.'}
            </p>
          </div>

          <div className="flex flex-col justify-between lg:col-span-4">
            <div>
              <h3 className="text-3xl font-medium leading-tight">{caseData.title}</h3>
              <p className="mt-3 text-lg leading-snug text-[#4E524F]">{caseData.subtitle}</p>
              <dl className="mt-8 border-t border-black/15">
                {[
                  ['Treatment', caseData.protocol],
                  ['Time', caseData.timeline],
                ].map(([k, v]) => (
                  <div key={k} className="border-b border-black/15 py-4">
                    <dt className="text-sm text-[#5C605D]">{k}</dt>
                    <dd className="mt-0.5 text-lg font-medium leading-snug">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-6 text-base leading-relaxed text-[#4E524F]">{caseData.doctorNote}</p>
            </div>
            <button
              type="button"
              onClick={() => onBookCase(`I would like to ask about: ${caseData.title}`)}
              className="btn btn-deep mt-8 w-full"
            >
              Ask about this treatment
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
