import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Bot, Send, Sparkles, X } from 'lucide-react';
import type { WingId } from '@/features/clinic-wings/types/clinic.types';
import { WINGS } from '@/features/clinic-wings/data/clinicData';
import {
  createGreetingMessage,
  generateConciergeReply,
  WING_QUICK_PROMPTS,
  type ConciergeMessage,
} from '../logic/concierge.logic';
import { SPRING_SHEET } from '@/lib/motion';

interface AiConciergeWidgetProps {
  readonly activeWing: WingId;
  readonly open: boolean;
  readonly onToggle: (open: boolean) => void;
  readonly onTriggerBooking: (note?: string) => void;
  readonly onTriggerEstimator: () => void;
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
  const endRef = useRef<HTMLDivElement>(null);

  // Refresh greeting smoothly when wing switches if conversation hasn't started
  useEffect(() => {
    setMessages((prev) =>
      prev.length <= 1 ? [createGreetingMessage(activeWing)] : prev,
    );
  }, [activeWing]);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const sendMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const userMsg: ConciergeMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: clean,
    };
    const reply = generateConciergeReply(clean, activeWing);
    setMessages((prev) => [...prev, userMsg, reply]);
    setDraft('');
  };

  return (
    <>
      {/* Desktop Floating Pill Trigger (hidden on mobile because MobileBottomDock holds AI Guide) */}
      {!open && (
        <button
          type="button"
          onClick={() => onToggle(true)}
          aria-label="Open Aurelia AI Clinic Concierge"
          className="fixed bottom-6 right-6 z-40 hidden min-h-[54px] items-center gap-2.5 rounded-full bg-[#141514] px-5 py-3 text-sm font-semibold text-white shadow-2xl transition-transform hover:scale-[1.03] active:scale-[0.98] md:inline-flex"
        >
          <span
            className="flex h-7 w-7 items-center justify-center rounded-full text-white"
            style={{ backgroundColor: 'var(--wing-accent)' }}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span>AI Clinic Concierge</span>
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
            aria-label="Aurelia AI Clinic Concierge"
            className="fixed bottom-20 right-3 left-3 z-50 flex max-h-[74dvh] flex-col overflow-hidden rounded-[28px] border border-black/12 bg-[#FAF8F5] shadow-2xl sm:left-auto sm:bottom-6 sm:right-6 sm:w-[390px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 bg-[#121413] px-5 py-4 text-white">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-2xl text-white"
                  style={{ backgroundColor: 'var(--wing-accent)' }}
                >
                  <Bot className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold">Aurelia AI Concierge</p>
                  <p className="flex items-center gap-1.5 text-[11px] text-white/70">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <span>{WINGS[activeWing].shortLabel} Assistant · Instant Reply</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggle(false)}
                aria-label="Close AI Concierge"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[86%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'rounded-br-sm bg-[#141514] text-white'
                        : 'rounded-bl-sm border border-black/8 bg-white text-[#141514] shadow-2xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.actionCta && (
                    <button
                      type="button"
                      onClick={() => {
                        onToggle(false);
                        if (msg.actionCta?.intent === 'estimator') {
                          onTriggerEstimator();
                        } else {
                          onTriggerBooking('Requested via AI Clinic Concierge');
                        }
                      }}
                      className="mt-2 inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-white shadow-xs transition-transform active:scale-95"
                      style={{ backgroundColor: 'var(--wing-accent)' }}
                    >
                      <span>{msg.actionCta.label}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
              <div ref={endRef} />
            </div>

            {/* Wing-Contextual Quick Prompts */}
            <div className="flex gap-1.5 overflow-x-auto border-t border-black/8 bg-white/80 px-4 py-2.5">
              {WING_QUICK_PROMPTS[activeWing].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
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
                sendMessage(draft);
              }}
              className="flex items-center gap-2 border-t border-black/8 bg-white p-3"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ask about grafts, veneers, prices..."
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
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
