import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Camera, Check, Sparkles, X } from 'lucide-react';
import {
  SKIN_TONES,
  STUDIO_BEARDS,
  STUDIO_COLORS,
  STUDIO_CUTS,
  type StudioGender,
} from '../data/virtualStyles';
import { useSalon } from '../store/SalonContext';
import { ActivePersonBar } from '../components/layout/ActivePersonBar';
import { AnimatedNumber } from '../components/motion/AnimatedNumber';
import { formatINR } from '../lib/utils';

export function VirtualStudioPage() {
  const navigate = useNavigate();
  const { activePerson, addItemToPerson } = useSalon();
  const [gender, setGender] = useState<StudioGender>('Men');
  const [cutIdx, setCutIdx] = useState(0);
  const [beardIdx, setBeardIdx] = useState(0);
  const [colorIdx, setColorIdx] = useState(0);
  const [skinTone, setSkinTone] = useState(SKIN_TONES[1].hex);
  const [uploadOpen, setUploadOpen] = useState(false);

  const cut = STUDIO_CUTS[gender][cutIdx] ?? STUDIO_CUTS[gender][0];
  const beard = gender === 'Men' ? STUDIO_BEARDS[beardIdx] ?? STUDIO_BEARDS[0] : null;
  const color = STUDIO_COLORS[gender][colorIdx] ?? STUDIO_COLORS[gender][0];

  const totalPrice = cut.price + (beard ? beard.price : 0) + color.price;
  const totalMin = cut.durationMin + (beard ? beard.durationMin : 0) + (color.price > 0 ? 35 : 0);

  const switchGender = (g: StudioGender) => {
    setGender(g);
    setCutIdx(0);
    setBeardIdx(0);
    setColorIdx(0);
  };

  const handleLock = (goBook: boolean) => {
    const beardText = beard && beard.price > 0 ? ` + ${beard.name}` : beard ? ' + Full Beard' : '';
    const colorText = color.price > 0 ? ` + ${color.name}` : '';
    addItemToPerson({
      kind: 'virtual-style',
      refId: `studio-${gender}-${cut.id}-${beard?.id ?? 'none'}-${color.id}`,
      name: `${gender}: ${cut.name}${beardText}${colorText}`,
      unitPrice: totalPrice,
      eligibleForDiscount: true,
      durationMin: totalMin,
      meta: 'Style Studio look',
    });
    if (goBook) navigate('/reservations');
  };

  const renderAvatarSvg = (sizePx: number) => (
    <motion.svg
      key={`${gender}-${cut.id}-${beard?.id ?? 'none'}-${color.id}`}
      initial={{ opacity: 0.72, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      width={sizePx}
      height={sizePx}
      viewBox="0 0 200 200"
      role="img"
      aria-label={`${gender} preview: ${cut.name} with ${color.name}`}
    >
      <rect x="86" y="148" width="28" height="24" rx="10" fill={skinTone} />
      <ellipse cx="100" cy="110" rx="44" ry="51" fill={skinTone} />
      {gender === 'Men' && beard && beard.opacity > 0 && (
        <path
          d="M62 122 Q68 158 100 162 Q132 158 138 122 Q128 144 100 146 Q72 144 62 122 Z"
          fill={color.hex}
          opacity={beard.opacity}
        />
      )}
      <path d={cut.path} fill={color.hex} />
      <path d="M73 96 Q82 91 91 96" stroke="#231F1D" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M109 96 Q118 91 127 96" stroke="#231F1D" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <circle cx="82" cy="106" r="4" fill="#231F1D" />
      <circle cx="118" cy="106" r="4" fill="#231F1D" />
      <circle cx="83.5" cy="104.5" r="1.2" fill="#FFFFFF" />
      <circle cx="119.5" cy="104.5" r="1.2" fill="#FFFFFF" />
      <path d="M98 112 L96 123 L103 123" stroke="#000000" strokeOpacity="0.16" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M87 134 Q100 142 113 134" stroke="#8C4E42" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <rect x="60" y="162" width="80" height="44" rx="22" fill="#0F4C45" />
    </motion.svg>
  );

  return (
    <div className="min-h-screen bg-[#FAF8F4] pb-24">
      <ActivePersonBar />

      {/* Compact Header */}
      <section className="mx-auto max-w-7xl px-3.5 pb-4 pt-5 sm:px-6 lg:px-8 lg:pb-7 lg:pt-10">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#825E1E] lg:text-sm">Interactive look builder</p>
            <h1 className="mt-1 font-display text-[1.9rem] font-medium leading-[1.1] text-[#151F1D] sm:text-4xl lg:text-[3.4rem]">
              Aniq Style Studio
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="btn-press inline-flex min-h-[38px] w-fit shrink-0 items-center gap-1.5 rounded-lg border border-[#B88B3B]/45 bg-white px-3 text-xs font-medium text-[#825E1E] hover:bg-[#F2EFE9] lg:min-h-[44px] lg:px-4"
          >
            <Camera className="h-3.5 w-3.5 lg:h-4 lg:w-4" strokeWidth={1.6} />
            AI Photo Upload (Full launch)
          </button>
        </div>
      </section>

      {/* MOBILE STICKY COMPACT AVATAR BAR — Live updates right above options with ZERO scrolling back up! */}
      <div className="sticky top-[103px] z-20 border-y border-[#B88B3B]/25 bg-white/96 px-3.5 py-2.5 shadow-sm backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-3">
          {/* Live Mini Avatar */}
          <div className="flex h-[92px] w-[92px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#B88B3B]/45 bg-[#FAF8F4]">
            {renderAvatarSvg(88)}
          </div>

          {/* Right Compact Controls & Live Total */}
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex rounded-full bg-[#F2EFE9] p-0.5">
                {(['Men', 'Women'] as StudioGender[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => switchGender(g)}
                    className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                      gender === g ? 'bg-[#0F4C45] text-white' : 'text-[#485451]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <AnimatedNumber
                value={totalPrice}
                prefix="₹"
                formatIndian
                className="font-mono text-lg font-medium text-[#0F4C45]"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {SKIN_TONES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSkinTone(t.hex)}
                    aria-label={`${t.label} skin tone`}
                    className={`h-4 w-4 rounded-full border ${
                      skinTone === t.hex ? 'border-[#0F4C45] ring-2 ring-[#B88B3B]/45' : 'border-black/20'
                    }`}
                    style={{ backgroundColor: t.hex }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => handleLock(true)}
                className="btn-press rounded-lg bg-[#0F4C45] px-3 py-1.5 text-[11px] font-medium text-white"
              >
                Lock &amp; book →
              </button>
            </div>
            <p className="truncate text-[11px] text-[#66706D]">
              {cut.shortName}{beard ? ` · ${beard.name}` : ''} · {color.name}
            </p>
          </div>
        </div>
      </div>

      {/* Main Split Content */}
      <section className="mx-auto mt-4 grid max-w-7xl items-start gap-6 px-3.5 sm:px-6 lg:mt-0 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Desktop Sticky Large Avatar Card */}
        <div className="hidden rounded-3xl border border-[#151F1D]/8 bg-white p-7 text-center shadow-[0_20px_50px_-32px_rgba(10,53,48,0.22)] lg:sticky lg:top-[146px] lg:col-span-5 lg:block">
          <div className="mb-6 inline-flex rounded-full bg-[#F2EFE9] p-1">
            {(['Men', 'Women'] as StudioGender[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => switchGender(g)}
                className={`rounded-full px-6 py-2 text-xs font-medium transition-colors ${
                  gender === g ? 'bg-[#0F4C45] text-white' : 'text-[#485451] hover:text-[#151F1D]'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="relative mx-auto flex h-64 w-64 items-center justify-center overflow-hidden rounded-full border-2 border-[#B88B3B]/40 bg-[#FAF8F4] shadow-inner">
            {renderAvatarSvg(206)}
          </div>

          <div className="mt-5 flex items-center justify-center gap-2.5">
            <span className="text-xs text-[#66706D]">Skin tone</span>
            {SKIN_TONES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSkinTone(t.hex)}
                aria-label={`${t.label} skin tone`}
                className={`h-6 w-6 rounded-full border transition-transform ${
                  skinTone === t.hex ? 'scale-110 border-[#0F4C45] ring-2 ring-[#B88B3B]/45' : 'border-black/20'
                }`}
                style={{ backgroundColor: t.hex }}
              />
            ))}
          </div>

          <div className="mt-6 space-y-2 border-t border-[#151F1D]/8 pt-5 text-xs">
            <div className="flex justify-between text-[#485451]">
              <span>Selected cut</span>
              <span className="font-medium text-[#151F1D]">{cut.name}</span>
            </div>
            {beard && (
              <div className="flex justify-between text-[#485451]">
                <span>Beard / grooming</span>
                <span className="font-medium text-[#151F1D]">{beard.name}</span>
              </div>
            )}
            <div className="flex justify-between text-[#485451]">
              <span>Hair colour</span>
              <span className="font-medium text-[#151F1D]">{color.name}</span>
            </div>
            <div className="flex items-baseline justify-between border-t border-[#151F1D]/8 pt-3 text-sm">
              <span className="font-medium text-[#151F1D]">Estimated total</span>
              <AnimatedNumber
                value={totalPrice}
                prefix="₹"
                formatIndian
                className="font-mono text-2xl font-medium text-[#0F4C45]"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => handleLock(false)}
              className="btn-press flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-[#0F4C45]/30 bg-[#FAF8F4] px-3 text-xs font-medium text-[#0F4C45] hover:bg-[#DCEAE5]"
            >
              Save for {activePerson.label}
            </button>
            <button
              type="button"
              onClick={() => handleLock(true)}
              className="btn-press flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#0F4C45] px-3 text-xs font-medium text-white hover:bg-[#0A3530]"
            >
              Lock &amp; book →
            </button>
          </div>
        </div>

        {/* Right: Compact Option Tiles */}
        <div className="space-y-4 lg:col-span-7 lg:space-y-6">
          <div className="rounded-2xl border border-[#151F1D]/8 bg-white p-4 sm:p-6 lg:rounded-3xl lg:p-8">
            <h2 className="font-display text-lg font-medium text-[#151F1D] lg:text-2xl">
              1. Pick a hairstyle
            </h2>
            <div className="mt-3.5 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:mt-5 lg:gap-3">
              {STUDIO_CUTS[gender].map((c, i) => {
                const active = i === cutIdx;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCutIdx(i)}
                    className={`card-lift flex flex-col items-center rounded-xl border p-2 text-center transition-colors lg:rounded-2xl lg:p-3.5 ${
                      active
                        ? 'border-[#B88B3B] bg-[#DCEAE5]/45'
                        : 'border-[#151F1D]/10 bg-[#FAF8F4] hover:border-[#B88B3B]/60'
                    }`}
                  >
                    <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg border border-[#151F1D]/8 bg-white lg:h-16 lg:w-16 lg:rounded-xl">
                      <svg width="42" height="42" viewBox="30 20 150 155" aria-hidden="true" className="lg:h-14 lg:w-14">
                        <ellipse cx="100" cy="110" rx="40" ry="46" fill={skinTone} opacity="0.32" />
                        <path d={c.path} fill={color.hex} />
                      </svg>
                    </span>
                    <span className="mt-1.5 text-[11px] font-medium leading-tight text-[#151F1D] lg:mt-2.5 lg:text-xs">
                      {c.shortName}
                    </span>
                    <span className="mt-0.5 font-mono text-[10px] text-[#825E1E] tabular-nums lg:text-[11px]">
                      {formatINR(c.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {gender === 'Men' && (
            <div className="rounded-2xl border border-[#151F1D]/8 bg-white p-4 sm:p-6 lg:rounded-3xl lg:p-8">
              <h2 className="font-display text-lg font-medium text-[#151F1D] lg:text-2xl">
                2. Beard &amp; shave
              </h2>
              <div className="mt-3.5 grid grid-cols-3 gap-2 lg:mt-5 lg:gap-3">
                {STUDIO_BEARDS.map((b, i) => {
                  const active = i === beardIdx;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBeardIdx(i)}
                      className={`card-lift flex flex-col items-center rounded-xl border p-2.5 text-center transition-colors lg:rounded-2xl lg:p-4 ${
                        active
                          ? 'border-[#B88B3B] bg-[#DCEAE5]/45'
                          : 'border-[#151F1D]/10 bg-[#FAF8F4] hover:border-[#B88B3B]/60'
                      }`}
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#151F1D]/8 bg-white lg:h-12 lg:w-12">
                        <svg width="30" height="30" viewBox="0 0 60 60" aria-hidden="true">
                          <circle cx="30" cy="28" r="18" fill={skinTone} opacity="0.6" />
                          {b.opacity > 0 && (
                            <path
                              d="M14 31 Q18 47 30 49 Q42 47 46 31 Q38 40 30 41 Q22 40 14 31 Z"
                              fill={color.hex}
                              opacity={b.opacity}
                            />
                          )}
                        </svg>
                      </span>
                      <span className="mt-1.5 text-[11px] font-medium text-[#151F1D] lg:mt-2 lg:text-xs">{b.name}</span>
                      <span className="mt-0.5 font-mono text-[10px] text-[#825E1E] tabular-nums lg:text-[11px]">
                        {b.price === 0 ? 'Included' : `+${formatINR(b.price)}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-[#151F1D]/8 bg-white p-4 sm:p-6 lg:rounded-3xl lg:p-8">
            <h2 className="font-display text-lg font-medium text-[#151F1D] lg:text-2xl">
              {gender === 'Men' ? '3' : '2'}. Hair colour swatch
            </h2>
            <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:mt-5 lg:gap-3">
              {STUDIO_COLORS[gender].map((col, i) => {
                const active = i === colorIdx;
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => setColorIdx(i)}
                    className={`card-lift flex flex-col items-center rounded-xl border p-2.5 text-center transition-colors lg:rounded-2xl lg:p-4 ${
                      active
                        ? 'border-[#B88B3B] bg-[#DCEAE5]/45'
                        : 'border-[#151F1D]/10 bg-[#FAF8F4] hover:border-[#B88B3B]/60'
                    }`}
                  >
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white shadow-sm lg:h-11 lg:w-11"
                      style={{ background: `linear-gradient(135deg, ${col.highlight}, ${col.hex})` }}
                    >
                      {active && <Check className="h-4 w-4 text-white" strokeWidth={2.2} />}
                    </span>
                    <span className="mt-1.5 text-[11px] font-medium leading-tight text-[#151F1D] lg:mt-2.5 lg:text-xs">
                      {col.name}
                    </span>
                    <span className="mt-0.5 font-mono text-[10px] text-[#825E1E] tabular-nums lg:text-[11px]">
                      {col.price === 0 ? 'Free' : `+${formatINR(col.price)}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile quick save row at bottom */}
          <div className="flex gap-2.5 lg:hidden">
            <button
              type="button"
              onClick={() => handleLock(false)}
              className="btn-press flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-[#0F4C45]/30 bg-white px-3 text-xs font-medium text-[#0F4C45]"
            >
              Save for {activePerson.label}
            </button>
            <button
              type="button"
              onClick={() => handleLock(true)}
              className="btn-press flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#0F4C45] px-3 text-xs font-medium text-white"
            >
              Lock &amp; book →
            </button>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {uploadOpen && (
          <div className="fixed inset-0 z-[65] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setUploadOpen(false)}
              className="fixed inset-0 bg-[#082724]/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              className="relative z-10 w-full max-w-md rounded-2xl border border-[#B88B3B]/40 bg-white p-6 text-[#151F1D] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                aria-label="Close modal"
                className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F2EFE9] text-[#151F1D]"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F4C45] text-[#DFC07D]">
                <Sparkles className="h-5 w-5" strokeWidth={1.6} />
              </div>
              <h3 className="mt-4 font-display text-2xl font-medium">AI Selfie Try-On</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#485451]">
                In the full production launch, guests upload a photo (processed temporarily and auto-deleted) to preview cuts and genuine L’Oréal/Matrix hair colours directly on their face before booking.
              </p>
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="mt-5 flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#0F4C45] text-sm font-medium text-white"
              >
                Back to preview
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
