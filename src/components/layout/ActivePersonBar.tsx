import { motion } from 'motion/react';
import { Plus, User, Users } from 'lucide-react';
import { useSalon } from '../../store/SalonContext';
import { getPersonSubtotal } from '../../controllers/pricingController';
import { cn, formatINR } from '../../lib/utils';

export function ActivePersonBar({
  className,
  variant = 'light',
}: {
  className?: string;
  variant?: 'light' | 'dark';
}) {
  const { people, activePersonId, setActivePersonId, addPerson, pricing } = useSalon();
  const isDark = variant === 'dark';

  return (
    <div
      className={cn(
        'sticky top-[58px] z-30 border-b backdrop-blur-md lg:top-[74px]',
        isDark
          ? 'border-white/10 bg-[#222625]/95 text-[#FAF8F4]'
          : 'border-[#151F1D]/8 bg-[#F2EFE9]/95 text-[#151F1D]',
        className
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-1.5 sm:px-6 lg:gap-3 lg:px-8 lg:py-2.5">
        <div className="no-scrollbar flex min-w-0 items-center gap-2 overflow-x-auto py-0.5">
          <span
            className={cn(
              'hidden shrink-0 items-center gap-1.5 pr-1 text-xs font-medium sm:inline-flex',
              isDark ? 'text-[#CFCBC3]' : 'text-[#485451]'
            )}
          >
            <Users className={cn('h-4 w-4', isDark ? 'text-[#DFC07D]' : 'text-[#825E1E]')} strokeWidth={1.6} />
            Adding for
          </span>

          {people.map((person) => {
            const active = person.id === activePersonId;
            const sub = getPersonSubtotal(person.items);
            return (
              <button
                key={person.id}
                type="button"
                onClick={() => setActivePersonId(person.id)}
                className={cn(
                  'btn-press relative inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors lg:h-10 lg:gap-2 lg:px-3 lg:text-sm',
                  active
                    ? 'text-white'
                    : isDark
                    ? 'border border-white/15 bg-[#181A1A] text-[#FAF8F4] hover:border-[#DFC07D]/55'
                    : 'border border-[#151F1D]/10 bg-white text-[#151F1D] hover:border-[#B88B3B]/60'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="active-person-pill"
                    className={cn(
                      'absolute inset-0 rounded-lg',
                      isDark ? 'bg-[#0F4C45] border border-[#DFC07D]/45' : 'bg-[#0F4C45]'
                    )}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  />
                )}
                <User
                  className={cn(
                    'relative h-3.5 w-3.5',
                    active ? 'text-[#DFC07D]' : isDark ? 'text-[#CFCBC3]' : 'text-[#66706D]'
                  )}
                  strokeWidth={1.6}
                />
                <span className="relative">{person.label}</span>
                {person.items.length > 0 && (
                  <span
                    className={cn(
                      'relative font-mono text-xs tabular-nums',
                      active ? 'text-[#DFC07D]' : isDark ? 'text-[#DFC07D]' : 'text-[#825E1E]'
                    )}
                  >
                    {person.items.length} · {formatINR(sub)}
                  </span>
                )}
              </button>
            );
          })}

          {people.length < 8 && (
            <button
              type="button"
              onClick={() => addPerson()}
              className={cn(
                'btn-press inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-dashed px-2.5 text-xs font-medium transition-colors lg:h-10 lg:px-3 lg:text-sm',
                isDark
                  ? 'border-[#DFC07D]/45 text-[#DFC07D] hover:bg-[#DFC07D]/10'
                  : 'border-[#0F4C45]/40 bg-transparent text-[#0F4C45] hover:bg-[#DCEAE5]'
              )}
            >
              <Plus className="h-4 w-4" strokeWidth={1.7} />
              <span>Add person</span>
            </button>
          )}
        </div>

        <div className={cn('hidden shrink-0 items-center gap-2 text-xs md:flex', isDark ? 'text-[#CFCBC3]' : 'text-[#485451]')}>
          {pricing.groupPercent > 0 ? (
            <span
              className={cn(
                'rounded-md px-2.5 py-1 font-medium',
                isDark ? 'bg-[#0F4C45] text-[#DFC07D]' : 'bg-[#DCEAE5] text-[#0F4C45]'
              )}
            >
              Group bonus active: +{pricing.groupPercent}% off
            </span>
          ) : (
            <span>Add a friend for +5% extra off (up to 15%)</span>
          )}
        </div>
      </div>
    </div>
  );
}
