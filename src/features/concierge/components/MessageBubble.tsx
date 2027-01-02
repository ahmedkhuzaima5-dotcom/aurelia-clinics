import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { ConciergeAction, ConciergeMessage } from '../logic/concierge.logic';
import { AssistantMark } from './AssistantMark';
import { SPRING_TACTILE, TRANSITION_WING } from '@/lib/motion';

const isUrdu = (text: string) => /[\u0600-\u06ff]/.test(text);
/** Gap between two words of an arriving answer, and the most a long one may take. */
const WORD_MS = 26;
const WORDS_MS = 950;

/** The small tile with the logo beside everything the assistant says. */
export function AssistantAvatar({ thinking = false }: { readonly thinking?: boolean }) {
  return (
    <span
      className="mark-host mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[10px] text-white"
      style={{ backgroundColor: 'var(--wing-accent)' }}
    >
      <AssistantMark state={thinking ? 'thinking' : 'idle'} className="h-[18px] w-[18px]" />
    </span>
  );
}

function Ticks({ answered, label }: { readonly answered: boolean; readonly label: string }) {
  const draw = (delay: number) => ({
    initial: { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { ...TRANSITION_WING, delay },
  });
  return (
    <span className="mt-1 flex h-3 items-center px-1" style={{ color: answered ? 'var(--wing-accent)' : '#6C706D' }}>
      <svg viewBox="0 0 22 12" className="h-3 w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <motion.path d="M2 6.5 5.6 10 13 2" {...draw(0.28)} />
        {answered && <motion.path d="M9.4 10 16.8 2" {...draw(0)} />}
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}

interface MessageBubbleProps {
  readonly message: ConciergeMessage;
  /** Just sent or just answered: it moves in. Older messages are simply there. */
  readonly fresh: boolean;
  /** Only for the visitor's own messages. */
  readonly receipt?: { readonly answered: boolean; readonly label: string };
  readonly onAction: (action: ConciergeAction) => void;
}

export function MessageBubble({ message, fresh, receipt, onAction }: MessageBubbleProps) {
  const { sender, action } = message;
  // A price range stays on one line.
  const text = message.text.replace(/–(?=\d)/g, '–\u2060');
  const urdu = isUrdu(text);
  const words = text.split(/(\s+)/);
  const wordDelay = Math.min(WORD_MS, WORDS_MS / Math.max(1, words.length / 2));

  if (sender === 'user') {
    return (
      <div className="flex flex-col items-end">
        <motion.div
          initial={fresh ? { opacity: 0, y: 56, scale: 0.9 } : false}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={SPRING_TACTILE}
          dir={urdu ? 'rtl' : 'ltr'}
          className={`max-w-[86%] origin-bottom whitespace-pre-line rounded-2xl rounded-ee-sm bg-[#141514] px-4 py-3 text-sm leading-relaxed text-white ${urdu ? 'font-urdu py-1.5' : ''}`}
        >
          {text}
        </motion.div>
        {receipt && <Ticks {...receipt} />}
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2">
      <AssistantAvatar />
      <div className="flex min-w-0 flex-col items-start">
        <motion.div
          initial={fresh ? { opacity: 0.4, scale: 0.96 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={SPRING_TACTILE}
          dir={urdu ? 'rtl' : 'ltr'}
          data-from="assistant"
          className={`origin-top whitespace-pre-line rounded-2xl rounded-ss-sm border border-black/8 bg-white px-4 py-3 text-sm leading-relaxed text-[#141514] shadow-2xs ${urdu ? 'font-urdu py-1.5' : ''}`}
        >
          {fresh
            ? words.map((word, i) => (
                <span key={i} className="word-in" style={{ animationDelay: `${Math.round((i / 2) * wordDelay)}ms` }}>
                  {word}
                </span>
              ))
            : text}
        </motion.div>
        {action && (
          <motion.button
            type="button"
            initial={fresh ? { opacity: 0, y: 8 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...TRANSITION_WING, delay: fresh ? ((words.length / 2) * wordDelay) / 1000 + 0.1 : 0 }}
            onClick={() => onAction(action)}
            dir={urdu ? 'rtl' : 'ltr'}
            className={`mt-2 inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold text-white shadow-xs ${urdu ? 'font-urdu' : ''}`}
            style={{ backgroundColor: 'var(--wing-accent)' }}
          >
            <span>{action.label}</span>
            <ArrowRight className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden="true" />
          </motion.button>
        )}
      </div>
    </div>
  );
}
