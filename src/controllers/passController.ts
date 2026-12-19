import type { SavedReservation } from '../types/models';
import { formatDisplayDate, formatINR } from '../lib/utils';

const STORAGE_KEY = 'aniq_reservations_v2';

export function generatePassId(branchSlug: string): string {
  const codeMap: Record<string, string> = {
    kothapet: 'KTP',
    vanasthalipuram: 'VNP',
    nalgonda: 'NLG',
  };
  const prefix = codeMap[branchSlug] ?? 'ANQ';
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ANQ-${prefix}-${rand}`;
}

export function buildWhatsAppBookingUrl(reservation: SavedReservation): string {
  const lines: string[] = [
    `Hello ANIQ ${reservation.branchName}!`,
    `Booking Pass: ${reservation.passId}`,
    `Name: ${reservation.customerName} (${reservation.customerPhone})`,
    `Date & Slot: ${formatDisplayDate(reservation.dateISO)} · ${reservation.slotLabel}`,
    reservation.isOffPeakShift ? `(Includes Off-Peak Shift +10% perk)` : '',
    '',
    'Services:',
    ...reservation.people
      .filter((p) => p.items.length > 0)
      .map(
        (p) =>
          `• ${p.label}: ${p.items.map((i) => `${i.name} (${formatINR(i.unitPrice)})`).join(', ')}`
      ),
    '',
    `Subtotal: ${formatINR(reservation.pricing.grossSubtotal)}`,
    `Savings: -${formatINR(reservation.pricing.totalDiscount)}`,
    `GST (${reservation.pricing.taxRatePercent}% est.): +${formatINR(reservation.pricing.taxAmount)}`,
    `Estimated Pay at Salon: ${formatINR(reservation.pricing.netPayable)}`,
  ].filter(Boolean);

  return `https://wa.me/${reservation.branchWhatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function saveReservationsLocal(list: SavedReservation[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage limits
  }
}

export function loadReservationsLocal(): SavedReservation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as SavedReservation[];
    // Fallback migrate single legacy pass if present
    const legacy = localStorage.getItem('aniq_last_pass_v1');
    if (legacy) {
      const parsed = JSON.parse(legacy) as Partial<SavedReservation>;
      return [{ ...parsed, status: 'Confirmed' } as SavedReservation];
    }
    return [];
  } catch {
    return [];
  }
}
