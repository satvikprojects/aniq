import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, MapPin, MessageCircle, Phone, Star } from 'lucide-react';
import { useSalon } from '../store/SalonContext';
import { getBranchStudioGallery } from '../data/gallery';
import { MEDIA } from '../lib/media';
import { LightboxModal } from '../components/common/LightboxModal';
import type { GalleryZone } from '../types/models';

const ZONES: { id: 'all' | GalleryZone; label: string }[] = [
  { id: 'all', label: 'All zones (8)' },
  { id: 'exterior', label: 'Exterior' },
  { id: 'main-floor', label: 'Main floor' },
  { id: 'waiting', label: 'Waiting hall' },
  { id: 'ladies', label: 'Private ladies' },
  { id: 'spa', label: 'Spa' },
  { id: 'tattoo', label: 'Tattoo' },
  { id: 'products', label: 'Products' },
];

export function BranchDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { branches, setActiveBranchId } = useSalon();
  const [zone, setZone] = useState<'all' | GalleryZone>('all');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const branch = branches.find((b) => b.slug === slug) ?? branches[0];
  const allPhotos = useMemo(() => getBranchStudioGallery(branch.id), [branch.id]);
  const branchGallery = useMemo(
    () => (zone === 'all' ? allPhotos : allPhotos.filter((p) => p.zone === zone)),
    [allPhotos, zone]
  );

  const handleBookHere = () => {
    setActiveBranchId(branch.id);
    navigate('/reservations');
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] pb-24">
      {/* Main Building Hero */}
      <section className="relative bg-[#0A3530] text-[#FAF8F4]">
        <div className="mx-auto max-w-7xl px-4 pb-14 pt-10 sm:px-6 lg:px-8 lg:pb-20">
          <Link to="/branches" className="inline-flex items-center gap-1.5 text-sm text-[#DFC07D] hover:text-white">
            <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
            All branches
          </Link>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-sm font-medium text-[#DFC07D]">{branch.areaTag}</p>
              <h1 className="mt-2 font-display text-[clamp(2.4rem,4.6vw,3.8rem)] font-medium leading-[1.08] text-white">
                ANIQ {branch.name}
              </h1>
              <p className="mt-4 flex items-center gap-2 font-mono text-sm text-[#DFC07D] tabular-nums">
                <Star className="h-4 w-4 fill-[#DFC07D] text-[#DFC07D]" strokeWidth={1} />
                {branch.rating} ({branch.reviewCountLabel})
              </p>

              <div className="mt-6 space-y-2.5 text-sm text-[#DCEAE5]">
                <p className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#DFC07D]" strokeWidth={1.6} />
                  <span>{branch.address}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-[#DFC07D]" strokeWidth={1.6} />
                  <span>{branch.hoursLabel}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#DFC07D]" strokeWidth={1.6} />
                  <a href={`tel:${branch.phone}`} className="tabular-nums hover:text-white">
                    {branch.phoneDisplay}
                  </a>
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleBookHere}
                  className="btn-press inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#DFC07D] px-6 text-sm font-medium text-[#181A1A] hover:bg-[#F0DFB6]"
                >
                  Book at {branch.name}
                  <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
                </button>
                <a
                  href={`https://wa.me/${branch.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[#FAF8F4]/25 px-5 text-sm font-medium text-white hover:bg-white/10"
                >
                  <MessageCircle className="h-4 w-4 text-[#DFC07D]" strokeWidth={1.6} />
                  WhatsApp
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#DFC07D]/35 bg-[#181A1A] shadow-2xl">
                <img
                  src={MEDIA[branch.heroImageKey]}
                  alt={`ANIQ ${branch.name} building`}
                  className="photo-clean-frame h-full w-full object-cover"
                />
                {branch.isRepresentativePhoto && (
                  <span className="absolute bottom-4 left-4 rounded bg-black/65 px-2.5 py-1 text-[11px] text-[#FAF8F4]">
                    Representative demo visual
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full Branch Studio Gallery (Replaces standalone Gallery page!) */}
      <section className="bg-[#F2EFE9] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-medium text-[#825E1E]">Inside {branch.name}</p>
              <h2 className="mt-1.5 font-display text-3xl font-medium text-[#151F1D]">
                Branch gallery
              </h2>
            </div>
            {branch.id !== 'kothapet' && (
              <p className="text-xs text-[#66706D]">
                Demo view using shared Aniq studio interiors until branch-specific shoot uploads.
              </p>
            )}
          </div>

          <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
            {ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => {
                  setZone(z.id);
                  setLightboxIdx(null);
                }}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  zone === z.id
                    ? 'bg-[#0F4C45] text-white'
                    : 'border border-[#151F1D]/10 bg-white text-[#485451] hover:border-[#B88B3B]/60'
                }`}
              >
                {z.label}
              </button>
            ))}
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {branchGallery.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="card-lift group overflow-hidden rounded-2xl border border-[#151F1D]/8 bg-white text-left"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#181A1A]">
                  <img
                    src={MEDIA[item.imageKey]}
                    alt={item.title}
                    className="photo-clean-frame h-full w-full object-cover transition-transform duration-500"
                  />
                </div>
                <div className="p-4">
                  <p className="font-mono text-[11px] text-[#825E1E]">{item.zoneLabel}</p>
                  <p className="mt-0.5 text-sm font-medium text-[#151F1D]">{item.title}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Facilities & Capacity */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <p className="text-sm font-medium text-[#825E1E]">Facilities &amp; capacity</p>
        <h2 className="mt-1.5 font-display text-3xl font-medium text-[#151F1D]">
          Built for comfort &amp; speed
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {branch.facilities.map((fac) => (
            <div key={fac.label} className="rounded-2xl border border-[#151F1D]/8 bg-white p-6">
              <p className="font-mono text-sm font-medium text-[#825E1E]">{fac.count}</p>
              <h3 className="mt-1.5 font-display text-xl font-medium text-[#151F1D]">{fac.label}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#485451]">{fac.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Staff Roster */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[#825E1E]">Specialist team</p>
            <h2 className="mt-1.5 font-display text-3xl font-medium text-[#151F1D]">
              Artists at {branch.name}
            </h2>
          </div>
          <p className="text-xs text-[#66706D]">
            Demo role cards — live names &amp; shifts managed in owner dashboard
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {branch.staff.map((st) => (
            <div key={st.id} className="rounded-2xl border border-[#151F1D]/8 bg-white p-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#B88B3B]/40 bg-[#0F4C45] font-display text-lg font-medium text-[#DFC07D]">
                {st.initials}
              </div>
              <h3 className="mt-4 font-display text-lg font-medium text-[#151F1D]">{st.name}</h3>
              <p className="text-xs font-medium text-[#825E1E]">{st.role}</p>
              <p className="mt-2 text-xs leading-relaxed text-[#485451]">{st.specialty}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Branch Map */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-[#151F1D]/10 bg-white">
          <iframe
            title={`Map for ANIQ ${branch.name}`}
            src={branch.mapEmbedUrl}
            loading="lazy"
            className="h-[340px] w-full border-0"
          />
        </div>
      </section>

      <LightboxModal
        items={branchGallery}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChange={(next) => setLightboxIdx(next)}
      />
    </div>
  );
}
