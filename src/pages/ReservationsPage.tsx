import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Plus,
  QrCode,
  Ticket,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useSalon } from '../store/SalonContext';
import { generateBranchSlots, generateDateOptions } from '../controllers/slotController';
import { buildWhatsAppBookingUrl, generatePassId } from '../controllers/passController';
import { getPersonSubtotal, PRICING_RULES } from '../controllers/pricingController';
import { formatDisplayDate, formatINR } from '../lib/utils';
import { AnimatedNumber } from '../components/motion/AnimatedNumber';
import { BookingPassModal } from '../components/booking/BookingPassModal';
import type { SavedReservation } from '../types/models';

export function ReservationsPage() {
  const {
    branches,
    activeBranch,
    setActiveBranchId,
    people,
    addPerson,
    renamePerson,
    removePerson,
    removeItemFromPerson,
    pricing,
    activeCampaign,
    isOffPeakShift,
    setIsOffPeakShift,
    includeFeedbackPerk,
    setIncludeFeedbackPerk,
    reservations,
    activePassCount,
    confirmReservation,
    cancelReservation,
    clearAllBags,
    showToast,
  } = useSalon();

  const [view, setView] = useState<'new' | 'passes'>('new');
  const [selectedPass, setSelectedPass] = useState<SavedReservation | null>(null);

  const dateOptions = useMemo(() => generateDateOptions(7), []);
  const [dateISO, setDateISO] = useState(dateOptions[0].iso);
  const slots = useMemo(() => generateBranchSlots(activeBranch, dateISO), [activeBranch, dateISO]);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{ items?: string; slot?: string; name?: string; phone?: string }>({});

  const selectedSlot = slots.find((s) => s.id === selectedSlotId && !s.disabled) ?? null;

  const handleSelectSlot = (slotId: string, isOffPeakValue: boolean) => {
    setSelectedSlotId(slotId);
    setIsOffPeakShift(isOffPeakValue);
    setErrors((e) => ({ ...e, slot: undefined }));
  };

  const handleShiftToOffPeak = () => {
    const tomorrow = dateOptions.find((d, i) => i > 0 && !d.isWeekend) ?? dateOptions[1];
    setDateISO(tomorrow.iso);
    const nextSlots = generateBranchSlots(activeBranch, tomorrow.iso);
    const morningSlot =
      nextSlots.find((s) => !s.disabled && s.hour24 >= 10 && s.hour24 < 15) ??
      nextSlots.find((s) => !s.disabled);
    if (morningSlot) {
      setSelectedSlotId(morningSlot.id);
      setIsOffPeakShift(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErr: typeof errors = {};
    if (pricing.grossSubtotal === 0) {
      nextErr.items = 'Please add at least one service, combo, or style first.';
    }
    if (!selectedSlot) {
      nextErr.slot = 'Select an available upcoming time slot.';
    }
    if (customerName.trim().length < 2) {
      nextErr.name = 'Enter your name.';
    }
    if (!/^[6-9]\d{9}$/.test(customerPhone.trim())) {
      nextErr.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    setErrors(nextErr);
    if (Object.keys(nextErr).length > 0 || !selectedSlot) return;

    const passId = generatePassId(activeBranch.slug);
    const reservation: SavedReservation = {
      passId,
      status: 'Confirmed',
      branchId: activeBranch.id,
      branchName: activeBranch.name,
      branchAddress: activeBranch.address,
      branchLandmark: activeBranch.landmark,
      branchPhone: activeBranch.phoneDisplay,
      branchWhatsapp: activeBranch.whatsapp,
      branchMapUrl: activeBranch.mapDirectionsUrl,
      branchReviewUrl: activeBranch.googleReviewUrl,
      dateISO,
      slotLabel: selectedSlot.label,
      isOffPeakShift,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      notes: notes.trim(),
      people: JSON.parse(JSON.stringify(people)),
      pricing,
      createdAt: new Date().toISOString(),
    };
    confirmReservation(reservation);
    setSelectedPass(reservation);
    clearAllBags();
    setSelectedSlotId(null);
    setView('passes');
    showToast(`Digital Pass ${passId} ready`);
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#FAF8F4] pb-24">
      <section className="mx-auto w-full max-w-7xl px-3.5 pb-5 pt-5 sm:px-6 lg:px-8 lg:pb-8 lg:pt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#825E1E] lg:text-sm">Multi-person reservations · Pay at salon</p>
            <h1 className="mt-1 font-display text-[1.9rem] font-medium leading-[1.1] text-[#151F1D] sm:text-4xl lg:text-[3.4rem]">
              Reservations
            </h1>
          </div>

          <div className="inline-flex rounded-xl border border-[#151F1D]/10 bg-white p-1">
            {[
              { id: 'new' as const, label: 'New reservation' },
              { id: 'passes' as const, label: `My passes (${activePassCount})` },
            ].map((t) => {
              const active = view === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setView(t.id)}
                  className={`relative whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium transition-colors sm:px-4 ${
                    active ? 'text-white' : 'text-[#485451] hover:text-[#151F1D]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="res-view-pill"
                      className="absolute inset-0 rounded-lg bg-[#0F4C45]"
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    />
                  )}
                  <span className="relative">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {view === 'new' ? (
        <section className="mx-auto w-full max-w-7xl px-3.5 sm:px-6 lg:px-8">
          {/* Compact 3-Step Strip */}
          <div className="mb-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:mb-8">
            {[
              { step: '01', title: 'Review guests', desc: 'Mix cuts, spas, combos & Studio looks.' },
              { step: '02', title: 'Pick date & slot', desc: 'Future slots only; Tue–Thu mornings −10%.' },
              { step: '03', title: 'Get QR pass', desc: 'Saved in My Passes — pay at desk.' },
            ].map((s) => (
              <div key={s.step} className="min-w-0 rounded-2xl border border-[#151F1D]/8 bg-white px-4 py-3.5 sm:p-5">
                <p className="font-mono text-[11px] font-medium text-[#825E1E]">STEP {s.step}</p>
                <p className="mt-0.5 font-display text-base font-medium text-[#151F1D] sm:text-lg">{s.title}</p>
                <p className="mt-0.5 text-xs text-[#66706D]">{s.desc}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
            {/* Left Column — strict min-w-0 prevents horizontal blowout! */}
            <div className="min-w-0 space-y-5 lg:col-span-7 lg:space-y-7">
              {/* Branch Picker */}
              <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#151F1D]/8 bg-white p-4 sm:p-6">
                <h2 className="font-display text-lg font-medium text-[#151F1D] sm:text-xl">Branch</h2>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-2.5">
                  {branches.map((b) => {
                    const active = b.id === activeBranch.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setActiveBranchId(b.id);
                          setSelectedSlotId(null);
                        }}
                        className={`min-w-0 rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors sm:px-4 sm:py-3 sm:text-sm ${
                          active
                            ? 'border-[#0F4C45] bg-[#DCEAE5] font-medium text-[#0F4C45]'
                            : 'border-[#151F1D]/10 bg-[#FAF8F4] text-[#485451]'
                        }`}
                      >
                        <p className="truncate">{b.name}</p>
                        <p className="mt-0.5 truncate text-[11px] opacity-80">
                          {b.hoursLabel.replace('Daily · ', '')}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Guests & Selections */}
              <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#151F1D]/8 bg-white p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-[#825E1E] sm:h-5 sm:w-5" strokeWidth={1.6} />
                    <h2 className="font-display text-lg font-medium text-[#151F1D] sm:text-xl">Guests &amp; selections</h2>
                  </div>
                  {people.length < 8 && (
                    <button
                      type="button"
                      onClick={() => addPerson()}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#0F4C45]/30 px-2.5 text-xs font-medium text-[#0F4C45] hover:bg-[#DCEAE5] sm:h-9 sm:px-3"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.7} /> Add person
                    </button>
                  )}
                </div>

                {errors.items && (
                  <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#B42318]">
                    <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                    {errors.items}
                  </p>
                )}

                <div className="mt-4 space-y-3 sm:mt-5 sm:space-y-4">
                  {people.map((person) => {
                    const sub = getPersonSubtotal(person.items);
                    return (
                      <div key={person.id} className="min-w-0 rounded-xl border border-[#151F1D]/10 bg-[#FAF8F4] p-3.5 sm:p-4">
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={person.label}
                            onChange={(e) => renamePerson(person.id, e.target.value)}
                            aria-label="Person name"
                            className="min-w-0 flex-1 max-w-[165px] rounded-md border border-[#151F1D]/12 bg-white px-2.5 py-1.5 text-sm font-medium text-[#151F1D]"
                          />
                          <div className="flex shrink-0 items-center gap-2">
                            <span className="font-mono text-xs font-medium text-[#825E1E] tabular-nums sm:text-sm">
                              {formatINR(sub)}
                            </span>
                            {people.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removePerson(person.id)}
                                aria-label={`Remove ${person.label}`}
                                className="text-[#66706D] hover:text-[#B42318]"
                              >
                                <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                              </button>
                            )}
                          </div>
                        </div>

                        {person.items.length === 0 ? (
                          <div className="mt-3 flex flex-wrap gap-3 text-xs">
                            <Link to="/studio" className="font-medium text-[#825E1E] underline underline-offset-2">+ Style Studio</Link>
                            <Link to="/services" className="font-medium text-[#0F4C45] underline underline-offset-2">+ Services</Link>
                            <Link to="/packages" className="font-medium text-[#0F4C45] underline underline-offset-2">+ Packages</Link>
                          </div>
                        ) : (
                          <ul className="mt-3 divide-y divide-[#151F1D]/6">
                            {person.items.map((it) => (
                              <li key={it.uid} className="flex items-start justify-between gap-2 py-2 text-xs sm:text-sm">
                                <span className="min-w-0 break-words text-[#151F1D]">
                                  {it.name} <span className="text-[11px] text-[#66706D]">({it.kind})</span>
                                </span>
                                <div className="flex shrink-0 items-center gap-1.5">
                                  <span className="font-mono text-xs tabular-nums">{formatINR(it.unitPrice)}</span>
                                  <button
                                    type="button"
                                    onClick={() => removeItemFromPerson(person.id, it.uid)}
                                    aria-label={`Remove ${it.name}`}
                                    className="text-[#66706D] hover:text-[#B42318]"
                                  >
                                    <X className="h-4 w-4" strokeWidth={1.6} />
                                  </button>
                                </div>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Date & Slots — Strictly contained scrollable date strip */}
              <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#151F1D]/8 bg-white p-4 sm:p-6">
                <h2 className="font-display text-lg font-medium text-[#151F1D] sm:text-xl">Date &amp; time slot</h2>
                <div className="no-scrollbar mt-3.5 flex w-full gap-2 overflow-x-auto pb-1">
                  {dateOptions.map((d) => {
                    const active = d.iso === dateISO;
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        onClick={() => {
                          setDateISO(d.iso);
                          setSelectedSlotId(null);
                          setIsOffPeakShift(false);
                        }}
                        className={`flex min-w-[58px] shrink-0 flex-col items-center rounded-xl border px-2 py-2 text-center transition-colors sm:min-w-[70px] sm:px-3 sm:py-2.5 ${
                          active
                            ? 'border-[#0F4C45] bg-[#0F4C45] text-white'
                            : 'border-[#151F1D]/10 bg-[#FAF8F4] text-[#151F1D]'
                        }`}
                      >
                        <span className={`text-[10px] sm:text-[11px] ${active ? 'text-[#DFC07D]' : 'text-[#66706D]'}`}>{d.dayShort}</span>
                        <span className="mt-0.5 font-mono text-base font-medium tabular-nums sm:text-lg">{d.dateNum}</span>
                      </button>
                    );
                  })}
                </div>

                {errors.slot && (
                  <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#B42318]">
                    <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                    {errors.slot}
                  </p>
                )}

                <div className="mt-4 grid grid-cols-3 gap-1.5 sm:grid-cols-4 sm:gap-2 md:grid-cols-5">
                  {slots.map((slot) => {
                    const active = selectedSlot?.id === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={slot.disabled}
                        onClick={() => handleSelectSlot(slot.id, slot.isOffPeakValue)}
                        className={`min-h-[40px] min-w-0 rounded-lg border px-1 font-mono text-[10px] tabular-nums transition-colors sm:min-h-[44px] sm:px-2 sm:text-xs ${
                          slot.disabled
                            ? 'cursor-not-allowed border-[#151F1D]/6 bg-[#F2EFE9]/60 text-[#66706D]/45 line-through'
                            : active
                            ? 'border-[#0F4C45] bg-[#0F4C45] text-white'
                            : slot.isOffPeakValue
                            ? 'border-[#0F4C45]/25 bg-[#DCEAE5]/45 text-[#0F4C45]'
                            : 'border-[#151F1D]/10 bg-white text-[#151F1D] hover:border-[#B88B3B]'
                        }`}
                      >
                        <span className="block truncate">{slot.label}</span>
                        {!slot.disabled && slot.isPeak && (
                          <span className="block font-sans text-[8px] text-[#A36319] sm:text-[9px]">Busy</span>
                        )}
                        {!slot.disabled && slot.isOffPeakValue && !active && (
                          <span className="block font-sans text-[8px] text-[#0F4C45] sm:text-[9px]">−10%</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedSlot?.isPeak && (
                  <div className="mt-4 flex flex-col justify-between gap-2.5 rounded-xl border border-[#A36319]/30 bg-[#FAF4E8] p-3.5 sm:flex-row sm:items-center sm:p-4">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#825E1E]">Peak evening slot</p>
                      <p className="mt-0.5 text-xs text-[#485451]">
                        Shift to a weekday morning for extra 10% off eligible services.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleShiftToOffPeak}
                      className="w-fit shrink-0 rounded-lg bg-[#0F4C45] px-3.5 py-2 text-xs font-medium text-white"
                    >
                      Shift &amp; save +10%
                    </button>
                  </div>
                )}
              </div>

              {/* Guest Details */}
              <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#151F1D]/8 bg-white p-4 sm:p-6">
                <h2 className="font-display text-lg font-medium text-[#151F1D] sm:text-xl">Your details</h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label htmlFor="guest-name" className="block text-xs font-medium text-[#485451]">Full name</label>
                    <input
                      id="guest-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        setErrors((er) => ({ ...er, name: undefined }));
                      }}
                      placeholder="e.g. Rahul Sharma"
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#151F1D]/15 bg-[#FAF8F4] px-3 text-base"
                    />
                    {errors.name && <p className="mt-1 text-xs text-[#B42318]">{errors.name}</p>}
                  </div>
                  <div className="min-w-0">
                    <label htmlFor="guest-phone" className="block text-xs font-medium text-[#485451]">Mobile number (WhatsApp)</label>
                    <input
                      id="guest-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={customerPhone}
                      onChange={(e) => {
                        setCustomerPhone(e.target.value.replace(/\D/g, ''));
                        setErrors((er) => ({ ...er, phone: undefined }));
                      }}
                      placeholder="10-digit number"
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#151F1D]/15 bg-[#FAF8F4] px-3 font-mono text-base"
                    />
                    {errors.phone && <p className="mt-1 text-xs text-[#B42318]">{errors.phone}</p>}
                  </div>
                </div>
                <div className="mt-4">
                  <label htmlFor="guest-notes" className="block text-xs font-medium text-[#485451]">Notes (optional)</label>
                  <textarea
                    id="guest-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferred stylist, tattoo size, bridal notes…"
                    className="mt-1.5 w-full rounded-lg border border-[#151F1D]/15 bg-[#FAF8F4] px-3 py-2 text-base"
                  />
                </div>
                <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-lg bg-[#F2EFE9] p-3 text-xs text-[#485451]">
                  <input
                    type="checkbox"
                    checked={includeFeedbackPerk}
                    onChange={(e) => setIncludeFeedbackPerk(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#0F4C45]"
                  />
                  <span>
                    Include ₹10 feedback thank-you perk (available to all guests regardless of rating).
                  </span>
                </label>
              </div>
            </div>

            {/* Right Column — Sticky Bill, Discounts & Tax */}
            <div className="min-w-0 lg:col-span-5">
              <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#B88B3B]/35 bg-white p-4 shadow-[0_24px_50px_-30px_rgba(10,53,48,0.28)] sm:p-6 lg:sticky lg:top-[96px]">
                <h2 className="font-display text-xl font-medium text-[#151F1D] sm:text-2xl">Bill, discounts &amp; tax</h2>
                <p className="mt-1 text-xs text-[#66706D]">
                  {activeBranch.name} · Approx. {pricing.totalDurationMin} min · Pay at salon
                </p>

                <dl className="mt-5 space-y-2 text-xs sm:text-sm">
                  <div className="flex justify-between gap-2 text-[#485451]">
                    <dt>Gross subtotal</dt>
                    <dd className="shrink-0 font-mono tabular-nums">{formatINR(pricing.grossSubtotal)}</dd>
                  </div>
                  <div className="space-y-1.5 border-t border-[#151F1D]/6 pt-2">
                    <div className="flex justify-between gap-2 text-[#0F4C45]">
                      <dt>Online booking ({PRICING_RULES.onlinePercent}%)</dt>
                      <dd className="shrink-0 font-mono tabular-nums">−{formatINR(pricing.onlineDiscount)}</dd>
                    </div>
                    <div className="flex justify-between gap-2 text-[#0F4C45]">
                      <dt>Group bonus (+{pricing.groupPercent}%, max 15%)</dt>
                      <dd className="shrink-0 font-mono tabular-nums">−{formatINR(pricing.groupDiscount)}</dd>
                    </div>
                    {activeCampaign && (
                      <div className="flex justify-between gap-2 text-[#9E2F2B]">
                        <dt className="min-w-0 truncate">{activeCampaign.title}</dt>
                        <dd className="shrink-0 font-mono tabular-nums">−{formatINR(pricing.campaignDiscount)}</dd>
                      </div>
                    )}
                    {pricing.peakShiftDiscount > 0 && (
                      <div className="flex justify-between gap-2 text-[#0F4C45]">
                        <dt>Off-peak perk ({PRICING_RULES.peakShiftBonusPercent}%)</dt>
                        <dd className="shrink-0 font-mono tabular-nums">−{formatINR(pricing.peakShiftDiscount)}</dd>
                      </div>
                    )}
                    {pricing.reviewPerkDiscount > 0 && (
                      <div className="flex justify-between gap-2 text-[#825E1E]">
                        <dt>Feedback thank-you perk</dt>
                        <dd className="shrink-0 font-mono tabular-nums">−{formatINR(pricing.reviewPerkDiscount)}</dd>
                      </div>
                    )}
                    {pricing.cappedByFloor && (
                      <p className="rounded-lg bg-[#FAF4E8] px-3 py-1.5 text-[11px] text-[#825E1E]">
                        25% total invoice discount cap applied.
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5 border-t border-[#151F1D]/6 pt-2">
                    <div className="flex justify-between gap-2 text-[#485451]">
                      <dt>Taxable amount</dt>
                      <dd className="shrink-0 font-mono tabular-nums">{formatINR(pricing.taxableAmount)}</dd>
                    </div>
                    <div className="flex justify-between gap-2 text-[#485451]">
                      <dt>GST ({pricing.taxRatePercent}% est.)</dt>
                      <dd className="shrink-0 font-mono tabular-nums">+{formatINR(pricing.taxAmount)}</dd>
                    </div>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 border-t border-[#151F1D]/12 pt-3">
                    <dt className="font-medium text-[#151F1D]">Total payable</dt>
                    <dd>
                      <AnimatedNumber
                        value={pricing.netPayable}
                        prefix="₹"
                        formatIndian
                        className="font-mono text-2xl font-medium text-[#0F4C45] sm:text-3xl"
                      />
                    </dd>
                  </div>
                  <p className="text-[11px] text-[#66706D]">
                    GST shown as 18% indicative estimate; final tax-inclusive invoice issued at counter.
                  </p>
                </dl>

                <div className="mt-4 rounded-xl bg-[#DCEAE5]/60 px-3.5 py-2.5 text-xs text-[#0F4C45]">
                  <p className="flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.7} />
                    Earns approx. {pricing.estimatedPoints} loyalty points
                  </p>
                  <p className="mt-0.5 opacity-85">Entered into monthly 3 free-haircuts lucky draw.</p>
                </div>

                <button
                  type="submit"
                  className="btn-press mt-5 flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#0F4C45] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0A3530] sm:min-h-[52px]"
                >
                  Confirm &amp; generate QR pass →
                </button>
              </div>
            </div>
          </form>
        </section>
      ) : (
        <section className="mx-auto w-full max-w-5xl space-y-5 px-3.5 sm:px-6 lg:px-8">
          {reservations.length === 0 ? (
            <div className="rounded-3xl border border-[#151F1D]/8 bg-white px-5 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCEAE5] text-[#0F4C45]">
                <Ticket className="h-5 w-5" strokeWidth={1.6} />
              </div>
              <h2 className="mt-4 font-display text-xl font-medium text-[#151F1D] sm:text-2xl">No digital passes yet</h2>
              <p className="mt-1.5 text-xs text-[#66706D] sm:text-sm">
                Add services in Studio, Services, or Packages and confirm your slot to issue a QR pass.
              </p>
              <button
                type="button"
                onClick={() => setView('new')}
                className="mt-5 inline-flex min-h-[44px] items-center rounded-lg bg-[#0F4C45] px-5 text-sm font-medium text-white"
              >
                Create reservation
              </button>
            </div>
          ) : (
            reservations.map((res) => {
              const cancelled = res.status === 'Cancelled';
              const waUrl = buildWhatsAppBookingUrl(res);
              return (
                <article
                  key={res.passId}
                  className={`w-full min-w-0 overflow-hidden rounded-2xl border bg-white shadow-md ${
                    cancelled ? 'border-[#B42318]/25 opacity-75' : 'border-[#B88B3B]/45'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 bg-[#0A3530] px-4 py-4 text-[#FAF8F4] sm:px-6 sm:py-5">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] font-medium text-[#DFC07D] tabular-nums sm:text-xs">
                        {res.passId} · {res.branchName}
                      </p>
                      <h2 className="mt-0.5 break-words font-display text-xl font-medium text-white sm:text-2xl">
                        {res.customerName}{' '}
                        <span className="font-mono text-xs font-normal text-[#CFCBC3] tabular-nums sm:text-sm">
                          ({res.customerPhone})
                        </span>
                      </h2>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#DCEAE5]">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#DFC07D]" strokeWidth={1.6} />
                          {formatDisplayDate(res.dateISO)} · {res.slotLabel}
                        </span>
                        <span className="flex min-w-0 max-w-full items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#DFC07D]" strokeWidth={1.6} />
                          <span className="truncate">{res.branchLandmark}</span>
                        </span>
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-medium sm:text-xs ${
                        cancelled ? 'bg-[#FDECEC] text-[#B42318]' : 'bg-[#DFC07D] text-[#181A1A]'
                      }`}
                    >
                      {res.status}
                    </span>
                  </div>

                  <div className="p-4 sm:p-6">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {res.people
                        .filter((p) => p.items.length > 0)
                        .map((p) => (
                          <div key={p.id} className="min-w-0 rounded-xl bg-[#FAF8F4] p-3 text-xs sm:p-3.5">
                            <p className="font-medium text-[#825E1E]">{p.label}</p>
                            <ul className="mt-1.5 space-y-1 text-[#151F1D]">
                              {p.items.map((it) => (
                                <li key={it.uid} className="flex justify-between gap-2">
                                  <span className="min-w-0 break-words">{it.name}</span>
                                  <span className="shrink-0 font-mono tabular-nums">{formatINR(it.unitPrice)}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                    </div>

                    <div className="mt-4 flex flex-col justify-between gap-3 border-t border-dashed border-[#151F1D]/15 pt-4 sm:flex-row sm:items-center">
                      <div className="space-y-0.5 text-xs text-[#485451]">
                        <p className="flex flex-wrap gap-x-2">
                          <span>Subtotal <span className="font-mono tabular-nums">{formatINR(res.pricing.grossSubtotal)}</span></span>
                          <span>Saved <span className="font-mono text-[#0F4C45] tabular-nums">−{formatINR(res.pricing.totalDiscount)}</span></span>
                          {res.pricing.taxAmount > 0 && (
                            <span>GST {res.pricing.taxRatePercent}% <span className="font-mono tabular-nums">+{formatINR(res.pricing.taxAmount)}</span></span>
                          )}
                        </p>
                        <p className="text-sm font-medium text-[#151F1D]">
                          Pay at salon:{' '}
                          <span className="font-mono text-lg text-[#0F4C45] tabular-nums sm:text-xl">
                            {formatINR(res.pricing.netPayable)}
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedPass(res)}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#B88B3B]/50 bg-[#FAF8F4] px-3 text-xs font-medium text-[#825E1E] hover:bg-[#F2EFE9]"
                        >
                          <QrCode className="h-4 w-4" strokeWidth={1.6} />
                          QR Pass
                        </button>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F4C45] px-3 text-xs font-medium text-white hover:bg-[#0A3530]"
                        >
                          <MessageCircle className="h-3.5 w-3.5 text-[#DFC07D]" strokeWidth={1.6} />
                          WhatsApp
                        </a>
                        {!cancelled && (
                          <button
                            type="button"
                            onClick={() => cancelReservation(res.passId)}
                            className="inline-flex min-h-[40px] items-center rounded-lg border border-[#B42318]/30 px-3 text-xs font-medium text-[#B42318] hover:bg-[#FDECEC]"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>
      )}

      <BookingPassModal reservation={selectedPass} onClose={() => setSelectedPass(null)} />
    </div>
  );
}
