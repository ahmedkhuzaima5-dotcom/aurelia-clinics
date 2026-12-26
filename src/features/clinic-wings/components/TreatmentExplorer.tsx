import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Clock, HeartHandshake, Sparkles } from 'lucide-react';
import { TREATMENTS, WINGS } from '../data/clinicData';
import type { BookingPrefill, TreatmentItem, WingId } from '../types/clinic.types';
import { formatPKRRange } from '@/lib/format';
import { SheetModal } from '@/components/ui/SheetModal';
import { FADE_UP_ITEM, STAGGER_CONTAINER, VIEWPORT_ONCE } from '@/lib/motion';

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

  return (
    <section id="treatments" className="scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <span
              className="font-mono-tabular text-xs font-medium uppercase tracking-[0.18em]"
              style={{ color: 'var(--wing-accent)' }}
            >
              Signature Clinical Menu
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-medium tracking-tight text-[#141514] sm:text-4xl lg:text-[2.75rem]">
              {wing.fullName}
            </h2>
          </div>

          {/* Category Filter Pills (1D Flexbox, 44px touch height) */}
          <div
            role="tablist"
            aria-label="Filter treatments by category"
            className="flex flex-wrap gap-2"
          >
            {wing.categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[44px] rounded-full border px-4 text-xs font-semibold transition-all active:scale-[0.98] ${
                    active
                      ? 'border-transparent text-white shadow-xs'
                      : 'border-black/10 bg-white text-[#4E524F] hover:border-black/25 hover:text-[#141514]'
                  }`}
                  style={active ? { backgroundColor: 'var(--wing-accent)' } : undefined}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Autonomous @container 2D Card Grid */}
        {filteredTreatments.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-black/8 bg-white p-12 text-center">
            <p className="font-editorial text-xl text-[#141514]">
              No treatments match this filter yet.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="mt-4 min-h-[44px] rounded-full bg-[#141514] px-6 text-sm font-medium text-white"
            >
              Show All Protocols
            </button>
          </div>
        ) : (
          <motion.div
            key={`${activeWing}-${selectedCategory}`}
            variants={STAGGER_CONTAINER}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2"
          >
            {filteredTreatments.map((item) => (
              <motion.article
                key={item.id}
                variants={FADE_UP_ITEM}
                className="card-container group flex flex-col justify-between rounded-[28px] border border-black/8 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-black/18 hover:shadow-md sm:p-7"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-mono-tabular text-[11px] font-medium uppercase tracking-[0.14em] text-[#6C706D]">
                      {item.category}
                    </span>
                    {item.badge && (
                      <span
                        className="rounded-full px-3 py-1 text-[11px] font-semibold"
                        style={{
                          backgroundColor: 'var(--wing-accent-soft)',
                          color: 'var(--wing-accent)',
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 font-editorial text-2xl font-medium text-[#141514]">
                    {item.name}
                  </h3>
                  <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-[#4E524F]">
                    {item.tagline}
                  </p>

                  {/* Micro Clinical Specs */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#141514]">
                      <Clock className="h-3.5 w-3.5 text-[#6C706D]" aria-hidden="true" />
                      {item.duration}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#141514]">
                      <HeartHandshake className="h-3.5 w-3.5 text-[#6C706D]" aria-hidden="true" />
                      {item.comfortLevel}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#141514]">
                      <Sparkles className="h-3.5 w-3.5 text-[#6C706D]" aria-hidden="true" />
                      {item.downtime}
                    </span>
                  </div>
                </div>

                {/* Price + Actions */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-black/8 pt-5">
                  <div>
                    <span className="block font-mono-tabular text-[10px] uppercase tracking-wider text-[#6C706D]">
                      Transparent Package
                    </span>
                    <span className="font-mono-tabular text-base font-semibold text-[#141514]">
                      {formatPKRRange(item.priceMinPKR, item.priceMaxPKR)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTreatment(item)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-black/12 px-4 text-xs font-semibold text-[#141514] transition-colors hover:bg-[#FAF8F5] active:scale-[0.98]"
                    >
                      <span>Details</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onBookTreatment({
                          wing: item.wing,
                          treatmentName: item.name,
                          estimatedRange: formatPKRRange(item.priceMinPKR, item.priceMaxPKR),
                          summaryNote: `Protocol Inquiry: ${item.name} (${formatPKRRange(item.priceMinPKR, item.priceMaxPKR)})`,
                        })
                      }
                      className="min-h-[44px] rounded-full px-5 text-xs font-semibold text-white transition-transform hover:brightness-110 active:scale-[0.98]"
                      style={{ backgroundColor: 'var(--wing-accent)' }}
                    >
                      Book
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>
        )}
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
                <span className="block font-mono-tabular text-[10px] uppercase text-[#6C706D]">
                  Duration
                </span>
                <span className="mt-0.5 block text-xs font-semibold text-[#141514]">
                  {activeTreatment.duration}
                </span>
              </div>
              <div>
                <span className="block font-mono-tabular text-[10px] uppercase text-[#6C706D]">
                  Downtime
                </span>
                <span className="mt-0.5 block text-xs font-semibold text-[#141514]">
                  {activeTreatment.downtime}
                </span>
              </div>
              <div>
                <span className="block font-mono-tabular text-[10px] uppercase text-[#6C706D]">
                  Comfort
                </span>
                <span className="mt-0.5 block text-xs font-semibold text-[#141514]">
                  {activeTreatment.comfortLevel}
                </span>
              </div>
            </div>

            <div>
              <h4 className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-[#6C706D]">
                Clinical Highlights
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
              <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#6C706D]">
                Ideal Candidate
              </span>
              <p className="mt-1 text-sm font-medium text-[#141514]">{activeTreatment.idealFor}</p>
            </div>

            <div className="flex flex-col gap-3 border-t border-black/8 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="block font-mono-tabular text-[10px] uppercase text-[#6C706D]">
                  Package Estimate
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
                    summaryNote: `Protocol Inquiry: ${t.name} (${formatPKRRange(t.priceMinPKR, t.priceMaxPKR)})`,
                  });
                }}
                className="min-h-[48px] rounded-full bg-[#141514] px-7 text-sm font-semibold text-white transition-transform hover:bg-[#262826] active:scale-[0.98]"
              >
                Reserve Consultation
              </button>
            </div>
          </div>
        )}
      </SheetModal>
    </section>
  );
}
