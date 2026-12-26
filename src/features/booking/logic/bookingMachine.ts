import { z } from 'zod';
import type { WingId } from '@/features/clinic-wings/types/clinic.types';

export const SLOTS = ['11:00 AM', '01:30 PM', '04:00 PM', '06:30 PM'] as const;
export type Slot = (typeof SLOTS)[number];

const SLOT_MINUTES: Record<Slot, number> = {
  '11:00 AM': 660,
  '01:30 PM': 810,
  '04:00 PM': 960,
  '06:30 PM': 1110,
};
const DAYS_AHEAD = 60;

/** Date and time at the clinic, wherever the visitor is. */
function clinicNow(now = new Date()): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  };
}

const addDays = (iso: string, days: number) =>
  new Date(Date.parse(`${iso}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
const isSunday = (iso: string) => new Date(`${iso}T00:00:00Z`).getUTCDay() === 0;

/** Times still open on a day: none in the past or on Sunday, and today only those at least an hour away. */
export function openSlots(iso: string, now?: Date): readonly Slot[] {
  const { date, minutes } = clinicNow(now);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || iso < date || iso > addDays(date, DAYS_AHEAD) || isSunday(iso)) return [];
  return iso === date ? SLOTS.filter((s) => SLOT_MINUTES[s] >= minutes + 60) : SLOTS;
}

export function bookingWindow(now?: Date): { min: string; max: string } {
  const { date } = clinicNow(now);
  return { min: date, max: addDays(date, DAYS_AHEAD) };
}

function firstOpenDate(now?: Date): string {
  let day = addDays(clinicNow(now).date, 1);
  while (openSlots(day, now).length === 0) day = addDays(day, 1);
  return day;
}

function dateProblem(iso: string): string | null {
  const { min, max } = bookingWindow();
  if (!iso) return 'Please choose a date.';
  if (iso < min) return 'That date has passed. Please choose a later one.';
  if (iso > max) return 'You can book up to 60 days ahead.';
  if (isSunday(iso)) return 'We are closed on Sunday. Please choose another day.';
  if (openSlots(iso).length === 0) return 'No times left today. Please choose another day.';
  return null;
}

export const bookingFormSchema = z.object({
  wing: z.enum(['skin', 'hair', 'dental']),
  patientName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name.')
    .max(80, 'Name must be under 80 characters.'),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s()-]{8,18}$/, 'Enter your full number, for example 03XX XXXXXXX.')
    .refine((v) => {
      const digits = v.replace(/\D/g, '').length;
      return digits >= 10 && digits <= 15;
    }, 'Enter your full number, for example 03XX XXXXXXX.'),
  branch: z.enum(['F-7 Markaz, Islamabad', 'Blue Area, Islamabad', 'Video consultation']),
  preferredDate: z.string().superRefine((iso, ctx) => {
    const problem = dateProblem(iso);
    if (problem) ctx.addIssue({ code: z.ZodIssueCode.custom, message: problem });
  }),
  preferredSlot: z.enum(SLOTS),
  notes: z.string().max(400, 'Please keep the note under 400 characters.').optional(),
}).superRefine((form, ctx) => {
  if (!dateProblem(form.preferredDate) && !openSlots(form.preferredDate).includes(form.preferredSlot)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['preferredSlot'], message: 'That time has passed. Please choose another.' });
  }
});

export type BookingFormPayload = z.infer<typeof bookingFormSchema>;

export interface BookingConfirmation {
  readonly referenceCode: string;
  readonly payload: BookingFormPayload;
  readonly confirmedAtISO: string;
}

export type BookingMachineState =
  | { readonly status: 'closed' }
  | {
      readonly status: 'editing';
      readonly draft: BookingFormPayload;
      readonly fieldErrors: Partial<Record<keyof BookingFormPayload, string>>;
    }
  | {
      readonly status: 'submitting';
      readonly draft: BookingFormPayload;
    }
  | {
      readonly status: 'confirmed';
      readonly confirmation: BookingConfirmation;
    };

export type BookingMachineEvent =
  | {
      readonly type: 'OPEN';
      readonly wing: WingId;
      readonly initialNote?: string;
    }
  | {
      readonly type: 'UPDATE_FIELD';
      readonly field: keyof BookingFormPayload;
      readonly value: string;
    }
  | { readonly type: 'SUBMIT' }
  | { readonly type: 'CONFIRM_SUCCESS'; readonly referenceCode: string }
  | { readonly type: 'CLOSE' };

export function createInitialDraft(wing: WingId, initialNote?: string): BookingFormPayload {
  return {
    wing,
    patientName: '',
    phone: '',
    branch: 'F-7 Markaz, Islamabad',
    preferredDate: firstOpenDate(),
    preferredSlot: '04:00 PM',
    notes: initialNote ?? '',
  };
}

export function bookingReducer(
  state: BookingMachineState,
  event: BookingMachineEvent,
): BookingMachineState {
  switch (event.type) {
    case 'OPEN':
      return {
        status: 'editing',
        draft: createInitialDraft(event.wing, event.initialNote),
        fieldErrors: {},
      };

    case 'CLOSE':
      return { status: 'closed' };

    case 'UPDATE_FIELD': {
      if (state.status !== 'editing') return state;
      const nextErrors = { ...state.fieldErrors };
      delete nextErrors[event.field];
      if (event.field === 'preferredDate') delete nextErrors.preferredSlot;
      return {
        status: 'editing',
        draft: {
          ...state.draft,
          [event.field]: event.value,
        },
        fieldErrors: nextErrors,
      };
    }

    case 'SUBMIT': {
      if (state.status !== 'editing') return state;
      const parsed = bookingFormSchema.safeParse(state.draft);
      if (!parsed.success) {
        const fieldErrors: Partial<Record<keyof BookingFormPayload, string>> = {};
        for (const issue of parsed.error.issues) {
          const key = issue.path[0] as keyof BookingFormPayload | undefined;
          if (key && !fieldErrors[key]) {
            fieldErrors[key] = issue.message;
          }
        }
        return {
          status: 'editing',
          draft: state.draft,
          fieldErrors,
        };
      }
      return {
        status: 'submitting',
        draft: parsed.data,
      };
    }

    case 'CONFIRM_SUCCESS': {
      if (state.status !== 'submitting') return state;
      return {
        status: 'confirmed',
        confirmation: {
          referenceCode: event.referenceCode,
          payload: state.draft,
          confirmedAtISO: new Date().toISOString(),
        },
      };
    }
  }
}

export function generateBookingReference(wing: WingId): string {
  const prefix = wing === 'skin' ? 'SKN' : wing === 'hair' ? 'FUE' : 'DNL';
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `AUR-${prefix}-${digits}`;
}
