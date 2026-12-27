import type { WingId } from '@/features/clinic-wings/types/clinic.types';
import type { ChatLang } from './concierge.logic';

/** Every fixed text of the chat window, in both languages. */
export const CHAT_COPY = {
  en: {
    label: 'Aurelia clinic assistant',
    title: 'Aurelia AI',
    wings: { skin: 'Skin & Laser', hair: 'Hair', dental: 'Dental' },
    placeholder: 'Ask about prices, time, recovery...',
    question: 'Your question',
    send: 'Send message',
    close: 'Close the assistant',
    sent: 'Sent',
    answered: 'Answered',
    writing: 'Writing a reply',
    note: 'AI can make mistakes; the doctor confirms everything. Please leave out personal details.',
  },
  roman: {
    label: 'Aurelia clinic assistant',
    title: 'Aurelia AI',
    wings: { skin: 'Skin, Laser', hair: 'Baal', dental: 'Daant' },
    placeholder: 'Price ya waqt poochein...',
    question: 'Aap ka sawal',
    send: 'Message bhejein',
    close: 'Chat band karein',
    sent: 'Bhej diya',
    answered: 'Jawab aa gaya',
    writing: 'Jawab likha ja raha hai',
    note: 'AI se ghalti ho sakti hai, har baat doctor confirm karte hain. Zaati maloomat na likhein.',
  },
} as const satisfies Record<ChatLang, { readonly wings: Record<WingId, string>; readonly [key: string]: unknown }>;

const KEY = 'aurelia-chat-language';
/** The visitor's last choice; on a first visit Roman Urdu when the phone itself is set to Urdu. */
export function firstChatLang(): ChatLang {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    // Storage can be switched off; the chat then starts in the phone's language.
  }
  if (saved === 'en' || saved === 'roman') return saved;
  // 'urdu' is what the switch saved while it still offered Urdu script.
  return saved === 'urdu' || navigator.language.toLowerCase().startsWith('ur') ? 'roman' : 'en';
}

export function rememberChatLang(lang: ChatLang): void {
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    // Nothing to do: the choice still holds until the page is closed.
  }
}
