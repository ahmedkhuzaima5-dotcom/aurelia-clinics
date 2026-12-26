import { motion } from 'framer-motion';
import { Calendar, Sparkles, Scissors, Smile } from 'lucide-react';
import { WING_ORDER, WINGS } from '../data/clinicData';
import type { WingId } from '../types/clinic.types';
import { SPRING_TACTILE } from '@/lib/motion';

interface ClinicHeaderProps {
  readonly activeWing: WingId;
  readonly onSelectWing: (wing: WingId) => void;
  readonly onOpenBooking: () => void;
}

const WING_ICONS: Record<WingId, typeof Sparkles> = {
  skin: Sparkles,
  hair: Scissors,
  dental: Smile,
};

const MOBILE_WING_LABELS: Record<WingId, string> = {
  skin: 'Skin & Laser',
  hair: 'Hair',
  dental: 'Dental',
};

export function ClinicHeader({
  activeWing,
  onSelectWing,
  onOpenBooking,
}: ClinicHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-black/8 bg-[#FAF8F5]/85 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Navigation Row */}
        <div className="flex h-16 items-center justify-between gap-4 sm:h-20">
          {/* Brand Wordmark */}
          <a
            href="#top"
            className="group flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141514]"
          >
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-semibold text-white shadow-sm transition-colors duration-300"
              style={{ backgroundColor: 'var(--wing-accent)' }}
              aria-hidden="true"
            >
              A
            </span>
            <div className="leading-none">
              <span className="block font-editorial text-xl font-medium tracking-tight text-[#141514] sm:text-2xl">
                AURELIA
              </span>
              <span className="mt-0.5 block font-mono-tabular text-[10px] uppercase tracking-[0.18em] text-[#6C706D]">
                Islamabad
              </span>
            </div>
          </a>

          {/* Desktop 3-in-1 Wing Switcher */}
          <nav
            aria-label="Clinical Specialties"
            className="hidden items-center rounded-full border border-black/8 bg-white/80 p-1 shadow-xs md:flex"
          >
            {WING_ORDER.map((wingId) => {
              const Icon = WING_ICONS[wingId];
              const isActive = activeWing === wingId;
              return (
                <button
                  key={wingId}
                  type="button"
                  onClick={() => onSelectWing(wingId)}
                  aria-pressed={isActive}
                  className={`relative flex min-h-[40px] items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    isActive ? 'text-white' : 'text-[#4E524F] hover:text-[#141514]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-wing-pill"
                      transition={SPRING_TACTILE}
                      className="absolute inset-0 rounded-full shadow-sm"
                      style={{ backgroundColor: 'var(--wing-accent)' }}
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" aria-hidden="true" />
                  <span className="relative z-10">{WINGS[wingId].shortLabel}</span>
                </button>
              );
            })}
          </nav>

          {/* Desktop Quick Links + CTA */}
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-6 text-sm font-medium text-[#4E524F] xl:flex">
              <a href="#results" className="transition-colors hover:text-[#141514]">
                Before and after
              </a>
              <a href="#estimator" className="transition-colors hover:text-[#141514]">
                Calculator
              </a>
              <a href="#treatments" className="transition-colors hover:text-[#141514]">
                Treatments
              </a>
            </div>

            <button
              type="button"
              onClick={onOpenBooking}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#141514] px-4 py-2.5 text-sm font-medium text-[#FAF8F5] shadow-sm transition-transform hover:bg-[#262826] active:scale-[0.98] sm:px-5"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Book a visit</span>
            </button>
          </div>
        </div>

        {/* Mobile Thumb-First 3-Wing Segmented Control (Zero scrolling needed to switch niche!) */}
        <div className="pb-3 md:hidden">
          <div
            role="tablist"
            aria-label="Choose Clinic Specialty"
            className="grid grid-cols-3 gap-1 rounded-2xl border border-black/8 bg-white/90 p-1 shadow-xs"
          >
            {WING_ORDER.map((wingId) => {
              const Icon = WING_ICONS[wingId];
              const isActive = activeWing === wingId;
              return (
                <button
                  key={wingId}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectWing(wingId)}
                  className={`relative flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-semibold transition-colors ${
                    isActive ? 'text-white' : 'text-[#4E524F]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="mobile-wing-pill"
                      transition={SPRING_TACTILE}
                      className="absolute inset-0 rounded-xl shadow-xs"
                      style={{ backgroundColor: 'var(--wing-accent)' }}
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="relative z-10 whitespace-nowrap">{MOBILE_WING_LABELS[wingId]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
