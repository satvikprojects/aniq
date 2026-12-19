import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryItem } from '../../types/models';
import { MEDIA } from '../../lib/media';

interface LightboxModalProps {
  items: GalleryItem[];
  index: number | null;
  onClose: () => void;
  onChange: (nextIndex: number) => void;
}

export function LightboxModal({ items, index, onClose, onChange }: LightboxModalProps) {
  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChange((index + 1) % items.length);
      if (e.key === 'ArrowLeft') onChange((index - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, items.length, onClose, onChange]);

  const item = index !== null ? items[index] : null;

  return (
    <AnimatePresence>
      {item && index !== null && (
        <div className="fixed inset-0 z-[65] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0A0F0E]/88 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label={item.title}
            className="relative z-10 flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-[#181A1A] text-[#FAF8F4] shadow-2xl"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-black sm:aspect-[16/10]">
              <img
                src={MEDIA[item.imageKey]}
                alt={item.title}
                className="photo-clean-frame h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close image"
                className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/80"
              >
                <X className="h-5 w-5" strokeWidth={1.6} />
              </button>
              {items.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => onChange((index - 1 + items.length) % items.length)}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/80"
                  >
                    <ChevronLeft className="h-5 w-5" strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange((index + 1) % items.length)}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/80"
                  >
                    <ChevronRight className="h-5 w-5" strokeWidth={1.6} />
                  </button>
                </>
              )}
            </div>
            <div className="flex flex-col justify-between gap-2 px-6 py-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-medium text-[#DFC07D]">
                  {item.zoneLabel} · {item.branchId.charAt(0).toUpperCase() + item.branchId.slice(1)}
                </p>
                <h3 className="mt-0.5 font-display text-xl font-medium text-white">{item.title}</h3>
                <p className="mt-0.5 text-sm text-[#CFCBC3]">{item.caption}</p>
              </div>
              <span className="shrink-0 font-mono text-xs text-[#9E9B95] tabular-nums">
                {index + 1} / {items.length}
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
