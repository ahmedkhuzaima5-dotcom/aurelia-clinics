import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Send, X } from 'lucide-react';
import type { WingId } from '@/features/clinic-wings/types/clinic.types';
import {
  createGreetingMessage,
  createUserMessage,
  generateConciergeReply,
  hasFixedReply,
  WING_QUICK_PROMPTS,
  type ChatLang,
  type ConciergeAction,
  type ConciergeMessage,
} from '../logic/concierge.logic';
import { askAssistant } from '../logic/assistantApi';
import { CHAT_COPY, firstChatLang, loadUrduFont, rememberChatLang } from '../logic/chatLanguage';
import { AssistantMark } from './AssistantMark';
import { AssistantAvatar, MessageBubble } from './MessageBubble';
import { SPRING_SHEET, SPRING_TACTILE, TRANSITION_WING } from '@/lib/motion';

/** A fixed reply is ready at once; this short pause lets the visitor see their own message land first. */
const FIXED_REPLY_MS = 650;
const LANGS: readonly (readonly [ChatLang, string, string])[] = [
  ['en', 'EN', 'English'],
  ['urdu', 'اردو', 'اردو'],
];

interface AiConciergeWidgetProps {
  readonly activeWing: WingId;
  readonly open: boolean;
  readonly onToggle: (open: boolean) => void;
  readonly onTriggerBooking: (wing: WingId, note: string) => void;
  readonly onTriggerEstimator: (wing: WingId) => void;
}

export function AiConciergeWidget({
  activeWing,
  open,
  onToggle,
  onTriggerBooking,
  onTriggerEstimator,
}: AiConciergeWidgetProps) {
  const [lang, setLang] = useState<ChatLang>(firstChatLang);
  const [messages, setMessages] = useState<readonly ConciergeMessage[]>(() => [
    createGreetingMessage(activeWing, lang),
  ]);
  const [draft, setDraft] = useState<string>('');
  const [thinking, setThinking] = useState<boolean>(false);
  const [sentCount, setSentCount] = useState<number>(0);
  const [firstFresh, setFirstFresh] = useState<number>(Infinity);
  const endRef = useRef<HTMLDivElement>(null);
  const copy = CHAT_COPY[lang];
  const urdu = lang === 'urdu';
  const font = urdu ? 'font-urdu' : '';

  // A conversation that has not started yet follows the department and the language.
  useEffect(() => {
    setMessages((prev) => (prev.length <= 1 ? [createGreetingMessage(activeWing, lang)] : prev));
  }, [activeWing, lang]);

  useEffect(() => {
    if (open && urdu) loadUrduFont();
  }, [open, urdu]);

  // What was already said does not move in again when the chat is opened a second time.
  useEffect(() => {
    if (!open) setFirstFresh(Infinity);
  }, [open]);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages, open, thinking]);

  const pickLang = (next: ChatLang) => {
    if (next === lang) return;
    setLang(next);
    rememberChatLang(next);
    setFirstFresh(messages.length <= 1 ? 0 : Infinity);
  };

  const sendMessage = async (text: string) => {
    const clean = text.trim().slice(0, 400);
    if (!clean || thinking) return;
    const lastTopic = messages.filter((m) => m.sender === 'assistant').at(-1)?.topic;
    const asked = [...messages, createUserMessage(clean)];
    const fixed = generateConciergeReply(clean, activeWing, lastTopic, lang);
    setDraft('');
    setSentCount((n) => n + 1);
    setFirstFresh(messages.length);
    setMessages(asked);
    setThinking(true);
    const reply = hasFixedReply(clean)
      ? await new Promise<ConciergeMessage>((done) => setTimeout(() => done(fixed), FIXED_REPLY_MS))
      : await askAssistant(asked, activeWing, lang).catch(() => fixed);
    setMessages([...asked, reply]);
    setThinking(false);
  };

  const runAction = (action: ConciergeAction) => {
    onToggle(false);
    if (action.intent === 'estimator') onTriggerEstimator(action.wing);
    else onTriggerBooking(action.wing, 'Asked in the website chat');
  };

  return (
    <>
      {/* Desktop Floating Pill Trigger (on a phone the bottom dock opens the chat) */}
      {!open && (
        <button
          type="button"
          onClick={() => onToggle(true)}
          aria-label="Open the clinic assistant"
          className="mark-host ask-pill fixed bottom-6 right-6 z-40 hidden min-h-[56px] items-center gap-3 rounded-full bg-[#141514] py-2.5 pl-3 pr-5 text-sm font-semibold text-white shadow-2xl transition-transform duration-300 active:scale-[0.97] md:inline-flex"
        >
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full text-white"
            style={{ backgroundColor: 'var(--wing-accent)' }}
          >
            <AssistantMark className="h-6 w-6" />
          </span>
          <span>Ask our AI assistant</span>
        </button>
      )}

      {/* Interactive Drawer */}
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={SPRING_SHEET}
            aria-label={copy.label}
            lang={urdu ? 'ur' : 'en'}
            dir={urdu ? 'rtl' : 'ltr'}
            className="fixed bottom-20 right-3 left-3 z-50 flex max-h-[74dvh] origin-bottom flex-col overflow-hidden rounded-[28px] border border-black/12 bg-[#FAF8F5] shadow-2xl sm:left-auto sm:bottom-6 sm:right-6 sm:w-[390px] sm:origin-bottom-right"
          >
            {/* Header: never mirrored, and the window keeps its height, so the switch stays under the finger */}
            <div dir="ltr" className="flex shrink-0 items-center gap-2.5 bg-[#121413] px-4 py-3.5 text-white">
              <motion.span
                initial={{ scale: 0.7, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ ...SPRING_TACTILE, delay: 0.08 }}
                className="mark-host flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white"
                style={{ backgroundColor: 'var(--wing-accent)' }}
              >
                <AssistantMark state={thinking ? 'thinking' : 'idle'} className="h-7 w-7" />
              </motion.span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{copy.title}</p>
                <p className="flex h-5 items-center gap-1.5 text-[11px] text-white/70">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  <span key={lang} className={`lang-in truncate ${font}`}>{copy.wings[activeWing]}</span>
                </p>
              </div>
              <div role="group" aria-label="Chat language" className="flex shrink-0 rounded-full bg-white/10 p-1">
                {LANGS.map(([id, short, name]) => (
                  <button
                    key={id}
                    type="button"
                    lang={id === 'urdu' ? 'ur' : 'en'}
                    aria-label={name}
                    aria-pressed={lang === id}
                    onPointerEnter={id === 'urdu' ? loadUrduFont : undefined}
                    onClick={() => pickLang(id)}
                    className={`relative flex h-9 min-w-[46px] items-center justify-center rounded-full px-2.5 text-xs font-semibold transition-colors duration-200 ${lang === id ? 'text-[#141514]' : 'text-white/75'}`}
                  >
                    {lang === id && (
                      <motion.span layoutId="chat-lang" transition={SPRING_TACTILE} className="absolute inset-0 rounded-full bg-white" />
                    )}
                    <span className={`relative ${id === 'urdu' ? 'text-[13px]' : ''}`}>{short}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onToggle(false)}
                aria-label={copy.close}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Messages Thread */}
            <div className="min-h-[212px] flex-1 space-y-3 overflow-y-auto overflow-x-hidden p-4" role="log" aria-live="polite">
              {messages.map((msg, i) => {
                const answered = i < messages.length - 1;
                return (
                  <MessageBubble
                    key={msg.id}
                    message={msg}
                    fresh={i >= firstFresh}
                    receipt={msg.sender === 'user' ? { answered, label: answered ? copy.answered : copy.sent } : undefined}
                    onAction={runAction}
                  />
                );
              })}
              {thinking && (
                <motion.div
                  initial={{ opacity: 0, y: 14, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ ...SPRING_TACTILE, delay: 0.22 }}
                  className="flex origin-top items-start gap-2"
                  role="status"
                >
                  <AssistantAvatar thinking />
                  <span className="flex min-h-[44px] items-center gap-2.5 rounded-2xl rounded-ss-sm border border-black/8 bg-white px-4 text-[13px] text-[#4E524F] shadow-2xs">
                    <span className={font}>{copy.writing}</span>
                    <span className="flex gap-1" aria-hidden="true">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className="writing-dot h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: 'var(--wing-accent)', animationDelay: `${i * 130}ms` }}
                        />
                      ))}
                    </span>
                  </span>
                </motion.div>
              )}
              <div ref={endRef} />
            </div>

            {/* Wing-Contextual Quick Prompts */}
            <div key={lang} className="lang-in flex min-h-[54px] shrink-0 items-center gap-1.5 overflow-x-auto border-t border-black/8 bg-white/80 px-4 py-2.5">
              {WING_QUICK_PROMPTS[lang][activeWing].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  disabled={thinking}
                  className={`shrink-0 rounded-full border border-black/10 bg-[#FAF8F5] px-3 text-[#141514] transition-[border-color,transform,opacity] duration-150 hover:border-black/25 active:scale-[0.97] disabled:opacity-50 ${urdu ? 'font-urdu py-0.5 text-xs' : 'py-1.5 text-[11px] font-medium'}`}
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(draft);
              }}
              className="flex shrink-0 items-center gap-2 border-t border-black/8 bg-white px-3 pt-3"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={copy.placeholder}
                aria-label={copy.question}
                maxLength={400}
                dir={draft ? 'auto' : undefined}
                className={`min-h-[46px] min-w-0 flex-1 rounded-full bg-[#FAF8F5] px-4 text-sm text-[#141514] outline-none placeholder:text-[#6C706D] ${font}`}
              />
              <button
                type="submit"
                aria-label={copy.send}
                className={`relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full text-white transition-[transform,opacity] duration-150 active:scale-95 ${thinking ? 'opacity-60' : ''}`}
                style={{ backgroundColor: 'var(--wing-accent)' }}
              >
                {/* The plane leaves with the message and the next one rolls in. */}
                <AnimatePresence initial={false}>
                  <motion.span
                    key={sentCount}
                    initial={{ x: urdu ? 26 : -26, y: 26, opacity: 0 }}
                    animate={{ x: 0, y: 0, opacity: 1, transition: { ...SPRING_TACTILE, delay: 0.22 } }}
                    exit={{ x: urdu ? -30 : 30, y: -30, opacity: 0, transition: TRANSITION_WING }}
                    className="absolute"
                  >
                    <Send className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                  </motion.span>
                </AnimatePresence>
              </button>
            </form>
            <p className={`flex min-h-[58px] shrink-0 items-center justify-center bg-white px-5 pb-2 pt-1 text-center text-balance text-[11px] text-[#5E625F] ${urdu ? 'font-urdu' : 'leading-snug'}`}>
              {copy.note}
            </p>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
