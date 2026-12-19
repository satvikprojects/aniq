import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Clock, MapPin, Star } from 'lucide-react';
import { useSalon } from '../store/SalonContext';
import { MEDIA } from '../lib/media';
import { isBranchOpenNow } from '../lib/utils';

export function BranchesPage() {
  const { branches, activeBranchId, setActiveBranchId } = useSalon();

  return (
    <div className="min-h-screen bg-[#FAF8F4] pb-24">
      <section className="mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-6 lg:px-8">
        <p className="text-sm font-medium text-[#825E1E]">Telangana studios</p>
        <h1 className="mt-1.5 font-display text-[clamp(2.4rem,4.6vw,4rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#151F1D]">
          Three branches, one standard
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#485451]">
          Enter any branch to view its full interior gallery, facilities, artist team, and map — selecting a branch syncs across the entire website.
        </p>
      </section>

      <section className="mx-auto max-w-7xl space-y-20 px-4 sm:px-6 lg:space-y-24 lg:px-8">
        {branches.map((branch, idx) => {
          const st = isBranchOpenNow(branch.openHour, branch.closeHour, branch.closeMinute);
          const isActive = branch.id === activeBranchId;
          const reverse = idx % 2 === 1;

          return (
            <motion.article
              key={branch.id}
              initial={{ opacity: 0.01, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.06 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14"
            >
              <div className={`lg:col-span-7 ${reverse ? 'lg:order-2' : ''}`}>
                <Link
                  to={`/branches/${branch.slug}`}
                  className="group relative block aspect-[16/10] overflow-hidden rounded-2xl border border-[#B88B3B]/30 bg-[#181A1A] shadow-[0_28px_56px_-28px_rgba(10,53,48,0.28)]"
                >
                  <img
                    src={MEDIA[branch.heroImageKey]}
                    alt={`ANIQ ${branch.name}`}
                    className="photo-clean-frame h-full w-full object-cover transition-transform duration-700 ease-out"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A3530]/55 via-transparent to-transparent" />
                  <span className="absolute left-5 top-5 font-mono text-xs font-medium text-[#DFC07D] tabular-nums">
                    0{idx + 1} / 03
                  </span>
                  {branch.isRepresentativePhoto && (
                    <span className="absolute bottom-4 left-5 rounded bg-black/65 px-2.5 py-1 text-[11px] text-[#FAF8F4]">
                      Representative building visual
                    </span>
                  )}
                </Link>
              </div>

              <div className={`lg:col-span-5 ${reverse ? 'lg:order-1' : ''}`}>
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCEAE5] px-2.5 py-1 font-medium text-[#0F4C45]">
                    <span className={`h-1.5 w-1.5 rounded-full ${st.isOpen ? 'bg-[#1F6E4A]' : 'bg-[#66706D]'}`} />
                    {st.isOpen ? 'Open now' : 'Closed'}
                  </span>
                  <span className="flex items-center gap-1 font-mono text-[#825E1E] tabular-nums">
                    <Star className="h-3.5 w-3.5 fill-[#B88B3B] text-[#B88B3B]" strokeWidth={1} />
                    {branch.rating} · {branch.reviewCountLabel}
                  </span>
                </div>

                <h2 className="mt-4 font-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.12] text-[#151F1D]">
                  {branch.name}
                </h2>
                <p className="mt-1 text-sm font-medium text-[#825E1E]">{branch.areaTag}</p>

                <div className="mt-5 space-y-2.5 text-sm text-[#485451]">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0F4C45]" strokeWidth={1.6} />
                    <span>{branch.address}</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 shrink-0 text-[#0F4C45]" strokeWidth={1.6} />
                    <span>{branch.hoursLabel}</span>
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#151F1D]/10 pt-5">
                  {branch.facilities.slice(0, 4).map((f) => (
                    <div key={f.label}>
                      <p className="font-mono text-xs font-medium text-[#825E1E]">{f.count}</p>
                      <p className="text-xs text-[#485451]">{f.label}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    to={`/branches/${branch.slug}`}
                    className="btn-press inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#0F4C45] px-5 text-sm font-medium text-white transition-colors hover:bg-[#0A3530]"
                  >
                    Enter gallery &amp; details
                    <ArrowRight className="h-4 w-4 text-[#DFC07D]" strokeWidth={1.6} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setActiveBranchId(branch.id)}
                    className={`btn-press inline-flex min-h-[48px] items-center rounded-lg border px-5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-[#0F4C45]/30 bg-[#DCEAE5] text-[#0F4C45]'
                        : 'border-[#151F1D]/15 bg-white text-[#151F1D] hover:border-[#B88B3B]'
                    }`}
                  >
                    {isActive ? 'Active branch' : 'Set active'}
                  </button>
                </div>
              </div>
            </motion.article>
          );
        })}
      </section>
    </div>
  );
}
