import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { useSalon } from '../../store/SalonContext';

export function Toast() {
  const { toast } = useSalon();

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#DFC07D]/35 bg-[#0A3530] px-4 py-2.5 text-sm font-medium text-[#FAF8F4] shadow-xl md:bottom-6"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#DFC07D]" strokeWidth={1.8} />
          <span className="whitespace-nowrap">{toast.message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
