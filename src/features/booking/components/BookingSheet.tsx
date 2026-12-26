import { useEffect } from 'react';
import { CheckCircle2, Loader2, MessageCircle, ShieldCheck } from 'lucide-react';
import { SheetModal } from '@/components/ui/SheetModal';
import { WING_ORDER, WINGS } from '@/features/clinic-wings/data/clinicData';
import type { WingId } from '@/features/clinic-wings/types/clinic.types';
import { buildWhatsAppUrl } from '@/lib/format';
import {
  generateBookingReference,
  type BookingFormPayload,
  type BookingMachineEvent,
  type BookingMachineState,
} from '../logic/bookingMachine';

interface BookingSheetProps {
  readonly state: BookingMachineState;
  readonly dispatch: React.Dispatch<BookingMachineEvent>;
}

const BRANCH_OPTIONS: readonly BookingFormPayload['branch'][] = [
  'Islamabad — F-7 Markaz',
  'Islamabad — Blue Area Suite',
  'Online Video Assessment',
];

const SLOT_OPTIONS: readonly BookingFormPayload['preferredSlot'][] = [
  '11:00 AM',
  '01:30 PM',
  '04:00 PM',
  '06:30 PM',
];

export function BookingSheet({ state, dispatch }: BookingSheetProps) {
  const isOpen = state.status !== 'closed';

  // Deterministic simulated booking commit when FSM enters 'submitting'
  useEffect(() => {
    if (state.status !== 'submitting') return;
    const timer = window.setTimeout(() => {
      dispatch({
        type: 'CONFIRM_SUCCESS',
        referenceCode: generateBookingReference(state.draft.wing),
      });
    }, 550);
    return () => window.clearTimeout(timer);
  }, [state, dispatch]);

  const handleClose = () => dispatch({ type: 'CLOSE' });

  return (
    <SheetModal
      open={isOpen}
      onClose={handleClose}
      title={
        state.status === 'confirmed'
          ? 'Private Slot Reserved'
          : 'Reserve Private Consultation'
      }
      subtitle={
        state.status === 'confirmed'
          ? 'Our medical coordinator has queued your priority suite.'
          : 'Includes 3D digital baseline scan · Zero upfront fee'
      }
    >
      {state.status === 'confirmed' ? (
        <div className="space-y-6">
          <div className="rounded-3xl border border-black/8 bg-white p-6 text-center shadow-xs">
            <div
              className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{ backgroundColor: 'var(--wing-accent)' }}
            >
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </div>
            <span className="font-mono-tabular mt-4 inline-block rounded-full bg-[#FAF8F5] px-3.5 py-1 text-xs font-semibold text-[#141514]">
              Ref: {state.confirmation.referenceCode}
            </span>
            <h3 className="mt-3 font-editorial text-2xl font-medium text-[#141514]">
              See you soon, {state.confirmation.payload.patientName}.
            </h3>
            <p className="mt-2 text-sm text-[#4E524F]">
              {WINGS[state.confirmation.payload.wing].fullName} ·{' '}
              {state.confirmation.payload.branch}
            </p>
            <p className="font-mono-tabular mt-1 text-xs font-semibold text-[#141514]">
              {state.confirmation.payload.preferredDate} at{' '}
              {state.confirmation.payload.preferredSlot}
            </p>
          </div>

          <a
            href={buildWhatsAppUrl(
              `Assalam-o-Alaikum Aurelia! I just reserved slot ${state.confirmation.referenceCode}.\nName: ${state.confirmation.payload.patientName}\nWing: ${WINGS[state.confirmation.payload.wing].fullName}\nBranch: ${state.confirmation.payload.branch}\nDate & Time: ${state.confirmation.payload.preferredDate} @ ${state.confirmation.payload.preferredSlot}${state.confirmation.payload.notes ? `\nNotes: ${state.confirmation.payload.notes}` : ''}`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#185D47] px-6 text-sm font-semibold text-white transition-transform hover:brightness-110 active:scale-[0.98]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Send Pass to Clinic WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleClose}
            className="min-h-[44px] w-full rounded-full border border-black/12 text-sm font-medium text-[#4E524F] hover:bg-black/4"
          >
            Return to Website
          </button>
        </div>
      ) : state.status === 'editing' || state.status === 'submitting' ? (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            dispatch({ type: 'SUBMIT' });
          }}
          className="space-y-5"
        >
          {/* Wing Selector */}
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-[#6C706D]">
              Clinical Wing
            </span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {WING_ORDER.map((id: WingId) => {
                const active = state.draft.wing === id;
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={state.status === 'submitting'}
                    onClick={() =>
                      dispatch({ type: 'UPDATE_FIELD', field: 'wing', value: id })
                    }
                    className={`min-h-[44px] rounded-xl border px-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-transparent bg-[#141514] text-white'
                        : 'border-black/10 bg-white text-[#4E524F]'
                    }`}
                  >
                    {WINGS[id].shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Name & Phone */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="patient-name" className="block text-xs font-semibold text-[#141514]">
                Full Name *
              </label>
              <input
                id="patient-name"
                type="text"
                autoComplete="name"
                placeholder="e.g. Hamza Tariq"
                value={state.draft.patientName}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_FIELD',
                    field: 'patientName',
                    value: e.target.value,
                  })
                }
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-black/14 bg-white px-3.5 text-sm text-[#141514] outline-none focus:border-[#141514]"
              />
              {state.status === 'editing' && state.fieldErrors.patientName && (
                <p className="mt-1 text-xs font-medium text-red-700">
                  {state.fieldErrors.patientName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="patient-phone" className="block text-xs font-semibold text-[#141514]">
                WhatsApp / Mobile *
              </label>
              <input
                id="patient-phone"
                type="tel"
                autoComplete="tel"
                placeholder="0300 1234567"
                value={state.draft.phone}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_FIELD',
                    field: 'phone',
                    value: e.target.value,
                  })
                }
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-black/14 bg-white px-3.5 text-sm text-[#141514] outline-none focus:border-[#141514]"
              />
              {state.status === 'editing' && state.fieldErrors.phone && (
                <p className="mt-1 text-xs font-medium text-red-700">
                  {state.fieldErrors.phone}
                </p>
              )}
            </div>
          </div>

          {/* Branch & Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="clinic-branch" className="block text-xs font-semibold text-[#141514]">
                Preferred Suite
              </label>
              <select
                id="clinic-branch"
                value={state.draft.branch}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_FIELD',
                    field: 'branch',
                    value: e.target.value,
                  })
                }
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-black/14 bg-white px-3.5 text-sm text-[#141514] outline-none focus:border-[#141514]"
              >
                {BRANCH_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="visit-date" className="block text-xs font-semibold text-[#141514]">
                Preferred Date
              </label>
              <input
                id="visit-date"
                type="date"
                value={state.draft.preferredDate}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_FIELD',
                    field: 'preferredDate',
                    value: e.target.value,
                  })
                }
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-black/14 bg-white px-3.5 text-sm text-[#141514] outline-none focus:border-[#141514]"
              />
            </div>
          </div>

          {/* Time Slots */}
          <div>
            <span className="block text-xs font-semibold text-[#141514]">
              Available Private Slots
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SLOT_OPTIONS.map((slot) => {
                const active = state.draft.preferredSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() =>
                      dispatch({
                        type: 'UPDATE_FIELD',
                        field: 'preferredSlot',
                        value: slot,
                      })
                    }
                    className={`min-h-[44px] rounded-xl border font-mono-tabular text-xs font-medium transition-colors ${
                      active
                        ? 'border-transparent text-white'
                        : 'border-black/10 bg-white text-[#141514]'
                    }`}
                    style={active ? { backgroundColor: 'var(--wing-accent)' } : undefined}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pre-filled Calculator / Notes */}
          <div>
            <label htmlFor="visit-notes" className="block text-xs font-semibold text-[#141514]">
              Protocol / Estimate Notes (Optional)
            </label>
            <textarea
              id="visit-notes"
              rows={2}
              value={state.draft.notes ?? ''}
              onChange={(e) =>
                dispatch({
                  type: 'UPDATE_FIELD',
                  field: 'notes',
                  value: e.target.value,
                })
              }
              placeholder="Share any goals or estimator summary..."
              className="mt-1.5 w-full rounded-xl border border-black/14 bg-white p-3 text-sm text-[#141514] outline-none focus:border-[#141514]"
            />
          </div>

          <button
            type="submit"
            disabled={state.status === 'submitting'}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#141514] px-6 text-sm font-semibold text-white transition-transform hover:bg-[#262826] active:scale-[0.98] disabled:opacity-70"
          >
            {state.status === 'submitting' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Confirming Private Suite...</span>
              </>
            ) : (
              <span>Confirm Private Reservation</span>
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#6C706D]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>100% confidential patient record · Instant WhatsApp pass</span>
          </p>
        </form>
      ) : null}
    </SheetModal>
  );
}
