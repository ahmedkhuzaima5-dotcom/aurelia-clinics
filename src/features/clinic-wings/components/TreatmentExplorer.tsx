import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { TREATMENTS, WINGS } from '../data/clinicData';
import type { BookingPrefill, TreatmentItem, WingId } from '../types/clinic.types';
import { formatPKRRange } from '@/lib/format';
import { SheetModal } from '@/components/ui/SheetModal';

interface TreatmentExplorerProps {
  readonly activeWing: WingId;
  readonly onBookTreatment: (prefill: BookingPrefill) => void;
}

export function TreatmentExplorer({
  activeWing,
  onBookTreatment,
}: TreatmentExplorerProps) {
  const wing = WINGS[activeWing];
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeTreatment, setActiveTreatment] = useState<TreatmentItem | null>(null);

  useEffect(() => {
    setSelectedCategory('All');
  }, [activeWing]);

  const filteredTreatments = useMemo(() => {
    return TREATMENTS.filter(
      (t) =>
        t.wing === activeWing &&
        (selectedCategory === 'All' || t.category === selectedCategory),
    );
  }, [activeWing, selectedCategory]);

  const book = (t: TreatmentItem) =>
    onBookTreatment({
      wing: t.wing,
      treatmentName: t.name,
      estimatedRange: formatPKRRange(t.priceMinPKR, t.priceMaxPKR),
      summaryNote: `Asking about: ${t.name} (${formatPKRRange(t.priceMinPKR, t.priceMaxPKR)})`,
    });

  return (
    <section id="treatments" className="wrap scroll-mt-24 py-16 sm:py-28">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <h2 className="title max-w-3xl">{wing.fullName}, with prices</h2>
        <div className="tabs" aria-label="Filter treatments">
          {wing.categories.map((cat) => (
            <button key={cat} type="button" aria-pressed={selectedCategory === cat} onClick={() => setSelectedCategory(cat)}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10">
        {filteredTreatments.map((item) => (
          <article key={item.id} className="row">
            <div>
              <h3 className="text-2xl font-medium leading-tight sm:text-[1.9rem]">
                {item.name}
                {item.badge && (
                  <span className="ml-3 inline-block rounded-md bg-[var(--wing-field)] px-2.5 py-1 align-middle text-sm font-semibold tracking-normal text-[var(--wing-deep)]">
                    {item.badge}
                  </span>
                )}
              </h3>
              <p className="mt-2 max-w-[52ch] text-base leading-snug text-[#4E524F]">{item.tagline}</p>
            </div>
            <p className="facts text-base leading-snug text-[#4E524F]">
              {item.duration}
              <br className="hidden min-[901px]:block" />
              <span className="min-[901px]:hidden">, </span>
              {item.downtime}
            </p>
            <p className="font-mono-tabular text-lg font-semibold sm:text-xl">{formatPKRRange(item.priceMinPKR, item.priceMaxPKR)}</p>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => setActiveTreatment(item)} aria-label={`Details of ${item.name}`} className="min-h-[48px] px-3 text-base font-semibold underline decoration-1 underline-offset-4">
                Details
              </button>
              <button type="button" onClick={() => book(item)} aria-label={`Book ${item.name}`} className="btn btn-deep !min-h-[48px] !px-5">
                Book
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Treatment Detail Bottom-Sheet / Modal */}
      <SheetModal
        open={activeTreatment !== null}
        onClose={() => setActiveTreatment(null)}
        title={activeTreatment?.name ?? ''}
        subtitle={activeTreatment ? `${activeTreatment.category} · ${activeTreatment.duration}` : undefined}
      >
        {activeTreatment && (
          <div className="space-y-6">
            <p className="text-sm leading-relaxed text-[#4E524F]">
              {activeTreatment.tagline}
            </p>

            <div className="grid grid-cols-3 gap-3 rounded-2xl bg-white p-4 shadow-xs border border-black/8">
              <div>
                <span className="block font-mono-tabular text-[13px] text-[#6C706D]">
                  Duration
                </span>
                <span className="mt-0.5 block text-[13px] font-semibold text-[#141514]">
                  {activeTreatment.duration}
                </span>
              </div>
              <div>
                <span className="block font-mono-tabular text-[13px] text-[#6C706D]">
                  Downtime
                </span>
                <span className="mt-0.5 block text-[13px] font-semibold text-[#141514]">
                  {activeTreatment.downtime}
                </span>
              </div>
              <div>
                <span className="block font-mono-tabular text-[13px] text-[#6C706D]">
                  Comfort
                </span>
                <span className="mt-0.5 block text-[13px] font-semibold text-[#141514]">
                  {activeTreatment.comfortLevel}
                </span>
              </div>
            </div>

            <div>
              <h4 className="font-mono-tabular text-[13px] font-semibold text-[#6C706D]">
                Good to know
              </h4>
              <ul className="mt-3 space-y-2.5">
                {activeTreatment.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-sm text-[#141514]">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: 'var(--wing-accent)' }}
                      aria-hidden="true"
                    />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-black/8 bg-white p-4">
              <span className="font-mono-tabular text-[13px] text-[#6C706D]">
                Suited to
              </span>
              <p className="mt-1 text-sm font-medium text-[#141514]">{activeTreatment.idealFor}</p>
            </div>

            <div className="flex flex-col gap-3 border-t border-black/8 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="block font-mono-tabular text-[13px] text-[#6C706D]">
                  Price
                </span>
                <span className="font-mono-tabular text-lg font-semibold text-[#141514]">
                  {formatPKRRange(activeTreatment.priceMinPKR, activeTreatment.priceMaxPKR)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const t = activeTreatment;
                  setActiveTreatment(null);
                  onBookTreatment({
                    wing: t.wing,
                    treatmentName: t.name,
                    estimatedRange: formatPKRRange(t.priceMinPKR, t.priceMaxPKR),
                    summaryNote: `Asking about: ${t.name} (${formatPKRRange(t.priceMinPKR, t.priceMaxPKR)})`,
                  });
                }}
                className="min-h-[48px] rounded-full bg-[#141514] px-7 text-sm font-semibold text-white transition-transform hover:bg-[#262826] active:scale-[0.98]"
              >
                Book a consultation
              </button>
            </div>
          </div>
        )}
      </SheetModal>
    </section>
  );
}
