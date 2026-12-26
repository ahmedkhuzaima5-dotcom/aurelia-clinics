import { useCallback, useEffect, useReducer, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { ConceptBar } from '@/components/layout/ConceptBar';
import { SheetModal } from '@/components/ui/SheetModal';
import { WhatsAppPreview } from '@/components/ui/WhatsAppPreview';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { ClinicHeader } from '@/features/clinic-wings/components/ClinicHeader';
import { HeroStage25D } from '@/features/clinic-wings/components/HeroStage25D';
import { TreatmentExplorer } from '@/features/clinic-wings/components/TreatmentExplorer';
import { ClinicSanctuary } from '@/features/clinic-wings/components/ClinicSanctuary';
import { MobileBottomDock } from '@/features/clinic-wings/components/MobileBottomDock';
import { BeforeAfterSlider } from '@/features/before-after/components/BeforeAfterSlider';
import { WingEstimator } from '@/features/estimators/components/WingEstimator';
import { BookingSheet } from '@/features/booking/components/BookingSheet';
import { bookingReducer } from '@/features/booking/logic/bookingMachine';
import { AiConciergeWidget } from '@/features/concierge/components/AiConciergeWidget';
import type { BookingPrefill, WingId } from '@/features/clinic-wings/types/clinic.types';
import { CLINIC_HOURS, WING_ORDER, WINGS } from '@/features/clinic-wings/data/clinicData';

export function App() {
  const [activeWing, setActiveWing] = useState<WingId>('skin');
  const [conciergeOpen, setConciergeOpen] = useState<boolean>(false);
  const [whatsAppOpen, setWhatsAppOpen] = useState<boolean>(false);
  const [bookingState, dispatchBooking] = useReducer(bookingReducer, {
    status: 'closed',
  });

  // Sync root <html data-wing="..."> CSS tokens cleanly for zero-reflow wing theming
  useEffect(() => {
    document.documentElement.setAttribute('data-wing', activeWing);
  }, [activeWing]);

  const handleOpenBooking = useCallback(
    (prefill?: BookingPrefill) => {
      dispatchBooking({
        type: 'OPEN',
        wing: prefill?.wing ?? activeWing,
        initialNote: prefill?.summaryNote,
      });
    },
    [activeWing],
  );

  const closeWhatsApp = useCallback(() => setWhatsAppOpen(false), []);

  const handleJumpToEstimator = useCallback(() => {
    const el = document.getElementById('estimator');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-[#FAF8F5] text-[#141514] pb-24 md:pb-0">
        <ConceptBar />
        <ClinicHeader
          activeWing={activeWing}
          onSelectWing={setActiveWing}
          onOpenBooking={() => handleOpenBooking()}
        />

        <main>
          <ErrorBoundary fallbackTitle="Hero Showcase">
            <HeroStage25D
              activeWing={activeWing}
              onSelectWing={setActiveWing}
              onOpenBooking={() => handleOpenBooking()}
              onJumpToEstimator={handleJumpToEstimator}
            />
          </ErrorBoundary>

          <ErrorBoundary fallbackTitle="Clinical Transformations">
            <BeforeAfterSlider
              activeWing={activeWing}
              onSelectWing={setActiveWing}
              onBookCase={(note) =>
                handleOpenBooking({ wing: activeWing, summaryNote: note })
              }
            />
          </ErrorBoundary>

          <ErrorBoundary fallbackTitle="Interactive Estimator">
            <WingEstimator
              activeWing={activeWing}
              onSelectWing={setActiveWing}
              onLockEstimate={(prefill) => handleOpenBooking(prefill)}
            />
          </ErrorBoundary>

          <ErrorBoundary fallbackTitle="Clinical Protocols">
            <TreatmentExplorer
              activeWing={activeWing}
              onBookTreatment={(prefill) => handleOpenBooking(prefill)}
            />
          </ErrorBoundary>

          <ErrorBoundary fallbackTitle="Clinic Sanctuary">
            <ClinicSanctuary
              activeWing={activeWing}
              onSelectWing={setActiveWing}
              onOpenBooking={(wing, note) =>
                handleOpenBooking({ wing, summaryNote: note })
              }
            />
          </ErrorBoundary>
        </main>

        {/* Footer */}
        <footer className="border-t border-black/8 bg-white py-12">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
            <div>
              <p className="font-editorial text-2xl font-medium text-[#141514]">
                AURELIA Medical Suites
              </p>
              <p className="mt-1 text-xs text-[#6C706D]">
                Skin and laser, hair transplants and cosmetic dentistry
              </p>
              <p className="mt-1 font-mono-tabular text-[11px] text-[#6C706D]">
                F-7 Markaz &amp; Blue Area, Islamabad · {CLINIC_HOURS}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {WING_ORDER.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setActiveWing(id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="min-h-[40px] rounded-full border border-black/10 px-4 text-xs font-medium text-[#4E524F] transition-colors hover:border-black/25 hover:text-[#141514]"
                >
                  {WINGS[id].shortLabel}
                </button>
              ))}
            </div>
          </div>
        </footer>

        {/* Mobile Native-App Bottom Dock */}
        <MobileBottomDock
          onJumpEstimator={handleJumpToEstimator}
          onOpenBooking={() => handleOpenBooking()}
          onOpenConcierge={() => setConciergeOpen(true)}
          onOpenWhatsApp={() => setWhatsAppOpen(true)}
        />

        <SheetModal
          open={whatsAppOpen}
          onClose={closeWhatsApp}
          title="WhatsApp"
          subtitle="One tap opens a chat with this message ready to send."
        >
          <WhatsAppPreview
            direction="sent"
            message={`Assalam-o-Alaikum! I would like to know more about ${WINGS[activeWing].fullName}. When can I visit?`}
            note="On a live site this opens the clinic's own WhatsApp. Aurelia is made up, so nothing is sent here."
          />
        </SheetModal>

        {/* Deterministic FSM Booking Sheet */}
        <BookingSheet state={bookingState} dispatch={dispatchBooking} />

        {/* Scripted clinic assistant */}
        <AiConciergeWidget
          activeWing={activeWing}
          open={conciergeOpen}
          onToggle={setConciergeOpen}
          onTriggerBooking={(wing, note) => handleOpenBooking({ wing, summaryNote: note })}
          onTriggerEstimator={(wing) => {
            setActiveWing(wing);
            handleJumpToEstimator();
          }}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
