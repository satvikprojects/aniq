import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, MapPin, Menu, X } from 'lucide-react';
import { useSalon } from '../../store/SalonContext';
import { LOGOS } from '../../lib/media';
import { cn, isBranchOpenNow } from '../../lib/utils';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/studio', label: 'Studio' },
  { to: '/services', label: 'Services' },
  { to: '/packages', label: 'Packages' },
  { to: '/branches', label: 'Branches' },
  { to: '/reservations', label: 'Reservations' },
];

export function Navbar() {
  const {
    branches,
    activeBranch,
    setActiveBranchId,
    totalItemsCount,
    activePassCount,
  } = useSalon();
  const [branchMenuOpen, setBranchMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setBranchMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setBranchMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const status = isBranchOpenNow(activeBranch.openHour, activeBranch.closeHour, activeBranch.closeMinute);
  const resBadge = totalItemsCount + activePassCount;

  return (
    <header
      className={cn(
        'sticky top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-200',
        scrolled
          ? 'border-b border-[#151F1D]/10 bg-[#FAF8F4]/95 backdrop-blur-md'
          : 'border-b border-[#151F1D]/6 bg-[#FAF8F4]'
      )}
    >
      <div className="mx-auto flex h-[58px] max-w-7xl items-center justify-between gap-3 px-3.5 sm:px-6 lg:h-[74px] lg:gap-4 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center focus-visible:rounded-md" aria-label="ANIQ Salon Home">
          <img
            src={LOGOS.wordmarkDark}
            alt="ANIQ Unisex Salon & Tattoos"
            className="h-9 w-auto object-contain sm:h-10 lg:h-12"
          />
        </Link>

        {/* Lean Navigation — 5 links, NO separate Book button! */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200',
                  isActive ? 'text-[#0F4C45]' : 'text-[#485451] hover:text-[#151F1D]'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {item.to === '/reservations' && resBadge > 0 && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0F4C45] px-1.5 font-mono text-[10px] font-medium text-[#DFC07D] tabular-nums">
                      {resBadge}
                    </span>
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute inset-x-4 -bottom-[2px] h-[2px] rounded-full bg-[#B88B3B]"
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          {/* Global Branch Switcher */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setBranchMenuOpen((v) => !v)}
              aria-expanded={branchMenuOpen}
              className="btn-press inline-flex h-9 items-center gap-1 rounded-lg border border-[#151F1D]/12 bg-white px-2.5 text-xs font-medium text-[#151F1D] transition-colors hover:border-[#B88B3B]/60 lg:h-10 lg:gap-1.5 lg:px-3.5 lg:text-sm"
            >
              <MapPin className="h-3.5 w-3.5 text-[#825E1E] lg:h-4 lg:w-4" strokeWidth={1.6} />
              <span className="max-w-[92px] truncate sm:max-w-none">{activeBranch.name}</span>
              <ChevronDown
                className={cn(
                  'h-3.5 w-3.5 text-[#66706D] transition-transform duration-200',
                  branchMenuOpen && 'rotate-180'
                )}
                strokeWidth={1.6}
              />
            </button>

            <AnimatePresence>
              {branchMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute right-0 mt-2 w-72 overflow-hidden rounded-xl border border-[#151F1D]/10 bg-white p-1.5 shadow-xl shadow-[#0A3530]/10"
                >
                  <p className="px-3 pb-1 pt-2 text-xs font-medium text-[#66706D]">
                    Select active branch
                  </p>
                  {branches.map((b) => {
                    const selected = b.id === activeBranch.id;
                    const st = isBranchOpenNow(b.openHour, b.closeHour, b.closeMinute);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setActiveBranchId(b.id);
                          setBranchMenuOpen(false);
                        }}
                        className={cn(
                          'flex w-full items-start justify-between gap-2 rounded-lg px-3 py-2.5 text-left transition-colors',
                          selected ? 'bg-[#DCEAE5] text-[#0F4C45]' : 'hover:bg-[#F2EFE9]'
                        )}
                      >
                        <div>
                          <div className="flex items-center gap-2 text-sm font-medium">
                            <span>{b.name}</span>
                            {b.isFlagship && (
                              <span className="rounded bg-[#B88B3B]/15 px-1.5 py-0.5 text-[11px] font-medium text-[#825E1E]">
                                Flagship
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-[#66706D]">{b.areaTag}</p>
                        </div>
                        <span
                          className={cn(
                            'mt-1 h-2 w-2 shrink-0 rounded-full',
                            st.isOpen ? 'bg-[#1F6E4A]' : 'bg-[#66706D]'
                          )}
                          title={st.label}
                        />
                      </button>
                    );
                  })}
                  <div className="mt-1 border-t border-[#151F1D]/8 px-3 py-2 text-[12px] text-[#66706D]">
                    {status.label}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#151F1D]/12 bg-white text-[#151F1D] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" strokeWidth={1.6} /> : <Menu className="h-5 w-5" strokeWidth={1.6} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Mobile navigation"
            className="border-t border-[#151F1D]/10 bg-[#FAF8F4] px-4 pb-6 pt-3 lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'flex min-h-[44px] items-center justify-between rounded-lg px-3 text-base font-medium transition-colors',
                      isActive ? 'bg-[#DCEAE5] text-[#0F4C45]' : 'text-[#151F1D] hover:bg-[#F2EFE9]'
                    )
                  }
                >
                  <span>{item.label}</span>
                  {item.to === '/reservations' && resBadge > 0 && (
                    <span className="rounded-full bg-[#0F4C45] px-2 py-0.5 font-mono text-xs text-[#DFC07D]">
                      {resBadge}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

