import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, MessageCircle, Send, X } from 'lucide-react';
import type { WingId } from '@/features/clinic-wings/types/clinic.types';
import { WINGS } from '@/features/clinic-wings/data/clinicData';
import {
  createGreetingMessage,
  createUserMessage,
  generateConciergeReply,
  hasFixedReply,
  WING_QUICK_PROMPTS,
  type ConciergeMessage,
} from '../logic/concierge.logic';
import { askAssistant } from '../logic/assistantApi';
import { SPRING_SHEET } from '@/lib/motion';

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
  const [messages, setMessages] = useState<readonly ConciergeMessage[]>(() => [
    createGreetingMessage(activeWing),
  ]);
  const [draft, setDraft] = useState<string>('');
  const [thinking, setThinking] = useState<boolean>(false);
  const endRef = useRef<HTMLDivElement>(null);

  // Refresh greeting smoothly when wing switches if conversation hasn't started
  useEffect(() => {
    setMessages((prev) =>
      prev.length <= 1 ? [createGreetingMessage(activeWing)] : prev,
    );
  }, [activeWing]);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages, open, thinking]);

  const sendMessage = async (text: string) => {
    const clean = text.trim().slice(0, 400);
    if (!clean || thinking) return;
    const lastTopic = messages.filter((m) => m.sender === 'assistant').at(-1)?.topic;
    const asked = [...messages, createUserMessage(clean)];
    const fixed = generateConciergeReply(clean, activeWing, lastTopic);
    setDraft('');
    if (hasFixedReply(clean)) {
      setMessages([...asked, fixed]);
      return;
    }
    setMessages(asked);
    setThinking(true);
    const reply = await askAssistant(asked, activeWing).catch(() => fixed);
    setMessages([...asked, reply]);
    setThinking(false);
  };

  return (
    <>
      {/* Desktop Floating Pill Trigger (on a phone the bottom dock opens the chat) */}
      {!open && (
        <button
          type="button"
          onClick={() => onToggle(true)}
          aria-label="Open the clinic assistant"
          className="fixed bottom-6 right-6 z-40 hidden min-h-[54px] items-center gap-2.5 rounded-full bg-[#141514] px-5 py-3 text-sm font-semibold text-white shadow-2xl transition-transform hover:scale-[1.03] active:scale-[0.98] md:inline-flex"
        >
          <span
            className="flex h-7 w-7 items-center justify-center rounded-full text-white"
            style={{ backgroundColor: 'var(--wing-accent)' }}
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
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
            aria-label="Aurelia clinic assistant"
            className="fixed bottom-20 right-3 left-3 z-50 flex max-h-[74dvh] flex-col overflow-hidden rounded-[28px] border border-black/12 bg-[#FAF8F5] shadow-2xl sm:left-auto sm:bottom-6 sm:right-6 sm:w-[390px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 bg-[#121413] px-5 py-4 text-white">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-2xl text-white"
                  style={{ backgroundColor: 'var(--wing-accent)' }}
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Aurelia AI assistant</p>
                  <p className="flex items-center gap-1.5 text-[11px] text-white/70">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <span>{WINGS[activeWing].shortLabel} · English or Roman Urdu</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggle(false)}
                aria-label="Close the assistant"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 space-y-3 overflow-y-auto p-4" role="log" aria-live="polite">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[86%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'rounded-br-sm bg-[#141514] text-white'
                        : 'rounded-bl-sm border border-black/8 bg-white text-[#141514] shadow-2xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.action && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!msg.action) return;
                        onToggle(false);
                        if (msg.action.intent === 'estimator') {
                          onTriggerEstimator(msg.action.wing);
                        } else {
                          onTriggerBooking(msg.action.wing, 'Asked in the website chat');
                        }
                      }}
                      className="mt-2 inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-white shadow-xs transition-transform active:scale-95"
                      style={{ backgroundColor: 'var(--wing-accent)' }}
                    >
                      <span>{msg.action.label}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
              {thinking && (
                <div
                  className="flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-sm border border-black/8 bg-white px-4 py-4 shadow-2xs"
                  role="status"
                  aria-label="The assistant is writing"
                >
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="h-2 w-2 animate-pulse rounded-full bg-[#141514]/45"
                      style={{ animationDelay: `${i * 180}ms` }}
                    />
                  ))}
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Wing-Contextual Quick Prompts */}
            <div className="flex shrink-0 gap-1.5 overflow-x-auto border-t border-black/8 bg-white/80 px-4 py-2.5">
              {WING_QUICK_PROMPTS[activeWing].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  disabled={thinking}
                  className="shrink-0 rounded-full border border-black/10 bg-[#FAF8F5] px-3 py-1.5 text-[11px] font-medium text-[#141514] transition-colors hover:border-black/25"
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
              className="flex items-center gap-2 border-t border-black/8 bg-white px-3 pt-3"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ask about prices, time, recovery..."
                aria-label="Your question"
                maxLength={400}
                className="min-h-[44px] flex-1 rounded-full bg-[#FAF8F5] px-4 text-sm text-[#141514] outline-none placeholder:text-[#6C706D]"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition-transform active:scale-95"
                style={{ backgroundColor: 'var(--wing-accent)' }}
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
            <p className="shrink-0 bg-white px-5 pb-3 pt-2 text-center text-[11px] leading-snug text-[#5E625F]">
              AI can make mistakes; the doctor confirms everything. Please leave out personal details.
            </p>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
