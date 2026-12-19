import { AnimatePresence, motion } from 'motion/react';
import { Calendar, CheckCircle2, ExternalLink, MapPin, MessageCircle, Printer, Star, X } from 'lucide-react';
import type { SavedReservation } from '../../types/models';
import { buildWhatsAppBookingUrl } from '../../controllers/passController';
import { LOGOS } from '../../lib/media';
import { formatDisplayDate, formatINR } from '../../lib/utils';

interface BookingPassModalProps {
  reservation: SavedReservation | null;
  onClose: () => void;
}

/** Deterministic minimal SVG QR-style pass pattern from Pass ID */
function PassMatrixSVG({ seed }: { seed: string }) {
  const cells = [];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const size = 9;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const corner = (r < 2 && c < 2) || (r < 2 && c > 6) || (r > 6 && c < 2);
      hash = (hash * 1664525 + 1013904223) >>> 0;
      const filled = corner || hash % 3 !== 0;
      if (filled) {
        cells.push(<rect key={`${r}-${c}`} x={c * 8 + 4} y={r * 8 + 4} width="6.5" height="6.5" rx="1" fill="#0F4C45" />);
      }
    }
  }
  return (
    <svg viewBox="0 0 80 80" className="h-20 w-20 shrink-0 rounded-lg border border-[#151F1D]/10 bg-white p-1" aria-label="Booking pass verification code">
      {cells}
    </svg>
  );
}

export function BookingPassModal({ reservation, onClose }: BookingPassModalProps) {
  if (!reservation) return null;
  const waUrl = buildWhatsAppBookingUrl(reservation);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-[#082724]/70 backdrop-blur-[3px]"
          onClick={onClose}
        />

        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Digital Booking Pass"
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.97 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl"
        >
          {/* Pass Header — Deep Emerald + Gold Logo */}
          <div className="relative bg-[#0A3530] px-6 py-6 text-[#FAF8F4]">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close pass"
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 print:hidden"
            >
              <X className="h-4 w-4" strokeWidth={1.6} />
            </button>

            <div className="flex items-center gap-3">
              <img src={LOGOS.wordmarkLight} alt="ANIQ" className="h-10 w-auto object-contain" />
              <div className="border-l border-[#DFC07D]/30 pl-3">
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#DFC07D]">
                  <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.8} />
                  Booking pass issued
                </p>
                <p className="font-mono text-lg font-medium tracking-tight text-white tabular-nums">
                  {reservation.passId}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-4 border-t border-[#FAF8F4]/12 pt-4">
              <div>
                <p className="text-xs text-[#DFC07D]">Reserved for</p>
                <p className="text-base font-medium text-white">{reservation.customerName}</p>
                <p className="font-mono text-xs text-[#CFCBC3] tabular-nums">{reservation.customerPhone}</p>
              </div>
              <div className="text-right">
                <p className="flex items-center justify-end gap-1 text-xs text-[#DFC07D]">
                  <Calendar className="h-3.5 w-3.5" strokeWidth={1.6} />
                  {formatDisplayDate(reservation.dateISO)}
                </p>
                <p className="font-mono text-lg font-medium text-white tabular-nums">
                  {reservation.slotLabel}
                </p>
                {reservation.isOffPeakShift && (
                  <p className="text-[11px] text-[#DFC07D]">Off-peak shift perk active</p>
                )}
              </div>
            </div>
          </div>

          {/* Perforated divider */}
          <div className="flex items-center gap-2 border-b border-dashed border-[#151F1D]/15 bg-[#FAF8F4] px-6 py-4">
            <PassMatrixSVG seed={reservation.passId} />
            <div className="min-w-0 text-xs text-[#485451]">
              <p className="font-medium text-[#151F1D]">ANIQ — {reservation.branchName}</p>
              <p className="mt-0.5 leading-relaxed">{reservation.branchLandmark}</p>
              <p className="mt-1 font-medium text-[#0F4C45]">Pay at salon counter · Show pass on arrival</p>
            </div>
          </div>

          {/* Itemized People Summary */}
          <div className="px-6 py-5">
            <div className="space-y-3">
              {reservation.people
                .filter((p) => p.items.length > 0)
                .map((person) => (
                  <div key={person.id} className="rounded-lg bg-[#F2EFE9] p-3.5">
                    <p className="text-xs font-medium text-[#825E1E]">{person.label}</p>
                    <ul className="mt-1.5 space-y-1">
                      {person.items.map((item) => (
                        <li key={item.uid} className="flex justify-between gap-3 text-sm text-[#151F1D]">
                          <span>{item.name}</span>
                          <span className="shrink-0 font-mono tabular-nums">{formatINR(item.unitPrice)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>

            <div className="mt-4 space-y-1.5 border-t border-[#151F1D]/10 pt-4 text-sm">
              <div className="flex justify-between text-[#485451]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatINR(reservation.pricing.grossSubtotal)}</span>
              </div>
              {reservation.pricing.onlineDiscount > 0 && (
                <div className="flex justify-between text-[#0F4C45]">
                  <span>Online booking (5%)</span>
                  <span className="font-mono tabular-nums">−{formatINR(reservation.pricing.onlineDiscount)}</span>
                </div>
              )}
              {reservation.pricing.groupDiscount > 0 && (
                <div className="flex justify-between text-[#0F4C45]">
                  <span>Group bonus (+{reservation.pricing.groupPercent}%)</span>
                  <span className="font-mono tabular-nums">−{formatINR(reservation.pricing.groupDiscount)}</span>
                </div>
              )}
              {reservation.pricing.campaignDiscount > 0 && (
                <div className="flex justify-between text-[#9E2F2B]">
                  <span>{reservation.pricing.campaignTitle ?? 'Festive offer'}</span>
                  <span className="font-mono tabular-nums">−{formatINR(reservation.pricing.campaignDiscount)}</span>
                </div>
              )}
              {reservation.pricing.peakShiftDiscount > 0 && (
                <div className="flex justify-between text-[#0F4C45]">
                  <span>Off-peak shift (10%)</span>
                  <span className="font-mono tabular-nums">−{formatINR(reservation.pricing.peakShiftDiscount)}</span>
                </div>
              )}
              {reservation.pricing.reviewPerkDiscount > 0 && (
                <div className="flex justify-between text-[#825E1E]">
                  <span>Feedback thank-you perk</span>
                  <span className="font-mono tabular-nums">−{formatINR(reservation.pricing.reviewPerkDiscount)}</span>
                </div>
              )}
              {reservation.pricing.taxAmount > 0 && (
                <div className="flex justify-between border-t border-[#151F1D]/6 pt-1.5 text-[#485451]">
                  <span>GST ({reservation.pricing.taxRatePercent}% est.)</span>
                  <span className="font-mono tabular-nums">+{formatINR(reservation.pricing.taxAmount)}</span>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-[#151F1D]/10 pt-2.5">
                <span className="font-medium text-[#151F1D]">Estimated pay at salon</span>
                <span className="font-mono text-2xl font-medium text-[#0F4C45] tabular-nums">
                  {formatINR(reservation.pricing.netPayable)}
                </span>
              </div>
              <p className="text-xs text-[#66706D]">
                Loyalty preview: earns approx. <strong className="font-medium text-[#825E1E] tabular-nums">{reservation.pricing.estimatedPoints} pts</strong> on phone number (full Phase B launch).
              </p>
            </div>

            {/* Actions */}
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2 print:hidden">
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#0F4C45] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0A3530]"
              >
                <MessageCircle className="h-4 w-4 text-[#DFC07D]" strokeWidth={1.6} />
                Send on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[#151F1D]/15 bg-white px-4 text-sm font-medium text-[#151F1D] transition-colors hover:bg-[#F2EFE9]"
              >
                <Printer className="h-4 w-4" strokeWidth={1.6} />
                Print / Save pass
              </button>
              <a
                href={reservation.branchMapUrl}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#151F1D]/10 bg-[#FAF8F4] px-3 text-xs font-medium text-[#485451] hover:text-[#151F1D]"
              >
                <MapPin className="h-3.5 w-3.5 text-[#825E1E]" strokeWidth={1.6} />
                Directions (Google Maps)
                <ExternalLink className="h-3 w-3" strokeWidth={1.6} />
              </a>
              <a
                href={reservation.branchReviewUrl}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#151F1D]/10 bg-[#FAF8F4] px-3 text-xs font-medium text-[#485451] hover:text-[#151F1D]"
              >
                <Star className="h-3.5 w-3.5 text-[#825E1E]" strokeWidth={1.6} />
                Share feedback on Google
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
