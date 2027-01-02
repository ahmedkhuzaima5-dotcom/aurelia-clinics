import type { WingId } from '../types/clinic.types';

interface ClinicHeaderProps {
  readonly activeWing: WingId;
  readonly onSelectWing: (wing: WingId) => void;
  readonly onOpenBooking: () => void;
}

const LINKS = [
  ['#results', 'Before and after'],
  ['#estimator', 'Calculator'],
  ['#treatments', 'Prices'],
  ['#doctors', 'Doctors'],
] as const;

export function ClinicHeader({ onOpenBooking }: ClinicHeaderProps) {
  return (
    <header className="field sticky top-0 z-40">
      <div className="wrap flex h-[72px] items-center justify-between gap-6">
        <a href="#top" className="text-[30px] font-semibold leading-none tracking-[-0.06em]">
          Aurelia
        </a>
        <nav aria-label="Sections" className="hidden gap-8 text-base font-medium md:flex">
          {LINKS.map(([href, label]) => (
            <a key={href} href={href} className="py-3 underline-offset-4 hover:underline">
              {label}
            </a>
          ))}
        </nav>
        <button type="button" onClick={onOpenBooking} className="btn btn-deep !min-h-[46px] !px-5">
          Book a visit
        </button>
      </div>
    </header>
  );
}
