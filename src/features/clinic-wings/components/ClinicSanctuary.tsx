import { ArrowUpRight, MapPin, ShieldCheck } from 'lucide-react';
import { CLINIC_TRUST_PILLARS, WING_ORDER, WINGS } from '../data/clinicData';
import type { WingId } from '../types/clinic.types';
import { SmartImage } from '@/components/ui/SmartImage';
import { Tilt25DCard } from '@/components/ui/Tilt25DCard';

interface ClinicSanctuaryProps {
  readonly activeWing: WingId;
  readonly onSelectWing: (wing: WingId) => void;
  readonly onOpenBooking: (wing: WingId, note: string) => void;
}

export function ClinicSanctuary({
  activeWing,
  onSelectWing,
  onOpenBooking,
}: ClinicSanctuaryProps) {
  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Architectural Sanctuary Hero Banner */}
        <div className="overflow-hidden rounded-[32px] bg-[#121413] text-white shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-5 lg:p-12">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1 font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-white/85">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Swiss Clinical Architecture
                </span>
                <h2 className="mt-5 font-editorial text-3xl font-medium leading-tight text-white sm:text-4xl">
                  Three specialist wings. One private sanctuary.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-white/75">
                  Designed like a boutique architectural spa yet engineered to European surgical standards—private VIP recovery suites, zero crowded waiting halls, and strict patient discretion.
                </p>
              </div>

              <div className="mt-8 space-y-4 border-t border-white/12 pt-6">
                {CLINIC_TRUST_PILLARS.map((pillar) => (
                  <div key={pillar.code} className="flex items-start gap-3">
                    <span className="font-mono-tabular mt-0.5 text-xs font-semibold text-white/45">
                      {pillar.code}
                    </span>
                    <div>
                      <h3 className="font-sans text-sm font-semibold tracking-normal text-white">
                        {pillar.title}
                      </h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-white/65">
                        {pillar.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative min-h-[280px] sm:min-h-[380px] lg:col-span-7">
              <SmartImage
                src="/images/clinic-suite.webp"
                alt="Aurelia private Swiss-inspired medical aesthetics flagship clinic lounge"
              />
              <div className="glass-obsidian absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 sm:bottom-6 sm:left-6 sm:right-6">
                <div className="flex items-center gap-2 text-xs text-white/90">
                  <MapPin className="h-4 w-4 text-white/70" aria-hidden="true" />
                  <span>F-7 Markaz &amp; Blue Area, Islamabad · Mon–Sat 10 AM – 8 PM</span>
                </div>
                <span className="font-mono-tabular text-[11px] text-white/70">
                  Private Valet Parking
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Board-Certified Medical Directors (All 3 Wings Visible) */}
        <div className="mt-16">
          <div className="max-w-xl">
            <span
              className="font-mono-tabular text-xs font-medium uppercase tracking-[0.18em]"
              style={{ color: 'var(--wing-accent)' }}
            >
              Physician-Led Excellence
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-medium text-[#141514] sm:text-4xl">
              Meet the Directors of all three wings.
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {WING_ORDER.map((id) => {
              const doc = WINGS[id].specialist;
              const isSelected = id === activeWing;
              return (
                <Tilt25DCard key={doc.id} maxTiltDeg={3.5}>
                  <div
                    className={`flex h-full flex-col justify-between rounded-[28px] border bg-white p-6 shadow-xs transition-all ${
                      isSelected
                        ? 'border-black/25 ring-2 ring-black/6'
                        : 'border-black/8 hover:border-black/18'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <div
                          className="flex h-12 w-12 items-center justify-center rounded-2xl font-editorial text-lg font-medium text-white"
                          style={{
                            backgroundColor:
                              id === 'skin'
                                ? '#9E7435'
                                : id === 'hair'
                                  ? '#185D47'
                                  : '#1C5673',
                          }}
                        >
                          {doc.initials}
                        </div>
                        <button
                          type="button"
                          onClick={() => onSelectWing(id)}
                          className="rounded-full bg-[#FAF8F5] px-3 py-1.5 text-[11px] font-semibold text-[#141514] transition-colors hover:bg-black/8"
                        >
                          {WINGS[id].shortLabel} Wing
                        </button>
                      </div>

                      <h3 className="mt-5 font-editorial text-2xl font-medium text-[#141514]">
                        {doc.name}
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-[#4E524F]">{doc.role}</p>
                      <p className="font-mono-tabular mt-2 text-[11px] text-[#6C706D]">
                        {doc.credentials}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#4E524F]">
                        {doc.specialtyNote}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-black/8 pt-4">
                      <span className="font-mono-tabular text-[11px] font-medium text-[#6C706D]">
                        {doc.experience}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenBooking(id, `Private consultation request with ${doc.name}`)
                        }
                        className="inline-flex min-h-[40px] items-center gap-1 text-xs font-semibold text-[#141514] hover:underline"
                      >
                        <span>Consult</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </Tilt25DCard>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
