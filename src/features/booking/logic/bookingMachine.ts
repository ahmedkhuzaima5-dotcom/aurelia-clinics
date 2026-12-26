import { z } from 'zod';
import type { WingId } from '@/features/clinic-wings/types/clinic.types';

export const bookingFormSchema = z.object({
  wing: z.enum(['skin', 'hair', 'dental']),
  patientName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(80, 'Name must be under 80 characters.'),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s()-]{8,18}$/, 'Enter a valid WhatsApp / mobile number (e.g. 0300 1234567).'),
  branch: z.enum(['Islamabad — F-7 Markaz', 'Islamabad — Blue Area Suite', 'Online Video Assessment']),
  preferredDate: z.string().min(1, 'Please select a preferred date.'),
  preferredSlot: z.enum(['11:00 AM', '01:30 PM', '04:00 PM', '06:30 PM']),
  notes: z.string().max(400).optional(),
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

function getTomorrowIsoDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().split('T')[0] ?? '2026-12-27';
}

export function createInitialDraft(wing: WingId, initialNote?: string): BookingFormPayload {
  return {
    wing,
    patientName: '',
    phone: '',
    branch: 'Islamabad — F-7 Markaz',
    preferredDate: getTomorrowIsoDate(),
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
