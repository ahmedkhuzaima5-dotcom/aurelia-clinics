import type { WingId } from '@/features/clinic-wings/types/clinic.types';
import { createAssistantMessage, type ChatLang, type ConciergeMessage } from './concierge.logic';

/** Longer than the server's own limit, so a slow answer still arrives. */
const TIMEOUT_MS = 14_000;

interface AssistantAnswer {
  readonly reply: string;
  readonly button: 'book' | 'calculator' | 'none';
  readonly wing: WingId;
}

/** Sends the last messages to the AI. Throws when there is no answer; the caller then uses the scripted reply. */
export async function askAssistant(
  history: readonly ConciergeMessage[],
  wing: WingId,
  lang: ChatLang,
): Promise<ConciergeMessage> {
  const res = await fetch(`${import.meta.env.BASE_URL}chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      wing,
      lang,
      messages: history.slice(-8).map((m) => ({ role: m.sender, text: m.text })),
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`assistant ${res.status}`);
  const answer = (await res.json()) as AssistantAnswer;
  const intent = answer.button === 'book' ? 'book' : answer.button === 'calculator' ? 'estimator' : undefined;
  return createAssistantMessage(answer.reply, intent, answer.wing);
}
