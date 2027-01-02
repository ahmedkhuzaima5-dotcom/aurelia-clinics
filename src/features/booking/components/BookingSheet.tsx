import { useEffect } from 'react';
import { CheckCircle2, Info, Loader2 } from 'lucide-react';
import { SheetModal } from '@/components/ui/SheetModal';
import { WING_ORDER, WINGS } from '@/features/clinic-wings/data/clinicData';
import type { WingId } from '@/features/clinic-wings/types/clinic.types';
import { WhatsAppPreview } from '@/components/ui/WhatsAppPreview';
import { formatVisitDate } from '@/lib/format';
import {
  bookingFormSchema,
  bookingWindow,
  generateBookingReference,
  openSlots,
  SLOTS,
  type BookingConfirmation,
  type BookingMachineEvent,
  type BookingMachineState,
} from '../logic/bookingMachine';

interface BookingSheetProps {
  readonly state: BookingMachineState;
  readonly dispatch: React.Dispatch<BookingMachineEvent>;
}

const BRANCH_OPTIONS = bookingFormSchema.innerType().shape.branch.options;

function confirmationMessage({ referenceCode, payload }: BookingConfirmation): string {
  return [
    `Assalam-o-Alaikum ${payload.patientName}, your visit to Aurelia is booked.`,
    '',
    `${WINGS[payload.wing].fullName}`,
    `${formatVisitDate(payload.preferredDate)}, ${payload.preferredSlot}`,
    `${payload.branch}`,
    `Ref: ${referenceCode}`,
    '',
    'Reply 1 to confirm or 2 to change the time.',
  ].join('\n');
}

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
      scrollTopOn={state.status === 'confirmed'}
      onClose={handleClose}
      title={
        state.status === 'confirmed'
          ? 'Your visit is booked'
          : 'Book a consultation'
      }
      subtitle={
        state.status === 'confirmed'
          ? 'This is what your patient would see.'
          : 'The first visit includes a scan. Nothing to pay now.'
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
            <span className="font-mono-tabular mt-4 inline-block rounded-full bg-[#F5F5F3] px-3.5 py-1 text-[13px] font-semibold text-[#141514]">
              Ref: {state.confirmation.referenceCode}
            </span>
            <h3 className="mt-3 font-editorial text-2xl font-medium text-[#141514]">
              See you soon, {state.confirmation.payload.patientName}.
            </h3>
            <p className="mt-2 text-sm text-[#4E524F]">
              {WINGS[state.confirmation.payload.wing].fullName} ·{' '}
              {state.confirmation.payload.branch}
            </p>
            <p className="font-mono-tabular mt-1 text-[13px] font-semibold text-[#141514]">
              {formatVisitDate(state.confirmation.payload.preferredDate)},{' '}
              {state.confirmation.payload.preferredSlot}
            </p>
          </div>

          <WhatsAppPreview
            direction="received"
            message={confirmationMessage(state.confirmation)}
            note="On a live site the patient gets this on WhatsApp and the clinic gets it in its calendar. Here nothing is sent."
          />

          <button
            type="button"
            onClick={handleClose}
            className="min-h-[44px] w-full rounded-full border border-black/12 text-sm font-medium text-[#4E524F] hover:bg-black/4"
          >
            Back to the website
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
            <span className="block text-[13px] font-semibold text-[#6C706D]">
              Department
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
                    className={`min-h-[44px] rounded-xl border px-2 text-[13px] font-semibold transition-colors ${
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
              <label htmlFor="patient-name" className="block text-[13px] font-semibold text-[#141514]">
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
                <p className="mt-1 text-[13px] font-medium text-red-700">
                  {state.fieldErrors.patientName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="patient-phone" className="block text-[13px] font-semibold text-[#141514]">
                WhatsApp / Mobile *
              </label>
              <input
                id="patient-phone"
                type="tel"
                autoComplete="tel"
                placeholder="03XX XXXXXXX"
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
                <p className="mt-1 text-[13px] font-medium text-red-700">
                  {state.fieldErrors.phone}
                </p>
              )}
            </div>
          </div>

          {/* Branch & Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="clinic-branch" className="block text-[13px] font-semibold text-[#141514]">
                Branch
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
              <label htmlFor="visit-date" className="block text-[13px] font-semibold text-[#141514]">
                Date
              </label>
              <input
                id="visit-date"
                type="date"
                min={bookingWindow().min}
                max={bookingWindow().max}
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
              {state.status === 'editing' && state.fieldErrors.preferredDate && (
                <p className="mt-1 text-[13px] font-medium text-red-700">{state.fieldErrors.preferredDate}</p>
              )}
            </div>
          </div>

          {/* Time Slots */}
          <div>
            <span className="block text-[13px] font-semibold text-[#141514]">
              Time
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SLOTS.map((slot) => {
                const open = openSlots(state.draft.preferredDate).includes(slot);
                const active = open && state.draft.preferredSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={!open}
                    aria-pressed={active}
                    onClick={() =>
                      dispatch({
                        type: 'UPDATE_FIELD',
                        field: 'preferredSlot',
                        value: slot,
                      })
                    }
                    className={`min-h-[44px] rounded-xl border font-mono-tabular text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:line-through disabled:opacity-40 ${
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
            {state.status === 'editing' && state.fieldErrors.preferredSlot && (
              <p className="mt-1 text-[13px] font-medium text-red-700">{state.fieldErrors.preferredSlot}</p>
            )}
          </div>

          {/* Pre-filled Calculator / Notes */}
          <div>
            <label htmlFor="visit-notes" className="block text-[13px] font-semibold text-[#141514]">
              Note for the doctor (optional)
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
              placeholder="What would you like help with?"
              maxLength={400}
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
                <span>Booking...</span>
              </>
            ) : (
              <span>Book this visit</span>
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[13px] text-[#6C706D]">
            <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Concept website: nothing you type here is sent or saved.</span>
          </p>
        </form>
      ) : null}
    </SheetModal>
  );
}
