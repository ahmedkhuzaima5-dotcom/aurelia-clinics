import { type ReactNode, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { SPRING_SHEET, TRANSITION_MICRO } from '@/lib/motion';

interface SheetModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly title: string;
  readonly subtitle?: string;
  readonly children: ReactNode;
  readonly maxWidthClass?: string;
}

/**
 * Responsive Native-Feel Sheet / Modal:
 * - Mobile (< 640px): slides smoothly upward as an iOS-style bottom sheet with drag pill
 * - Desktop (>= 640px): crisp centered modal with subtle scale + glass backdrop
 */
export function SheetModal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = 'sm:max-w-xl',
}: SheetModalProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={TRANSITION_MICRO}
            onClick={onClose}
            className="fixed inset-0 bg-[#121413]/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.98 }}
            transition={SPRING_SHEET}
            className={`relative z-10 flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-[#FAF8F5] shadow-2xl sm:rounded-[28px] ${maxWidthClass}`}
          >
            {/* Mobile Sheet Handle */}
            <div className="flex justify-center pt-3 sm:hidden" aria-hidden="true">
              <span className="h-1.5 w-10 rounded-full bg-black/15" />
            </div>

            <div className="flex items-start justify-between gap-4 border-b border-black/8 px-6 pb-4 pt-4 sm:pt-6">
              <div>
                <h2 className="font-editorial text-2xl font-medium leading-tight text-[#141514]">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-1 text-sm text-[#4E524F]">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white text-[#141514] transition-transform hover:bg-black/5 active:scale-95"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-y-auto px-6 py-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
