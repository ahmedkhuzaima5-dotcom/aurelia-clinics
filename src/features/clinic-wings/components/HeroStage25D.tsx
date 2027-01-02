import type { CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { WING_COLOURS, WING_ORDER, WINGS } from '../data/clinicData';
import type { WingId } from '../types/clinic.types';
import { SmartImage } from '@/components/ui/SmartImage';

interface HeroStage25DProps {
  readonly activeWing: WingId;
  readonly onSelectWing: (wing: WingId) => void;
  readonly onOpenBooking: () => void;
  readonly onJumpToEstimator: () => void;
}

const FOCUS: Record<WingId, string> = { skin: '62% 40%', hair: '54% 30%', dental: '52% 55%' };

/** Three doors, one per department. The open one shows its portrait and gives the whole page its colour. */
export function HeroStage25D({ activeWing, onSelectWing, onOpenBooking, onJumpToEstimator }: HeroStage25DProps) {
  const wing = WINGS[activeWing];
  return (
    <section id="top" className="field hero">
      <div className="wrap flex flex-col justify-between gap-10 py-9 md:py-12">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeWing}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="display">
              {wing.headlinePrefix}
              {wing.headlineEmphasis}
            </h1>
            <p className="mt-6 max-w-[44ch] text-lg leading-snug">{wing.description}</p>
            <div className="mt-8 hidden flex-wrap gap-3 md:flex">
              <button type="button" onClick={onOpenBooking} className="btn btn-deep">
                Book a visit
              </button>
              <button type="button" onClick={onJumpToEstimator} className="btn btn-line">
                Get a price
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
        <dl className="grid max-w-md grid-cols-2 gap-6">
          {wing.heroMetrics.map((m) => (
            <div key={m.label}>
              <dt className="text-base">{m.label}</dt>
              <dd className="font-mono-tabular text-3xl font-medium tracking-[-0.04em]">{m.value}</dd>
              <dd className="text-base">{m.subtext}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="doors" role="group" aria-label="Departments">
        {WING_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            className="door"
            aria-pressed={id === activeWing}
            aria-label={WINGS[id].fullName}
            onClick={() => onSelectWing(id)}
            style={{ '--c': WING_COLOURS[id].field, '--d': WING_COLOURS[id].deep, background: WING_COLOURS[id].field } as CSSProperties}
          >
            <div>
              <SmartImage src={WINGS[id].heroImage} alt={WINGS[id].heroAlt} priority objectPosition={FOCUS[id]} />
            </div>
            <div className="shade" />
            <span aria-hidden="true">{WINGS[id].shortLabel}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
