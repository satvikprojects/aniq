import type { BranchModel } from '../types/models';
import { formatDateISO } from '../lib/utils';

export interface TimeSlot {
  id: string;
  hour24: number;
  minute: number;
  label: string;
  disabled: boolean;
  isPeak: boolean;
  isOffPeakValue: boolean;
}

export function generateDateOptions(daysAhead = 7): { iso: string; dayShort: string; dateNum: string; isWeekend: boolean }[] {
  const result = [];
  const base = new Date();
  for (let i = 0; i < daysAhead; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const day = d.getDay();
    result.push({
      iso: formatDateISO(d),
      dayShort: i === 0 ? 'Today' : i === 1 ? 'Tmrw' : d.toLocaleDateString('en-IN', { weekday: 'short' }),
      dateNum: String(d.getDate()),
      isWeekend: day === 0 || day === 5 || day === 6,
    });
  }
  return result;
}

export function formatSlotTime(hour24: number, minute: number): string {
  const suffix = hour24 >= 12 ? 'PM' : 'AM';
  const h12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${h12}:${String(minute).padStart(2, '0')} ${suffix}`;
}

export function generateBranchSlots(branch: BranchModel, dateISO: string): TimeSlot[] {
  const now = new Date();
  const todayISO = formatDateISO(now);
  const isToday = dateISO === todayISO;
  const nowMins = now.getHours() * 60 + now.getMinutes() + 15; // 15-min arrival buffer

  const [y, m, d] = dateISO.split('-').map(Number);
  const selectedDay = new Date(y, m - 1, d).getDay();
  const isFriToSun = selectedDay === 0 || selectedDay === 5 || selectedDay === 6;
  const isTueToThu = selectedDay >= 2 && selectedDay <= 4;

  const startMins = branch.openHour * 60;
  const endMins = branch.closeHour * 60 + branch.closeMinute - 30; // last slot 30m before close
  const slots: TimeSlot[] = [];

  for (let mins = startMins; mins <= endMins; mins += 30) {
    const hour24 = Math.floor(mins / 60);
    const minute = mins % 60;
    const isPeak = isFriToSun && mins >= 17 * 60 && mins <= 21 * 60;
    const isOffPeakValue = isTueToThu && mins >= 10 * 60 && mins < 16 * 60;
    slots.push({
      id: `${dateISO}-${hour24}-${minute}`,
      hour24,
      minute,
      label: formatSlotTime(hour24, minute),
      disabled: isToday && mins < nowMins,
      isPeak,
      isOffPeakValue,
    });
  }

  return slots;
}

export function getNextOpenSlotLabel(branch: BranchModel): string {
  const todayISO = formatDateISO(new Date());
  const todaySlots = generateBranchSlots(branch, todayISO);
  const firstOpen = todaySlots.find((s) => !s.disabled);
  if (firstOpen) return `Today, ${firstOpen.label}`;
  return `Tomorrow, ${formatSlotTime(branch.openHour, 0)}`;
}
