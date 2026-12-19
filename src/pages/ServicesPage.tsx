import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Crown,
  Droplets,
  Feather,
  Hand,
  Palette,
  PenTool,
  Plus,
  Scissors,
  Search,
  Sparkles,
  Sun,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { SERVICES } from '../data/catalog';
import { filterCatalogHierarchy, getServiceGender, getServicePillar } from '../controllers/catalogController';
import { useSalon } from '../store/SalonContext';
import { ActivePersonBar } from '../components/layout/ActivePersonBar';
import {
  ArchLotus3DIcon,
  CrownPass3DIcon,
  Scissors3DIcon,
  SpaDrop3DIcon,
  TattooPen3DIcon,
} from '../components/icons3d/SalonIcons3D';
import { formatINR } from '../lib/utils';
import type { GenderScope, ServicePillar } from '../types/models';

const PILLAR_TABS: { id: 'all' | ServicePillar; label: string }[] = [
  { id: 'all', label: 'All services' },
  { id: 'hair', label: 'Hair' },
  { id: 'spa', label: 'Spa' },
  { id: 'tattoo', label: 'Tattoo & piercing' },
];

function renderPillarIcon(id: 'all' | ServicePillar, size: number, animate = false, delaySeconds = 0) {
  switch (id) {
    case 'hair':
      return <Scissors3DIcon size={size} animate={animate} delaySeconds={delaySeconds} />;
    case 'spa':
      return <SpaDrop3DIcon size={size} animate={animate} delaySeconds={delaySeconds} />;
    case 'tattoo':
      return <TattooPen3DIcon size={size} animate={animate} delaySeconds={delaySeconds} />;
    default:
      return <ArchLotus3DIcon size={size} animate={animate} delaySeconds={delaySeconds} />;
  }
}

const GENDER_TABS: { id: GenderScope; label: string }[] = [
  { id: 'all', label: 'Both / All' },
  { id: 'men', label: 'Men' },
  { id: 'women', label: 'Women' },
];

function renderGenderGlyph(id: GenderScope) {
  if (id === 'men') {
    return (
      <svg viewBox="0 0 18 18" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="7.5" cy="10.5" r="4.5" />
        <path d="M11 7 L15 3 M11.5 3 H15 V6.5" />
      </svg>
    );
  }
  if (id === 'women') {
    return (
      <svg viewBox="0 0 18 18" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="9" cy="6.5" r="4.5" />
        <path d="M9 11 V16 M6.5 13.7 H11.5" />
      </svg>
    );
  }
  return <Users className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />;
}

function renderCategoryIcon(cat: string) {
  const k = cat.toLowerCase();
  if (k === 'all') return <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />;
  if (/cut|hair|trim|beard|shave|straight|keratin|perm/.test(k))
    return <Scissors className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />;
  if (/colou?r|highlight|tint|henna|mehndi/.test(k))
    return <Palette className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />;
  if (/facial|glow|cleanup|clean up|bleach|skin/.test(k))
    return <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />;
  if (/de-?tan|detan|tan/.test(k))
    return <Sun className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />;
  if (/spa|massage|oil|therapy|wash|steam/.test(k))
    return <Droplets className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />;
  if (/wax|thread|brow/.test(k))
    return <Feather className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />;
  if (/mani|pedi|nail/.test(k))
    return <Hand className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />;
  if (/tattoo|pierc|ink/.test(k))
    return <PenTool className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />;
  if (/bridal|groom|makeup|saree/.test(k))
    return <Crown className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />;
  return <Tag className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} aria-hidden="true" />;
}

export function ServicesPage() {
  const [params, setParams] = useSearchParams();
  const initialPillar = (params.get('pillar') as 'all' | ServicePillar | null) ?? 'all';
  const initialGender = (params.get('gender') as GenderScope | null) ?? 'all';
  const initialUseCase = params.get('useCase');

  const [pillar, setPillar] = useState<'all' | ServicePillar>(initialPillar);
  const [gender, setGender] = useState<GenderScope>(initialGender);
  const [category, setCategory] = useState<string>('all');
  const [useCase, setUseCase] = useState<string | null>(initialUseCase);
  const [query, setQuery] = useState('');

  const { activeBranch, activePerson, toggleItemForPerson, totalItemsCount } = useSalon();

  // Compute available inner categories for the active Pillar + Gender combo
  const innerCategories = useMemo(() => {
    const scopeItems = filterCatalogHierarchy({
      items: SERVICES,
      pillar,
      gender,
      category: 'all',
      useCase,
      query: '',
    });
    return ['all', ...Array.from(new Set(scopeItems.map((i) => i.category)))];
  }, [pillar, gender, useCase]);

  const filtered = useMemo(
    () =>
      filterCatalogHierarchy({
        items: SERVICES,
        pillar,
        gender,
        category,
        useCase,
        query,
      }),
    [pillar, gender, category, useCase, query]
  );

  const syncUrl = (nextPillar: 'all' | ServicePillar, nextGender: GenderScope, nextUseCase: string | null) => {
    const np = new URLSearchParams(params);
    np.set('pillar', nextPillar);
    np.set('gender', nextGender);
    if (nextUseCase) np.set('useCase', nextUseCase);
    else np.delete('useCase');
    setParams(np, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] pb-24">
      <ActivePersonBar />

      <section className="mx-auto max-w-7xl px-3.5 pb-4 pt-5 sm:px-6 lg:px-8 lg:pb-6 lg:pt-10">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#825E1E] lg:text-sm">
              {activeBranch.name} rate card · 5% off online
            </p>
            <h1 className="mt-1 font-display text-[1.9rem] font-medium leading-[1.1] text-[#151F1D] sm:text-4xl lg:text-[3.4rem]">
              Services &amp; menu
            </h1>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#66706D]" strokeWidth={1.6} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search fade, keratin, O3+, tattoo…"
              aria-label="Search services"
              className="h-11 w-full rounded-xl border border-[#151F1D]/12 bg-white pl-10 pr-9 text-base text-[#151F1D] placeholder:text-[#66706D] sm:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#66706D]"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            )}
          </div>
        </div>

        {/* 3-Tier Hierarchical Filter Box (Compact horizontal scroll on mobile) */}
        <div className="mt-5 space-y-3 rounded-2xl border border-[#151F1D]/8 bg-white p-3.5 shadow-sm lg:mt-7 lg:space-y-4 lg:p-5">
          {/* Tier 1: Main Service Pillar */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto lg:gap-2">
            <span className="mr-0.5 shrink-0 text-[11px] font-medium text-[#66706D] lg:mr-1 lg:text-xs">1.</span>
            {PILLAR_TABS.map((t) => {
              const active = pillar === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setPillar(t.id);
                    setCategory('all');
                    setUseCase(null);
                    syncUrl(t.id, gender, null);
                  }}
                  className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors lg:gap-2 lg:px-3.5 lg:py-2 lg:text-sm ${
                    active ? 'text-white' : 'bg-[#F2EFE9] text-[#485451] hover:text-[#151F1D]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="menu-pillar-pill"
                      className="absolute inset-0 rounded-xl bg-[#0F4C45]"
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    />
                  )}
                  <span className="relative">{renderPillarIcon(t.id, 24)}</span>
                  <span className="relative">{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tier 2: Gender */}
          <div className="flex flex-wrap items-center gap-2 border-t border-[#151F1D]/6 pt-4">
            <span className="mr-1 text-xs font-medium text-[#66706D]">2. For:</span>
            {GENDER_TABS.map((g) => {
              const active = gender === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    setGender(g.id);
                    setCategory('all');
                    syncUrl(pillar, g.id, useCase);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border border-[#B88B3B]/60 bg-[#DCEAE5] text-[#0F4C45]'
                      : 'border border-[#151F1D]/10 bg-[#FAF8F4] text-[#485451] hover:border-[#B88B3B]/40'
                  }`}
                >
                  <span className={active ? 'text-[#0F4C45]' : 'text-[#825E1E]'}>
                    {renderGenderGlyph(g.id)}
                  </span>
                  {g.label}
                </button>
              );
            })}
            {useCase && (
              <button
                type="button"
                onClick={() => {
                  setUseCase(null);
                  syncUrl(pillar, gender, null);
                }}
                className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#FAF4E8] px-3 py-1 text-xs font-medium text-[#825E1E]"
              >
                Occasion: {useCase.replace('-', ' ')} <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Tier 3: Inner Categories dynamically scoped by Pillar + Gender */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-t border-[#151F1D]/6 pt-4">
            <span className="shrink-0 text-xs font-medium text-[#66706D]">3. Category:</span>
            {innerCategories.map((c) => {
              const active = category === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#DFC07D] text-[#181A1A]'
                      : 'border border-[#151F1D]/10 bg-white text-[#485451] hover:bg-[#F2EFE9]'
                  }`}
                >
                  <span className={active ? 'text-[#181A1A]' : 'text-[#825E1E]'}>
                    {renderCategoryIcon(c)}
                  </span>
                  {c === 'all' ? 'All categories' : c}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Boxed Service Cards Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center justify-between text-xs text-[#66706D]">
          <span>
            Showing <strong className="font-medium text-[#151F1D] tabular-nums">{filtered.length}</strong> services
          </span>
          <span>Multiple services &amp; packages can be added for {activePerson.label}</span>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#151F1D]/10 bg-white px-6 py-16 text-center">
            <p className="font-display text-2xl text-[#151F1D]">No services match that filter</p>
            <button
              type="button"
              onClick={() => {
                setPillar('all');
                setGender('all');
                setCategory('all');
                setUseCase(null);
                setQuery('');
                syncUrl('all', 'all', null);
              }}
              className="mt-4 inline-flex h-10 items-center rounded-lg bg-[#0F4C45] px-4 text-sm font-medium text-white"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((service) => {
              const added = activePerson.items.some((i) => i.refId === service.id);
              const gLabel = getServiceGender(service);
              const sPillar = getServicePillar(service);
              const isBridal = /bridal|groom|pre-wedding/i.test(`${service.category} ${service.name}`);
              return (
                <article
                  key={service.id}
                  className={`card-lift flex flex-col rounded-2xl border bg-white p-5 ${
                    added ? 'border-[#0F4C45] ring-1 ring-[#0F4C45]/15' : 'border-[#151F1D]/8'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      {isBridal ? (
                        <CrownPass3DIcon size={36} />
                      ) : (
                        renderPillarIcon(sPillar, 36)
                      )}
                      <div className="min-w-0">
                        <span className="block truncate text-[11px] font-medium text-[#825E1E]">
                          {gLabel === 'unisex' ? 'Unisex' : gLabel === 'men' ? 'Men' : 'Women'} · {service.category}
                        </span>
                        <h2 className="mt-0.5 font-display text-lg font-medium leading-snug text-[#151F1D] sm:text-xl">
                          {service.name}
                        </h2>
                      </div>
                    </div>
                    {service.brand ? (
                      <span className="shrink-0 rounded bg-[#F2EFE9] px-2 py-0.5 text-[10px] text-[#485451]">
                        {service.brand}
                      </span>
                    ) : (
                      <span className="shrink-0 font-mono text-[11px] text-[#66706D] tabular-nums">
                        {service.durationMin}m
                      </span>
                    )}
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#485451]">
                    {service.description}
                  </p>
                  {service.priceNote && (
                    <p className="mt-1 text-[11px] text-[#66706D]">{service.priceNote}</p>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#151F1D]/6 pt-4">
                    <span className="font-mono text-xl font-medium text-[#151F1D] tabular-nums">
                      {formatINR(service.price)}
                      {service.isQuoteOnly ? '+' : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        toggleItemForPerson({
                          kind: 'service',
                          refId: service.id,
                          name: service.name,
                          unitPrice: service.price,
                          eligibleForDiscount: true,
                          durationMin: service.durationMin,
                          meta: service.brand,
                        })
                      }
                      className={`btn-press inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-4 text-xs font-medium transition-colors ${
                        added
                          ? 'bg-[#DFC07D] text-[#181A1A]'
                          : 'bg-[#0F4C45] text-white hover:bg-[#0A3530]'
                      }`}
                    >
                      {added ? (
                        <>
                          <Check className="h-3.5 w-3.5" strokeWidth={2} />
                          Added
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" strokeWidth={1.7} />
                          Add
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {totalItemsCount > 0 && (
          <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#0F4C45] p-6 text-white sm:flex-row sm:items-center">
            <div>
              <p className="text-xs text-[#DFC07D]">Ready for checkout</p>
              <p className="mt-0.5 font-display text-xl font-medium">
                {totalItemsCount} item{totalItemsCount > 1 ? 's' : ''} added across your guests
              </p>
            </div>
            <Link
              to="/reservations"
              className="btn-press inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#DFC07D] px-5 text-sm font-medium text-[#181A1A] hover:bg-[#F0DFB6]"
            >
              Go to reservations <ArrowRight className="h-4 w-4" strokeWidth={1.6} />
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
