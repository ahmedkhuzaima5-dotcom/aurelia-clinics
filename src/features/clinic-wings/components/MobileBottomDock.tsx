import { Calculator, Calendar, MessageCircle } from 'lucide-react';
import { AssistantMark } from '@/features/concierge/components/AssistantMark';

interface MobileBottomDockProps {
  readonly onJumpEstimator: () => void;
  readonly onOpenBooking: () => void;
  readonly onOpenConcierge: () => void;
  readonly onOpenWhatsApp: () => void;
}

/**
 * Native App-Feel Thumb-Zone Sticky Action Dock (Mobile Only < md)
 * Every button exceeds 44×44px minimum touch target for effortless one-hand use.
 */
export function MobileBottomDock({
  onJumpEstimator,
  onOpenBooking,
  onOpenConcierge,
  onOpenWhatsApp,
}: MobileBottomDockProps) {
  return (
    <nav
      aria-label="Quick clinic actions"
      className="pb-safe-dock fixed inset-x-0 bottom-0 z-40 px-3 pt-2 md:hidden"
    >
      <div className="glass-obsidian mx-auto grid max-w-md grid-cols-4 gap-1 rounded-2xl p-1.5 shadow-2xl">
        <button
          type="button"
          onClick={onJumpEstimator}
          className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl text-[13px] font-medium text-white/85 transition-colors active:bg-white/10"
        >
          <Calculator className="h-4 w-4" aria-hidden="true" />
          <span>Prices</span>
        </button>

        <button
          type="button"
          onClick={onOpenConcierge}
          className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl text-[13px] font-medium text-white/85 transition-colors active:bg-white/10 mark-host"
        >
          <AssistantMark className="-my-0.5 h-5 w-5 text-[var(--wing-field)]" />
          <span>Ask us</span>
        </button>

        <button
          type="button"
          onClick={onOpenWhatsApp}
          className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl text-[13px] font-medium text-[#70E0A8] transition-colors active:bg-white/10"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>WhatsApp</span>
        </button>

        <button
          type="button"
          onClick={onOpenBooking}
          className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl text-[13px] font-semibold text-white shadow-sm transition-transform active:scale-95"
          style={{ backgroundColor: 'var(--wing-field)', color: 'var(--wing-deep)' }}
        >
          <Calendar className="h-4 w-4" aria-hidden="true" />
          <span>Book</span>
        </button>
      </div>
    </nav>
  );
}
