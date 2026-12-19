import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Pause,
  Play,
  Star,
} from 'lucide-react';
import { useSalon } from '../store/SalonContext';
import { MEDIA } from '../lib/media';
import { isBranchOpenNow } from '../lib/utils';
import { MEMBERSHIP_PASSES } from '../data/campaignsAndUses';
import { BRAND_PARTNERS } from '../data/virtualStyles';
import { AEO_FAQS, CUSTOMER_REVIEWS, VIDEO_REELS } from '../data/reviewsAndVideos';
import { BorderBeamCard, CountUpValue } from '../components/common/BorderBeamCard';
import { InfiniteSlider } from '../components/motion/InfiniteSlider';
import { formatINR } from '../lib/utils';

const OCCASION_STRIPS = [
  {
    id: 'interview',
    kicker: 'First impression',
    title: 'Interview & Office',
    desc: 'Crisp taper fade, razor line-up & quick oil-free shine reset.',
    cta: 'Open Men’s Hair',
    to: '/services?pillar=hair&gender=men&useCase=quick-reset',
    imageKey: 'editorialGrooming',
  },
  {
    id: 'date-night',
    kicker: 'Evening sharp',
    title: 'Date Night',
    desc: 'Tailored styling, beard sculpt, D-Tan glow & blow-dry polish.',
    cta: 'Explore Date-Night Picks',
    to: '/services?pillar=all&gender=all&useCase=date-night',
    imageKey: 'kothapetMainFront',
  },
  {
    id: 'bridal',
    kicker: 'Celebrations',
    title: 'Bridal & Wedding',
    desc: 'Complete pre-bridal suites, O3+ glow, saree draping & HD makeovers.',
    cta: 'Open Bridal Packages',
    to: '/packages?tab=bridal',
    imageKey: 'editorialBridal',
  },
  {
    id: 'recovery',
    kicker: 'Weekend unwind',
    title: 'Spa & Recovery',
    desc: 'Warm herbal oil therapy, hair spa steam, D-Tan & recliner pedicure.',
    cta: 'Open Spa Menu',
    to: '/services?pillar=spa&gender=all',
    imageKey: 'editorialSpa',
  },
  {
    id: 'ink',
    kicker: 'Custom art',
    title: 'Tattoo & Piercing',
    desc: 'Single-use sterile needles for fine-line, band & portrait pieces.',
    cta: 'Open Tattoo Menu',
    to: '/services?pillar=tattoo&gender=all',
    imageKey: 'editorialTattoo',
  },
  {
    id: 'combos',
    kicker: 'Smart savings',
    title: 'Value Combos',
    desc: '20 curated Men’s & Women’s bundles saving up to 28% off menu rates.',
    cta: 'View All Packages',
    to: '/packages?tab=all',
    imageKey: 'kothapetLadies',
  },
];

const SIGNATURE_SPACES = [
  {
    id: 'men',
    num: '01',
    title: 'Men Care',
    subtitle: 'Tailored scissor cuts, precision fades, beard sculpting & D-Tan refresh.',
    priceHint: 'From ₹169',
    to: '/services?pillar=all&gender=men',
    imageKey: 'spaceMen',
    objPos: 'object-center',
  },
  {
    id: 'women',
    num: '02',
    title: 'Women Studio',
    subtitle: 'Creative cuts, keratin gloss, hydra facials, RICA care & enclosed private suite.',
    priceHint: 'Private suite',
    to: '/services?pillar=all&gender=women',
    imageKey: 'spaceWomen',
    objPos: 'object-top',
  },
  {
    id: 'spa',
    num: '03',
    title: 'Spa Sanctuary',
    subtitle: 'Warm botanical oil therapy, L’Oréal steam hair spas & recliner pedicures.',
    priceHint: 'Men & Women',
    to: '/services?pillar=spa&gender=all',
    imageKey: 'editorialSpa',
    objPos: 'object-center',
  },
  {
    id: 'tattoo',
    num: '04',
    title: 'Tattoo Studio',
    subtitle: 'Single-use sterile needles for fine-line, name, band & portrait pieces.',
    priceHint: '₹350 / inch',
    to: '/services?pillar=tattoo&gender=all',
    imageKey: 'editorialTattoo',
    objPos: 'object-center',
  },
];

function TiltDisciplineArch({ space, idx }: { space: (typeof SIGNATURE_SPACES)[number]; idx: number }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });
  const handleMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!window.matchMedia('(hover: hover)').matches || window.innerWidth < 1024) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 7, ry: x * 7, active: true });
  };
  return (
    <motion.div
      initial={{ opacity: 0.01, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={revealViewport}
      transition={{ duration: 0.42, delay: idx * 0.055, ease: [0.22, 1, 0.36, 1] }}
      className="min-w-0"
    >
      <Link
        to={space.to}
        onMouseMove={handleMove}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0, active: false })}
        className="group relative block h-full transition-transform duration-300 ease-out will-change-transform active:scale-[0.98] lg:hover:-translate-y-1.5"
        style={
          tilt.active
            ? { transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)` }
            : undefined
        }
      >
        <div className="arch-frame relative aspect-[4/4.35] overflow-hidden border border-[#B88B3B]/45 bg-[#181A1A] p-1 shadow-[0_18px_38px_-22px_rgba(10,53,48,0.34)] transition-[border-color,box-shadow] duration-300 group-hover:border-[#B88B3B] group-hover:shadow-[0_32px_64px_-24px_rgba(10,53,48,0.46)] sm:p-1.5 lg:aspect-[3/3.95] lg:shadow-[0_24px_52px_-26px_rgba(10,53,48,0.34)]">
          <div className="arch-frame relative h-full w-full overflow-hidden ring-1 ring-inset ring-[#DFC07D]/25">
            <img
              src={MEDIA[space.imageKey] ?? MEDIA.editorialGrooming}
              alt={space.title}
              className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${space.objPos}`}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#082724]/90 via-[#082724]/18 to-transparent" />
            <span className="absolute left-2.5 top-3 rounded-full bg-[#0A3530]/82 px-2 py-0.5 font-mono text-[10px] text-[#DFC07D] backdrop-blur-sm sm:left-3.5 sm:top-4 sm:px-2.5 lg:text-[11px]">
              {space.num}
            </span>
            <div className="absolute inset-x-0 bottom-0 bg-[#0A3530]/82 px-2.5 py-2.5 text-[#FAF8F4] backdrop-blur-md transition-all duration-300 ease-out min-[380px]:px-3.5 min-[380px]:py-3 sm:px-4 sm:py-3.5 lg:translate-y-2 lg:bg-[#0A3530]/76 lg:px-5 lg:py-4 lg:group-hover:translate-y-0 lg:group-hover:bg-[#0A3530]/92">
              <div className="flex items-center justify-between gap-1.5">
                <h3 className="min-w-0 font-display text-[0.95rem] font-medium leading-tight text-white min-[380px]:text-[1.06rem] sm:text-xl lg:text-2xl">
                  {space.title}
                </h3>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#DFC07D] transition-transform duration-200 group-hover:translate-x-1 sm:h-4 sm:w-4" strokeWidth={1.7} />
              </div>
              <p className="mt-0.5 font-mono text-[10px] text-[#DFC07D] sm:text-[11px]">{space.priceHint}</p>
              <p className="mt-1.5 hidden text-xs leading-relaxed text-[#DCEAE5]/92 sm:block">
                {space.subtitle}
              </p>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

const revealViewport = { once: true, amount: 0.05 as const };

export function HomePage() {
  const { activeBranch, branches, setActiveBranchId, addItemToPerson } = useSalon();
  const [expandedStrip, setExpandedStrip] = useState<string | null>(null);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [reviewsPaused, setReviewsPaused] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const status = isBranchOpenNow(activeBranch.openHour, activeBranch.closeHour, activeBranch.closeMinute);
  const activeReview = CUSTOMER_REVIEWS[reviewIdx];

  useEffect(() => {
    if (reviewsPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      setReviewIdx((i) => (i + 1) % CUSTOMER_REVIEWS.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, [reviewsPaused]);

  return (
    <div className="overflow-x-clip">
      {/* 1. HERO — Fits cleanly inside ONE mobile screen & docks seamlessly from intro */}
      <section className="relative bg-[#FAF8F4] pb-8 pt-4 sm:pb-12 sm:pt-8 lg:pb-20 lg:pt-14">
        <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 sm:gap-10 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div data-hero-content className="text-center lg:col-span-6 lg:text-left">
            <h1 className="font-display text-[2.25rem] font-medium leading-[1.06] tracking-[-0.025em] text-[#151F1D] sm:text-[3.5rem] lg:text-[5.2rem]">
              Look good, <span className="text-[#0F4C45]">feel perfect.</span>
            </h1>

            <div className="brass-hairline mx-auto my-4 h-[1px] w-24 lg:mx-0 lg:my-7 lg:w-36" />

            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:justify-center sm:gap-3.5 lg:justify-start">
              <Link
                to="/studio"
                className="btn-press inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#0F4C45] px-4 text-xs font-medium text-white transition-colors hover:bg-[#0A3530] sm:min-h-[52px] sm:gap-2 sm:px-7 sm:text-sm"
              >
                Style Studio
                <ArrowRight className="h-3.5 w-3.5 text-[#DFC07D] sm:h-4 sm:w-4" strokeWidth={1.6} />
              </Link>
              <Link
                to="/services"
                className="btn-press inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#151F1D]/16 bg-white px-4 text-xs font-medium text-[#151F1D] transition-colors hover:border-[#B88B3B] sm:min-h-[52px] sm:px-7 sm:text-sm"
              >
                Explore Menu
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[248px] sm:max-w-[380px] lg:col-span-6 lg:max-w-none lg:pl-10">
            <div className="arch-frame relative aspect-[4/3.8] overflow-hidden border border-[#B88B3B]/45 bg-[#0A3530] p-1.5 shadow-[0_26px_54px_-28px_rgba(10,53,48,0.38)] sm:p-2.5 lg:aspect-[4/4.3]">
              <div data-hero-arch-img className="arch-frame relative h-full w-full overflow-hidden">
                <img
                  src={MEDIA.kothapetMainFront}
                  alt="ANIQ Kothapet emerald leather chairs and brass arched mirrors"
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  className="h-full w-full object-cover object-center"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(10,53,48,0.08) 0%, rgba(16,24,22,0.44) 100%)',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. METRICS — Seamless Boxes with Traveling Border Lighting + Count-Up Numbers */}
      <section className="bg-[#082724] py-8 lg:py-12">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-3.5 sm:px-6 lg:grid-cols-4 lg:gap-6 lg:px-8">
          <BorderBeamCard delaySeconds={0}>
            <p className="flex items-center justify-center gap-1 font-display text-2xl font-medium text-[#DFC07D] sm:text-3xl lg:text-4xl">
              <CountUpValue end={activeBranch.rating} decimals={1} durationMs={1200} />
              <Star className="h-4 w-4 fill-[#DFC07D] text-[#DFC07D] lg:h-5 lg:w-5" strokeWidth={1} />
            </p>
            <p className="mt-1 text-[11px] text-[#DCEAE5] lg:text-xs">{activeBranch.reviewCountLabel}</p>
          </BorderBeamCard>

          <BorderBeamCard delaySeconds={1.2}>
            <p className="font-display text-2xl font-medium text-[#DFC07D] sm:text-3xl lg:text-4xl">
              <CountUpValue end={220} suffix="+" durationMs={1500} />
            </p>
            <p className="mt-1 text-[11px] text-[#DCEAE5] lg:text-xs">Verified client reviews</p>
          </BorderBeamCard>

          <BorderBeamCard delaySeconds={2.4}>
            <p className="font-display text-2xl font-medium text-[#DFC07D] sm:text-3xl lg:text-4xl">
              <CountUpValue end={120} suffix="+" durationMs={1600} />
            </p>
            <p className="mt-1 text-[11px] text-[#DCEAE5] lg:text-xs">Salon, spa &amp; ink services</p>
          </BorderBeamCard>

          <BorderBeamCard delaySeconds={3.6}>
            <p className="font-display text-2xl font-medium text-[#DFC07D] sm:text-3xl lg:text-4xl">
              <CountUpValue end={6} suffix=" chairs" durationMs={1100} />
            </p>
            <p className="mt-1 text-[11px] text-[#DCEAE5] lg:text-xs">Plus private ladies &amp; spa</p>
          </BorderBeamCard>
        </div>
      </section>

      {/* 3. FOUR SIGNATURE DISCIPLINES — Editorial Asymmetric Bento Deck on Mobile, 4-Up 3D-Tilt Brass Arches on Desktop */}
      <section className="bg-[#FAF8F4] py-10 sm:py-12 lg:py-24">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-col justify-between gap-2 sm:mb-7 sm:flex-row sm:items-end lg:mb-12">
            <div>
              <p className="text-xs font-medium text-[#825E1E] lg:text-sm">Four signature disciplines</p>
              <h2 className="mt-1 font-display text-[1.75rem] font-medium leading-[1.12] text-[#151F1D] sm:text-4xl lg:text-[3.1rem]">
                Men, Women, Spa &amp; Ink
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-[#0F4C45] hover:text-[#825E1E] lg:text-sm"
            >
              Explore full menu <ArrowRight className="h-3.5 w-3.5 lg:h-4 lg:w-4" strokeWidth={1.6} />
            </Link>
          </div>

          {/* Mobile & Tablet (< lg): Distinct Asymmetric Bento (2 portrait feature cards on top + 2 sleek horizontal ticket rows below) */}
          <div className="space-y-2.5 lg:hidden">
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
              {SIGNATURE_SPACES.slice(0, 2).map((space, idx) => (
                <motion.div
                  key={space.id}
                  initial={{ opacity: 0.01, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={revealViewport}
                  transition={{ duration: 0.4, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className="min-w-0"
                >
                  <Link
                    to={space.to}
                    className="group relative block aspect-[4/4.6] overflow-hidden rounded-[22px] border border-[#151F1D]/10 bg-[#0A3530] shadow-[0_18px_36px_-22px_rgba(8,39,36,0.42)] active:scale-[0.98] sm:aspect-[4/4.2] sm:rounded-[26px]"
                  >
                    <img
                      src={MEDIA[space.imageKey]}
                      alt={space.title}
                      className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${space.objPos}`}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#082724]/92 via-[#082724]/20 to-transparent" />
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-[#FAF8F4]/90 px-2 py-0.5 font-mono text-[10px] font-medium text-[#0A3530]">
                      {space.num}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
                      <div className="flex items-center justify-between gap-1">
                        <h3 className="font-display text-[1.08rem] font-medium leading-tight text-white sm:text-xl">
                          {space.title}
                        </h3>
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#DFC07D] text-[#181A1A] sm:h-7 sm:w-7">
                          <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2} />
                        </span>
                      </div>
                      <p className="mt-0.5 font-mono text-[10px] text-[#DFC07D] sm:text-[11px]">{space.priceHint}</p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            <div className="space-y-2.5 sm:grid sm:grid-cols-2 sm:gap-4 sm:space-y-0">
              {SIGNATURE_SPACES.slice(2, 4).map((space, idx) => (
                <motion.div
                  key={space.id}
                  initial={{ opacity: 0.01, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={revealViewport}
                  transition={{ duration: 0.4, delay: 0.1 + idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className="min-w-0"
                >
                  <Link
                    to={space.to}
                    className="group relative flex h-[108px] items-end justify-between overflow-hidden rounded-[22px] border border-[#151F1D]/10 bg-[#0A3530] p-4 shadow-[0_18px_36px_-22px_rgba(8,39,36,0.42)] active:scale-[0.985] sm:h-[124px] sm:rounded-[26px] sm:p-5"
                  >
                    <img
                      src={MEDIA[space.imageKey]}
                      alt={space.title}
                      className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(8,39,36,0.86) 0%, rgba(10,53,48,0.48) 58%, rgba(8,39,36,0.22) 100%)',
                      }}
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-[#FAF8F4]/90 px-2 py-0.5 font-mono text-[10px] font-medium text-[#0A3530]">
                      {space.num}
                    </span>
                    <h3 className="relative z-10 font-display text-[1.35rem] font-medium leading-tight text-white sm:text-2xl">
                      {space.title}
                    </h3>
                    <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#DFC07D] text-[#181A1A] transition-transform duration-200 group-hover:translate-x-0.5 sm:h-9 sm:w-9">
                      <ArrowRight className="h-4 w-4" strokeWidth={2} />
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Desktop (lg+): 4-Up Brass Mirror-Arch Row with 3D Cursor Tilt */}
          <div className="hidden lg:grid lg:grid-cols-4 lg:gap-6">
            {SIGNATURE_SPACES.map((space, idx) => (
              <TiltDisciplineArch key={space.id} space={space} idx={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. CALM SPACE, QUALITY PRODUCTS & PRECISION IN EVERY CUT — Warm Travertine */}
      <motion.section
        initial={{ opacity: 0.01, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={revealViewport}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="bg-[#F2EFE9] py-12 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#825E1E] lg:text-sm">The Aniq standard</p>
              <h2 className="mt-1.5 font-display text-[1.75rem] font-medium leading-[1.14] text-[#151F1D] sm:text-4xl lg:text-[3rem]">
                Precision in every cut. Genuine products, zero shortcuts.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#485451] lg:mt-4 lg:text-base">
                Every service uses sealed, authentic salon-grade formulations opened fresh for your session — paired with six serene emerald chairs, a closed private ladies suite, and sterile single-use tattoo needles.
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-[#151F1D]/12 pt-5 lg:mt-10 lg:gap-6 lg:pt-8">
                <div className="border-l-[3px] border-[#B88B3B] pl-3 lg:pl-4">
                  <dt className="font-display text-lg font-medium text-[#151F1D] sm:text-2xl lg:text-[1.65rem]">Sealed Brands</dt>
                  <dd className="mt-0.5 text-xs text-[#485451] lg:mt-1 lg:text-sm">L’Oréal, Matrix, O3+, RICA</dd>
                </div>
                <div className="border-l-[3px] border-[#B88B3B] pl-3 lg:pl-4">
                  <dt className="font-display text-lg font-medium text-[#151F1D] sm:text-2xl lg:text-[1.65rem]">Master Finish</dt>
                  <dd className="mt-0.5 text-xs text-[#485451] lg:mt-1 lg:text-sm">Consultation before every cut</dd>
                </div>
                <div className="border-l-[3px] border-[#B88B3B] pl-3 lg:pl-4">
                  <dt className="font-display text-lg font-medium text-[#151F1D] sm:text-2xl lg:text-[1.65rem]">Private Suite</dt>
                  <dd className="mt-0.5 text-xs text-[#485451] lg:mt-1 lg:text-sm">Closed ladies room</dd>
                </div>
                <div className="border-l-[3px] border-[#B88B3B] pl-3 lg:pl-4">
                  <dt className="font-display text-lg font-medium text-[#151F1D] sm:text-2xl lg:text-[1.65rem]">Sterile Ink</dt>
                  <dd className="mt-0.5 text-xs text-[#485451] lg:mt-1 lg:text-sm">Fresh single-use needles</dd>
                </div>
              </dl>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:col-span-7">
              <div className="space-y-4">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-[#181A1A]">
                  <img src={MEDIA.kothapetWaiting} alt="Calm AC waiting lounge" className="photo-clean-frame h-full w-full object-cover" />
                </div>
                <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-[#181A1A]">
                  <img src={MEDIA.kothapetProducts} alt="Authentic salon backbar cabinet" className="photo-clean-frame h-full w-full object-cover" />
                </div>
              </div>
              <div className="space-y-4 pt-8">
                <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-[#181A1A]">
                  <img src={MEDIA.kothapetMainBack} alt="Emerald styling corridor" className="photo-clean-frame h-full w-full object-cover" />
                </div>
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-[#181A1A]">
                  <img src={MEDIA.kothapetSpa} alt="Backwash and pedicure spa recliner" className="photo-clean-frame h-full w-full object-cover" />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-[#151F1D]/10 pt-7 lg:mt-16 lg:pt-10">
            <p className="mb-4 text-center text-[11px] font-medium text-[#66706D] lg:mb-6 lg:text-xs">
              Hover any brand to slow &amp; inspect
            </p>
            <InfiniteSlider speedSeconds={26} hoverSlowFactor={0.2} gap={44}>
              {BRAND_PARTNERS.map((brand) => (
                <span
                  key={brand.name}
                  className="shrink-0 cursor-default font-display text-xl font-medium text-[#66706D]/75 transition-colors duration-300 sm:text-2xl lg:text-3xl"
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = brand.hoverColor;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '';
                  }}
                >
                  {brand.name}
                </span>
              ))}
            </InfiniteSlider>
          </div>
        </div>
      </motion.section>

      {/* 5. OCCASIONS — Deeply Curved Vertical Accordion on Mobile, Horizontal Equal-Width Strips on Desktop */}
      <motion.section
        initial={{ opacity: 0.01, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={revealViewport}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="bg-[#FAF8F4] py-12 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="mb-6 max-w-2xl lg:mb-10">
            <p className="text-xs font-medium text-[#825E1E] lg:text-sm">Pick your moment</p>
            <h2 className="mt-1 font-display text-[1.75rem] font-medium leading-[1.14] text-[#151F1D] sm:text-4xl lg:text-[3rem]">
              Tailored to your occasion
            </h2>
            <p className="mt-1.5 text-xs text-[#66706D] lg:hidden">Tap any curved strip to expand and explore.</p>
          </div>

          <div
            className="occasion-accordion"
            onMouseLeave={() => setExpandedStrip(null)}
          >
            {OCCASION_STRIPS.map((strip, idx) => {
              const expanded = expandedStrip === strip.id;
              return (
                <div
                  key={strip.id}
                  data-expanded={expanded}
                  onMouseEnter={() => {
                    if (window.matchMedia('(hover: hover)').matches) {
                      setExpandedStrip(strip.id);
                    }
                  }}
                  onFocus={(e) => {
                    if (e.currentTarget.matches(':focus-visible')) {
                      setExpandedStrip(strip.id);
                    }
                  }}
                  onClick={() => {
                    if (window.innerWidth < 1024) {
                      setExpandedStrip(expanded ? null : strip.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setExpandedStrip(expanded ? null : strip.id);
                    }
                  }}
                  className="occasion-strip group cursor-pointer border border-[#B88B3B]/25 bg-[#0A3530]"
                >
                  <img
                    src={MEDIA[strip.imageKey]}
                    alt={strip.title}
                    className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: expanded
                        ? 'linear-gradient(180deg, rgba(10,53,48,0.22) 0%, rgba(8,39,36,0.92) 100%)'
                        : 'linear-gradient(90deg, rgba(8,39,36,0.88) 0%, rgba(10,53,48,0.62) 100%)',
                    }}
                  />

                  {/* Mobile Collapsed Compact Row (always visible while collapsed!) */}
                  <div
                    className={`absolute inset-x-0 top-0 flex h-[70px] items-center justify-between px-5 text-[#FAF8F4] lg:hidden ${
                      expanded ? 'pointer-events-none opacity-0' : 'opacity-100'
                    } transition-opacity duration-200`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-[#DFC07D] tabular-nums">0{idx + 1}</span>
                      <span className="font-display text-lg font-medium text-white">{strip.title}</span>
                    </div>
                    <ChevronDown className="h-4 w-4 text-[#DFC07D]" strokeWidth={1.7} />
                  </div>

                  {/* Desktop Collapsed Label (always centered horizontal when equal) */}
                  <div className="strip-vertical-label absolute inset-0 hidden items-end justify-center pb-7 text-sm font-medium tracking-wide text-[#DFC07D] lg:flex">
                    <span>{strip.title}</span>
                  </div>

                  {/* Expanded Content Panel (Mobile & Desktop) */}
                  <div className="strip-detail strip-mobile-extra relative flex h-full flex-col justify-end p-5 text-[#FAF8F4] lg:absolute lg:inset-x-0 lg:bottom-0 lg:h-auto lg:p-7">
                    <p className="font-mono text-[10px] font-medium text-[#DFC07D] lg:text-[11px]">
                      0{idx + 1} · {strip.kicker}
                    </p>
                    <h3 className="mt-0.5 font-display text-2xl font-medium leading-tight text-white lg:mt-1 lg:text-3xl">
                      {strip.title}
                    </h3>
                    <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#DCEAE5] lg:text-sm">
                      {strip.desc}
                    </p>
                    <Link
                      to={strip.to}
                      onClick={(e) => e.stopPropagation()}
                      className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-[#DFC07D] px-4 py-2 text-xs font-medium text-[#181A1A] transition-colors hover:bg-[#F0DFB6] lg:mt-4 lg:py-2.5"
                    >
                      {strip.cta} <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* 6. STYLE STUDIO TEASER — Matte Charcoal */}
      <motion.section
        initial={{ opacity: 0.01, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={revealViewport}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="bg-[#181A1A] py-20 text-[#FAF8F4]"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <p className="text-sm font-medium text-[#DFC07D]">Interactive Look Builder</p>
            <h2 className="mt-2 font-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.12] text-white">
              Preview your cut, beard &amp; shade before sitting down
            </h2>
            <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-[#CFCBC3]">
              Switch between Men and Women, tune skin tone, preview exact hair shapes and real catalogue colour prices, then lock the look straight onto your visit.
            </p>
            <Link
              to="/studio"
              className="btn-press mt-7 inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#DFC07D] px-6 text-sm font-medium text-[#181A1A] hover:bg-[#F0DFB6]"
            >
              Open Style Studio <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
            </Link>
          </div>
          <div className="flex justify-center lg:col-span-6">
            <div className="w-full max-w-sm rounded-2xl border border-[#DFC07D]/30 bg-[#222625] p-6 text-center">
              <div className="mx-auto flex h-44 w-44 items-center justify-center rounded-full border border-[#DFC07D]/45 bg-[#151A19]">
                <svg width="136" height="136" viewBox="0 0 200 200" aria-hidden="true">
                  <rect x="86" y="148" width="28" height="24" rx="10" fill="#E4B38A" />
                  <ellipse cx="100" cy="110" rx="44" ry="51" fill="#E4B38A" />
                  <path d="M48 148 Q50 84 52 78 Q60 34 100 34 Q140 34 148 78 Q150 84 152 148 Q138 164 134 146 L134 88 Q128 60 100 60 Q72 60 66 88 L66 146 Q62 164 48 148 Z" fill="#4A2C20" />
                  <circle cx="82" cy="106" r="4" fill="#231F1D" />
                  <circle cx="118" cy="106" r="4" fill="#231F1D" />
                  <path d="M87 134 Q100 142 113 134" stroke="#8C4E42" strokeWidth="2.6" fill="none" strokeLinecap="round" />
                  <rect x="60" y="162" width="80" height="44" rx="22" fill="#0F4C45" />
                </svg>
              </div>
              <div className="mt-4 flex justify-center gap-2">
                {['#1F1B18', '#4A2C20', '#5D1F2D', '#9A7442'].map((c) => (
                  <span key={c} className="h-4 w-4 rounded-full border border-white/40" style={{ backgroundColor: c }} />
                ))}
              </div>
              <p className="mt-2.5 text-xs text-[#DFC07D]">Men &amp; Women · Live INR Menu Pricing</p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 7. MEMBERSHIP PASSES & MONTHLY LUCKY DRAW — Deep Emerald */}
      <motion.section
        initial={{ opacity: 0.01, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={revealViewport}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="bg-[#0A3530] py-20 text-[#FAF8F4]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-medium text-[#DFC07D]">Retention club</p>
              <h2 className="mt-1.5 font-display text-[clamp(2rem,3.4vw,3rem)] font-medium text-white">
                3- &amp; 6-month passes &amp; monthly lucky draw
              </h2>
            </div>
            <Link to="/packages?tab=passes" className="text-sm font-medium text-[#DFC07D] hover:text-white">
              View all passes →
            </Link>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 lg:mt-10 lg:grid-cols-4">
            {MEMBERSHIP_PASSES.map((p) => (
              <div
                key={p.id}
                className={`flex flex-col rounded-2xl border p-4 lg:p-6 ${
                  p.featured ? 'border-[#DFC07D]/55 bg-[#0F4C45]' : 'border-[#FAF8F4]/12 bg-[#082724]/60'
                }`}
              >
                <span className="text-[11px] text-[#DFC07D] lg:text-xs">
                  {p.durationLabel} · {p.audience === 'men' ? 'Men' : 'Women'}
                </span>
                <h3 className="mt-1.5 font-display text-base font-medium leading-tight text-white lg:mt-2 lg:text-xl">{p.name}</h3>
                <p className="mt-2 font-mono text-xl font-medium text-white tabular-nums lg:text-2xl">{formatINR(p.price)}</p>
                <p className="text-[11px] text-[#DCEAE5] lg:text-xs">{p.valueLabel}</p>
                <button
                  type="button"
                  onClick={() =>
                    addItemToPerson({
                      kind: 'pass',
                      refId: p.id,
                      name: `${p.name} (${p.durationLabel})`,
                      unitPrice: p.price,
                      eligibleForDiscount: false,
                      durationMin: 15,
                      meta: 'Activate at desk',
                    })
                  }
                  className="btn-press mt-6 flex min-h-[42px] w-full items-center justify-center rounded-lg bg-[#DFC07D] text-xs font-medium text-[#181A1A] hover:bg-[#F0DFB6]"
                >
                  Reserve pass
                </button>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 8. BRANCHES PEEK */}
      <motion.section
        initial={{ opacity: 0.01, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={revealViewport}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="bg-[#FAF8F4] py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-medium text-[#825E1E]">Three branches with full galleries</p>
              <h2 className="mt-1.5 font-display text-3xl font-medium text-[#151F1D] sm:text-4xl">
                Explore each studio
              </h2>
            </div>
            <Link to="/branches" className="text-sm font-medium text-[#0F4C45] hover:text-[#825E1E]">
              Tour all branches →
            </Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {branches.map((b) => {
              const selected = b.id === activeBranch.id;
              return (
                <div
                  key={b.id}
                  className={`card-lift flex flex-col overflow-hidden rounded-2xl border bg-white ${
                    selected ? 'border-[#0F4C45]' : 'border-[#151F1D]/8'
                  }`}
                >
                  <Link to={`/branches/${b.slug}`} className="aspect-[16/10] overflow-hidden bg-[#181A1A]">
                    <img src={MEDIA[b.heroImageKey]} alt={b.name} className="photo-clean-frame h-full w-full object-cover" />
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-2xl font-medium text-[#151F1D]">{b.name}</h3>
                      <span className="font-mono text-xs text-[#825E1E] tabular-nums">{b.rating}★</span>
                    </div>
                    <p className="mt-1 text-xs text-[#66706D]">{b.hoursLabel}</p>
                    <div className="mt-5 flex gap-2.5">
                      <button
                        type="button"
                        onClick={() => setActiveBranchId(b.id)}
                        className={`min-h-[42px] flex-1 rounded-lg text-xs font-medium ${
                          selected ? 'bg-[#DCEAE5] text-[#0F4C45]' : 'bg-[#0F4C45] text-white'
                        }`}
                      >
                        {selected ? 'Active branch' : 'Set active'}
                      </button>
                      <Link
                        to={`/branches/${b.slug}`}
                        className="flex min-h-[42px] items-center rounded-lg border border-[#151F1D]/15 px-3.5 text-xs font-medium text-[#151F1D]"
                      >
                        Gallery &amp; details
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* 9. REVIEWS & VIDEO REELS */}
      <motion.section
        initial={{ opacity: 0.01, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={revealViewport}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="bg-[#F2EFE9] py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className="rounded-2xl border border-[#151F1D]/8 bg-white p-8 sm:p-10"
            onMouseEnter={() => setReviewsPaused(true)}
            onMouseLeave={() => setReviewsPaused(false)}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm font-medium text-[#825E1E]">Guest voices</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReviewIdx((i) => (i - 1 + CUSTOMER_REVIEWS.length) % CUSTOMER_REVIEWS.length)}
                  aria-label="Previous review"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#151F1D]/12 hover:bg-[#F2EFE9]"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  onClick={() => setReviewsPaused((p) => !p)}
                  aria-label={reviewsPaused ? 'Play rotation' : 'Pause rotation'}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#151F1D]/12 hover:bg-[#F2EFE9]"
                >
                  {reviewsPaused ? <Play className="h-3.5 w-3.5" strokeWidth={1.6} /> : <Pause className="h-3.5 w-3.5" strokeWidth={1.6} />}
                </button>
                <button
                  type="button"
                  onClick={() => setReviewIdx((i) => (i + 1) % CUSTOMER_REVIEWS.length)}
                  aria-label="Next review"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#151F1D]/12 hover:bg-[#F2EFE9]"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
                </button>
              </div>
            </div>
            <blockquote className="mt-6 max-w-3xl font-display text-2xl leading-relaxed text-[#151F1D]">
              “{activeReview.quote}”
            </blockquote>
            <p className="mt-4 text-xs text-[#66706D]">
              <strong className="font-medium text-[#151F1D]">{activeReview.author}</strong> · {activeReview.service} ({activeReview.branch})
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {VIDEO_REELS.map((reel) => (
              <a
                key={reel.id}
                href={activeBranch.instagram}
                target="_blank"
                rel="noreferrer"
                className="group relative aspect-[9/13] overflow-hidden rounded-2xl bg-[#181A1A]"
              >
                <img src={MEDIA[reel.imageKey]} alt={reel.title} className="photo-clean-frame h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#181A1A]/85 via-transparent to-transparent" />
                <span className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#0F4C45]">
                  <Play className="h-3.5 w-3.5 fill-[#0F4C45]" strokeWidth={1.5} />
                </span>
                <div className="absolute inset-x-4 bottom-4 text-white">
                  <p className="font-mono text-[11px] text-[#DFC07D]">{reel.duration}</p>
                  <p className="mt-0.5 text-sm font-medium">{reel.title}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </motion.section>

      {/* 10. MAP & AEO FAQ */}
      <section className="bg-[#FAF8F4] py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <p className="text-sm font-medium text-[#825E1E]">Find {activeBranch.name}</p>
            <h2 className="mt-1.5 font-display text-3xl font-medium text-[#151F1D]">{status.label}</h2>
            <div className="mt-5 overflow-hidden rounded-2xl border border-[#151F1D]/10 bg-[#F2EFE9]">
              <iframe
                title={`Map for ANIQ ${activeBranch.name}`}
                src={activeBranch.mapEmbedUrl}
                loading="lazy"
                className="h-[300px] w-full border-0"
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[#485451]">
              <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-[#825E1E]" strokeWidth={1.6} />{activeBranch.landmark}</span>
              <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-[#825E1E]" strokeWidth={1.6} />{activeBranch.hoursLabel}</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="text-sm font-medium text-[#825E1E]">Quick answers</p>
            <h2 className="mt-1.5 font-display text-3xl font-medium text-[#151F1D]">Before you visit</h2>
            <div className="mt-5 divide-y divide-[#151F1D]/10 rounded-2xl border border-[#151F1D]/10 bg-white px-5">
              {AEO_FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.q} className="py-4">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 text-left text-sm font-medium text-[#151F1D]"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown className={`h-4 w-4 shrink-0 text-[#825E1E] transition-transform ${isOpen ? 'rotate-180' : ''}`} strokeWidth={1.6} />
                    </button>
                    {isOpen && <p className="mt-2 text-sm leading-relaxed text-[#485451]">{faq.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
