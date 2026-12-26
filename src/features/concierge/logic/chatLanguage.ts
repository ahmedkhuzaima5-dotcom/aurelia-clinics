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
  urdu: {
    label: 'اوریلیا کلینک اسسٹنٹ',
    title: 'Aurelia AI',
    wings: { skin: 'جلد اور لیزر', hair: 'بال', dental: 'دانت' },
    placeholder: 'قیمت، وقت یا اپائنٹمنٹ کا پوچھیں',
    question: 'آپ کا سوال',
    send: 'پیغام بھیجیں',
    close: 'چیٹ بند کریں',
    sent: 'بھیج دیا',
    answered: 'جواب آ گیا',
    writing: 'جواب لکھا جا رہا ہے',
    note: 'AI سے غلطی ہو سکتی ہے، ہر بات کی تصدیق ڈاکٹر کرتے ہیں۔ ذاتی معلومات نہ لکھیں۔',
  },
} as const satisfies Record<ChatLang, { readonly wings: Record<WingId, string>; readonly [key: string]: unknown }>;

const KEY = 'aurelia-chat-language';
const FONT = 'https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;600&display=swap';

/** The Urdu font is large, so it is only fetched once somebody wants Urdu. */
export function loadUrduFont(): void {
  if (document.querySelector(`link[href="${FONT}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = FONT;
  document.head.append(link);
}

/** The visitor's last choice; on a first visit Urdu when the phone itself is set to Urdu. */
export function firstChatLang(): ChatLang {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    // Storage can be switched off; the chat then starts in the phone's language.
  }
  if (saved === 'en' || saved === 'urdu') return saved;
  return navigator.language.toLowerCase().startsWith('ur') ? 'urdu' : 'en';
}

export function rememberChatLang(lang: ChatLang): void {
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    // Nothing to do: the choice still holds until the page is closed.
  }
}
