import { CLINIC_TRUST_PILLARS, WING_COLOURS, WING_ORDER, WINGS } from '../data/clinicData';
import type { WingId } from '../types/clinic.types';
import { SmartImage } from '@/components/ui/SmartImage';

interface ClinicSanctuaryProps {
  readonly activeWing: WingId;
  readonly onSelectWing: (wing: WingId) => void;
  readonly onOpenBooking: (wing: WingId, note: string) => void;
}

export function ClinicSanctuary({ onOpenBooking }: ClinicSanctuaryProps) {
  return (
    <>
      <section id="doctors" className="scroll-mt-[72px]">
        <div className="grid md:grid-cols-3">
          {WING_ORDER.map((id) => {
            const doc = WINGS[id].specialist;
            const c = WING_COLOURS[id];
            return (
              <div key={doc.id} className="flex flex-col justify-between gap-14 p-[max(20px,2.6vw)] py-10 md:min-h-[480px]" style={{ background: c.field, color: c.deep }}>
                <div>
                  <p className="text-lg font-medium">{WINGS[id].shortLabel}</p>
                  <h3 className="mt-3 text-[clamp(2.1rem,3.3vw,3.25rem)] font-medium leading-none">{doc.name}</h3>
                </div>
                <div>
                  <p className="text-lg font-semibold leading-snug">{doc.role}</p>
                  <p className="mt-2 text-lg leading-snug">{doc.specialtyNote}</p>
                  <button
                    type="button"
                    onClick={() => onOpenBooking(id, `I would like to see ${doc.name}`)}
                    className="btn mt-7 text-white"
                    style={{ background: c.deep }}
                  >
                    See {doc.name.split(' ').slice(0, 2).join(' ').replace('-ul-Abideen', '')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <div className="h-[56vw] max-h-[760px] min-h-[300px]">
          <SmartImage src="/images/clinic-suite.webp" alt="Clinic lounge with wood panelling, plants and leather chairs" objectPosition="center 62%" />
        </div>
        <div className="wrap py-16 sm:py-24">
          <h2 className="title max-w-4xl">One front desk and one patient file for skin, hair and teeth</h2>
          <div className="mt-12 grid gap-8 md:grid-cols-3 md:gap-12">
            {CLINIC_TRUST_PILLARS.map((p) => (
              <div key={p.title}>
                <h3 className="text-2xl font-medium">{p.title}</h3>
                <p className="mt-2 text-lg leading-snug text-[#4E524F]">{p.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
