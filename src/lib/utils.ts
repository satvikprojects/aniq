import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function isBranchOpenNow(openHour: number, closeHour: number, closeMinute = 0): {
  isOpen: boolean;
  label: string;
} {
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  const openMins = openHour * 60;
  const closeMins = closeHour * 60 + closeMinute;
  const formatTime = (h: number, m = 0) => {
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
  };
  if (mins >= openMins && mins < closeMins) {
    return { isOpen: true, label: `Open now · Closes ${formatTime(closeHour, closeMinute)}` };
  }
  return { isOpen: false, label: `Closed · Opens ${formatTime(openHour, 0)}` };
}

export function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDisplayDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}
