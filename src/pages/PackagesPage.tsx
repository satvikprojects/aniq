import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Check, Plus } from 'lucide-react';
import { COMBOS } from '../data/combos';
import { MEMBERSHIP_PASSES } from '../data/campaignsAndUses';
import { useSalon } from '../store/SalonContext';
import { ActivePersonBar } from '../components/layout/ActivePersonBar';
import { formatINR } from '../lib/utils';

type TabKey = 'all' | 'men' | 'women' | 'bridal' | 'passes';

const TABS: { id: TabKey; label: string }[] = [
  { id: 'all', label: 'All packages' },
  { id: 'men', label: 'Men’s combos (10)' },
  { id: 'women', label: 'Women’s combos (10)' },
  { id: 'bridal', label: 'Bridal suites' },
  { id: 'passes', label: '3 & 6 month passes' },
];

export function PackagesPage() {
  const [params, setParams] = useSearchParams();
  const initialTab = (params.get('tab') as TabKey | null) ?? 'all';
  const [tab, setTab] = useState<TabKey>(initialTab);
  const { activeBranch, activePerson, toggleItemForPerson } = useSalon();

  const changeTab = (next: TabKey) => {
    setTab(next);
    const np = new URLSearchParams(params);
    np.set('tab', next);
    setParams(np, { replace: true });
  };

  const combosToShow = tab === 'all' ? COMBOS : COMBOS.filter((c) => c.world === tab);

  return (
    <div className="min-h-screen bg-[#FAF8F4] pb-24">
      <ActivePersonBar />

      <section className="mx-auto max-w-7xl px-3.5 pb-5 pt-5 sm:px-6 lg:px-8 lg:pb-8 lg:pt-10">
        <p className="text-xs font-medium text-[#825E1E] lg:text-sm">{activeBranch.name} · Value packages</p>
        <h1 className="mt-1 font-display text-[1.9rem] font-medium leading-[1.1] text-[#151F1D] sm:text-4xl lg:text-[3.4rem]">
          Combos, bridal &amp; passes
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#485451]">
          Add multiple combos, bridal suites, or prepaid passes for {activePerson.label} alongside individual services.
        </p>

        <div className="no-scrollbar mt-7 flex gap-2 overflow-x-auto pb-1">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => changeTab(t.id)}
                className={`relative shrink-0 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                  active ? 'text-white' : 'border border-[#151F1D]/10 bg-white text-[#485451] hover:text-[#151F1D]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="packages-tab-pill"
                    className="absolute inset-0 rounded-lg bg-[#0F4C45]"
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  />
                )}
                <span className="relative">{t.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {tab === 'passes' ? (
          <div className="grid gap-6 md:grid-cols-2">
            {MEMBERSHIP_PASSES.map((pass) => {
              const added = activePerson.items.some((i) => i.refId === pass.id);
              return (
                <article
                  key={pass.id}
                  className={`flex flex-col rounded-2xl border p-7 ${
                    pass.featured
                      ? 'border-[#B88B3B]/55 bg-[#0A3530] text-[#FAF8F4]'
                      : 'border-[#151F1D]/10 bg-white text-[#151F1D]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={pass.featured ? 'text-[#DFC07D]' : 'text-[#825E1E]'}>
                      {pass.audience === 'men' ? 'Men’s Club' : 'Women’s Wallet'} · {pass.durationLabel}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[11px] font-medium ${
                        pass.featured ? 'bg-[#DFC07D]/18 text-[#DFC07D]' : 'bg-[#DCEAE5] text-[#0F4C45]'
                      }`}
                    >
                      {pass.tag}
                    </span>
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-medium">{pass.name}</h2>
                  <div className="mt-3 flex items-baseline gap-3">
                    <span className="font-mono text-3xl font-medium tabular-nums">{formatINR(pass.price)}</span>
                    <span className={`text-xs ${pass.featured ? 'text-[#DCEAE5]' : 'text-[#66706D]'}`}>{pass.valueLabel}</span>
                  </div>
                  <ul className="mt-5 space-y-2 text-sm">
                    {pass.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2.5">
                        <Check className={`mt-0.5 h-4 w-4 shrink-0 ${pass.featured ? 'text-[#DFC07D]' : 'text-[#0F4C45]'}`} strokeWidth={1.8} />
                        <span className={pass.featured ? 'text-[#FAF8F4]/92' : 'text-[#485451]'}>{perk}</span>
                      </li>
                    ))}
                  </ul>
                  <p className={`mt-5 text-xs ${pass.featured ? 'text-[#CFCBC3]' : 'text-[#66706D]'}`}>{pass.ruleNote}</p>
                  <button
                    type="button"
                    onClick={() =>
                      toggleItemForPerson({
                        kind: 'pass',
                        refId: pass.id,
                        name: `${pass.name} (${pass.durationLabel})`,
                        unitPrice: pass.price,
                        eligibleForDiscount: false,
                        durationMin: 15,
                        meta: 'Activate at desk',
                      })
                    }
                    className={`btn-press mt-6 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors ${
                      added
                        ? 'bg-[#DFC07D] text-[#181A1A]'
                        : pass.featured
                        ? 'bg-[#DFC07D] text-[#181A1A] hover:bg-[#F0DFB6]'
                        : 'bg-[#0F4C45] text-white hover:bg-[#0A3530]'
                    }`}
                  >
                    {added ? <Check className="h-4 w-4" strokeWidth={2} /> : <Plus className="h-4 w-4" strokeWidth={1.6} />}
                    {added ? `Added for ${activePerson.label}` : `Reserve pass for ${activePerson.label}`}
                  </button>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {combosToShow.map((combo) => {
              const saved = combo.originalPrice ? combo.originalPrice - combo.offerPrice : 0;
              const added = activePerson.items.some((i) => i.refId === combo.id);
              return (
                <article
                  key={combo.id}
                  className={`card-lift flex flex-col rounded-2xl border bg-white p-6 ${
                    added ? 'border-[#0F4C45] ring-1 ring-[#0F4C45]/15' : 'border-[#151F1D]/8'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-[#825E1E]">
                      {combo.world === 'bridal' ? 'Bridal' : combo.world === 'men' ? 'Men' : 'Women'} · {combo.code}
                    </span>
                    {saved > 0 ? (
                      <span className="rounded-md bg-[#DCEAE5] px-2 py-0.5 font-mono text-[11px] font-medium text-[#0F4C45] tabular-nums">
                        Save {formatINR(saved)}
                      </span>
                    ) : (
                      <span className="font-mono text-[11px] text-[#66706D]">{combo.durationMin}m</span>
                    )}
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-medium text-[#151F1D]">{combo.title}</h2>
                  <p className="mt-1 text-xs text-[#66706D]">{combo.subtitle}</p>
                  <ul className="mt-4 space-y-1.5 border-t border-[#151F1D]/8 pt-4 text-sm text-[#485451]">
                    {combo.includes.map((inc) => (
                      <li key={inc} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#B88B3B]" />
                        {inc}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-6">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-2xl font-medium text-[#151F1D] tabular-nums">
                        {formatINR(combo.offerPrice)}
                        {combo.priceMax ? ` – ${formatINR(combo.priceMax)}` : ''}
                      </span>
                      {combo.originalPrice && (
                        <span className="font-mono text-xs text-[#66706D] line-through tabular-nums">
                          {formatINR(combo.originalPrice)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        toggleItemForPerson({
                          kind: 'combo',
                          refId: combo.id,
                          name: `${combo.title} (${combo.code})`,
                          unitPrice: combo.offerPrice,
                          eligibleForDiscount: false,
                          durationMin: combo.durationMin,
                          meta: combo.priceMax ? 'Starting estimate' : 'Combo offer',
                        })
                      }
                      className={`btn-press mt-4 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg text-sm font-medium transition-colors ${
                        added
                          ? 'bg-[#DFC07D] text-[#181A1A]'
                          : 'bg-[#0F4C45] text-white hover:bg-[#0A3530]'
                      }`}
                    >
                      {added ? <Check className="h-4 w-4" strokeWidth={2} /> : <Plus className="h-4 w-4 text-[#DFC07D]" strokeWidth={1.6} />}
                      {added ? `Added for ${activePerson.label}` : `Add for ${activePerson.label}`}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
