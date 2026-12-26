import { Calculator, Calendar, MessageCircle, Sparkles } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/format';
import { WINGS } from '../data/clinicData';
import type { WingId } from '../types/clinic.types';

interface MobileBottomDockProps {
  readonly activeWing: WingId;
  readonly onJumpEstimator: () => void;
  readonly onOpenBooking: () => void;
  readonly onOpenConcierge: () => void;
}

/**
 * Native App-Feel Thumb-Zone Sticky Action Dock (Mobile Only < md)
 * Every button exceeds 44×44px minimum touch target for effortless one-hand use.
 */
export function MobileBottomDock({
  activeWing,
  onJumpEstimator,
  onOpenBooking,
  onOpenConcierge,
}: MobileBottomDockProps) {
  const wingName = WINGS[activeWing].fullName;
  const whatsappHref = buildWhatsAppUrl(
    `Assalam-o-Alaikum Aurelia Medical Suites, I would like information about ${wingName}.`,
  );

  return (
    <nav
      aria-label="Quick clinic actions"
      className="pb-safe-dock fixed inset-x-0 bottom-0 z-40 px-3 pt-2 md:hidden"
    >
      <div className="glass-obsidian mx-auto grid max-w-md grid-cols-4 gap-1 rounded-2xl p-1.5 shadow-2xl">
        <button
          type="button"
          onClick={onJumpEstimator}
          className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium text-white/85 transition-colors active:bg-white/10"
        >
          <Calculator className="h-4 w-4" aria-hidden="true" />
          <span>Estimate</span>
        </button>

        <button
          type="button"
          onClick={onOpenConcierge}
          className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium text-white/85 transition-colors active:bg-white/10"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>AI Guide</span>
        </button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium text-[#70E0A8] transition-colors active:bg-white/10"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={onOpenBooking}
          className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-semibold text-white shadow-sm transition-transform active:scale-95"
          style={{ backgroundColor: 'var(--wing-accent)' }}
        >
          <Calendar className="h-4 w-4" aria-hidden="true" />
          <span>Book Now</span>
        </button>
      </div>
    </nav>
  );
}
