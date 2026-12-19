import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { Scissors } from 'lucide-react';
import { LOGOS, MEDIA } from '../../lib/media';

const SESSION_INTRO_KEY = 'aniq_intro_seen_v1';
const LAST_RELOAD_PATH_KEY = 'aniq_last_reload_path_v1';

function detectShouldPlayIntro(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return !sessionStorage.getItem(SESSION_INTRO_KEY);
  } catch {
    return false;
  }
}

export function IntroPreloader() {
  const location = useLocation();
  const navigate = useNavigate();

  const [visible, setVisible] = useState<boolean>(() => detectShouldPlayIntro());
  const rootRef = useRef<HTMLDivElement>(null);
  const topHalfRef = useRef<HTMLDivElement>(null);
  const botHalfRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const scissorRef = useRef<HTMLDivElement>(null);
  const seamLineRef = useRef<HTMLDivElement>(null);
  const revealImgWrapRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const dockTlRef = useRef<gsap.core.Timeline | null>(null);
  const handledNavRef = useRef(false);
  const finishedRef = useRef(false);
  const initialPathRef = useRef(location.pathname);

  // Pre-decode the exact Kothapet salon photo immediately so zero flash or reload occurs at docking
  useEffect(() => {
    const img = new Image();
    img.src = MEDIA.kothapetMainFront;
    if ('decode' in img) {
      img.decode().catch(() => {});
    }
  }, []);

  // Ctrl+Shift+R / Cmd+Shift+R clears the intro flag so hard refresh lands on `/` with full intro
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'r') {
        try {
          sessionStorage.removeItem(SESSION_INTRO_KEY);
          sessionStorage.removeItem(LAST_RELOAD_PATH_KEY);
        } catch {
          // noop
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, []);

  // Soft SPA navigation resets consecutive-reload tracker
  useEffect(() => {
    if (location.pathname !== initialPathRef.current) {
      try {
        sessionStorage.removeItem(LAST_RELOAD_PATH_KEY);
      } catch {
        // noop
      }
    }
  }, [location.pathname]);

  // Exact reload / new-tab routing rules (guarded with handledNavRef against React 19 StrictMode double-invoke):
  // 1. Intro plays (new tab OR hard refresh Ctrl+Shift+R) -> ALWAYS go to `/` (landing page start)
  // 2. Normal reload (Ctrl+R / F5), 1st time on a sub-page -> STAY on that page & scroll to top
  // 3. Normal reload (Ctrl+R / F5), 2nd consecutive time on same sub-page -> go to `/` (Home start)
  useLayoutEffect(() => {
    if (handledNavRef.current) return;
    handledNavRef.current = true;

    const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    const navType = navEntries[0]?.type;

    if (visible) {
      try {
        sessionStorage.removeItem(LAST_RELOAD_PATH_KEY);
      } catch {
        // noop
      }
      if (location.pathname !== '/') {
        navigate('/', { replace: true });
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    if (navType === 'reload') {
      try {
        const lastReload = sessionStorage.getItem(LAST_RELOAD_PATH_KEY);
        if (lastReload === location.pathname && location.pathname !== '/') {
          // 2nd consecutive normal reload on the same sub-page -> Home `/`
          sessionStorage.removeItem(LAST_RELOAD_PATH_KEY);
          navigate('/', { replace: true });
        } else {
          // 1st normal reload -> stay on current page at top
          sessionStorage.setItem(LAST_RELOAD_PATH_KEY, location.pathname);
        }
      } catch {
        // noop
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const restoreScrollAndClose = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      sessionStorage.setItem(SESSION_INTRO_KEY, '1');
    } catch {
      // noop
    }
    tlRef.current?.kill();
    dockTlRef.current?.kill();
    tlRef.current = null;
    dockTlRef.current = null;
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    const heroText = document.querySelector<HTMLElement>('[data-hero-content]');
    if (heroText) gsap.set(heroText, { clearProps: 'transform,opacity,visibility' });
    setVisible(false);
  };

  useEffect(() => {
    if (!visible) return;

    // Lock both <html> and <body> scrollbars cleanly while overlay is active
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    window.scrollTo({ top: 0, behavior: 'auto' });

    // Absolute failsafe so intro can never permanently block the viewport under any circumstance
    const safetyTimer = window.setTimeout(() => {
      restoreScrollAndClose();
    }, 5500);

    // Wait until router finishes redirecting to `/` before measuring hero mirror arch
    if (location.pathname !== '/') {
      return () => {
        window.clearTimeout(safetyTimer);
        document.documentElement.style.overflow = prevHtmlOverflow;
        document.body.style.overflow = prevBodyOverflow;
      };
    }

    const root = rootRef.current;
    const topHalf = topHalfRef.current;
    const botHalf = botHalfRef.current;
    const backdrop = backdropRef.current;
    const scissor = scissorRef.current;
    const seamLine = seamLineRef.current;
    const imgWrap = revealImgWrapRef.current;
    if (!root || !topHalf || !botHalf || !backdrop || !scissor || !seamLine || !imgWrap) {
      window.clearTimeout(safetyTimer);
      restoreScrollAndClose();
      return;
    }

    const heroText = document.querySelector<HTMLElement>('[data-hero-content]');
    const isMobile = window.innerWidth < 640;

    let ctx: gsap.Context | null = null;

    try {
      ctx = gsap.context(() => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        if (heroText) gsap.set(heroText, { autoAlpha: 0, y: 14 });
        gsap.set(backdrop, { autoAlpha: 1 });
        gsap.set(topHalf, { yPercent: 0 });
        gsap.set(botHalf, { yPercent: 0 });
        gsap.set(scissor, { x: -72, autoAlpha: 0 });
        gsap.set(seamLine, { scaleX: 0, transformOrigin: 'left center', autoAlpha: 1 });
        gsap.set(imgWrap, {
          top: 0,
          left: 0,
          width: vw,
          height: vh,
          borderRadius: '0px',
          clipPath: 'inset(50% 0% 50% 0%)',
          autoAlpha: 1,
        });

        const cutDuration = isMobile ? 0.68 : 0.82;
        const partDuration = isMobile ? 0.7 : 0.82;

        const tl = gsap.timeline();
        tlRef.current = tl;

        tl.to({}, { duration: isMobile ? 0.25 : 0.32 })
          .to(scissor, { autoAlpha: 1, duration: 0.08 })
          .to(scissor, { x: vw + 72, duration: cutDuration, ease: 'power2.inOut' }, 'cut')
          .to(seamLine, { scaleX: 1, duration: cutDuration, ease: 'power2.inOut' }, 'cut')
          .to(scissor, { autoAlpha: 0, duration: 0.1 }, '>-0.06')
          .to(seamLine, { autoAlpha: 0, duration: 0.14 }, 'part')
          .to(topHalf, { yPercent: -102, duration: partDuration, ease: 'expo.inOut' }, 'part')
          .to(botHalf, { yPercent: 102, duration: partDuration, ease: 'expo.inOut' }, 'part')
          .to(
            imgWrap,
            { clipPath: 'inset(0% 0% 0% 0%)', duration: partDuration, ease: 'expo.inOut' },
            'part'
          )
          .add(() => {
            if (finishedRef.current) return;
            window.scrollTo({ top: 0, behavior: 'auto' });
            const archTarget = document.querySelector<HTMLElement>('[data-hero-arch-img]');
            const rect = archTarget?.getBoundingClientRect();

            const dock = gsap.timeline({
              onComplete: () => {
                window.clearTimeout(safetyTimer);
                restoreScrollAndClose();
              },
            });
            dockTlRef.current = dock;

            if (!rect || rect.width <= 0 || rect.height <= 0) {
              dock.to(root, { autoAlpha: 0, duration: 0.38, ease: 'power2.out' });
              return;
            }

            dock
              .to(backdrop, { autoAlpha: 0, duration: 0.62, ease: 'power2.out' }, 0)
              .to(
                imgWrap,
                {
                  top: rect.top,
                  left: rect.left,
                  width: rect.width,
                  height: rect.height,
                  borderRadius: '999px 999px 14px 14px',
                  duration: 0.85,
                  ease: 'expo.inOut',
                },
                0
              )
              .to(heroText ?? {}, { autoAlpha: 1, y: 0, duration: 0.56, ease: 'power3.out' }, 0.22)
              // Soft crossfade only after landing pixel-exact on [data-hero-arch-img]
              .to(imgWrap, { autoAlpha: 0, duration: 0.18, ease: 'power1.out' }, 0.86);
          }, '+=0.1');
      }, rootRef);
    } catch {
      window.clearTimeout(safetyTimer);
      restoreScrollAndClose();
    }

    return () => {
      window.clearTimeout(safetyTimer);
      tlRef.current?.kill();
      dockTlRef.current?.kill();
      tlRef.current = null;
      dockTlRef.current = null;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      if (heroText) gsap.set(heroText, { clearProps: 'transform,opacity,visibility' });
      ctx?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, location.pathname]);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] overflow-hidden"
      aria-label="ANIQ Studio intro animation"
    >
      <div ref={backdropRef} className="fixed inset-0 bg-[#FAF8F4]" />

      {/* Pre-decoded salon interior photo starting clipped to center line */}
      <div
        ref={revealImgWrapRef}
        className="fixed z-10 overflow-hidden bg-[#0A3530] will-change-[top,left,width,height,border-radius,clip-path,opacity]"
        style={{
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          borderRadius: '0px',
          clipPath: 'inset(50% 0% 50% 0%)',
        }}
      >
        <img
          src={MEDIA.kothapetMainFront}
          alt="ANIQ Kothapet interior"
          decoding="sync"
          fetchPriority="high"
          className="h-full w-full object-cover object-center"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: 'linear-gradient(180deg, rgba(10,53,48,0.08) 0%, rgba(16,24,22,0.44) 100%)',
          }}
        />
      </div>

      {/* Black logo curtain — top half */}
      <div
        ref={topHalfRef}
        className="fixed inset-0 z-20 flex items-center justify-center bg-[#000000] will-change-transform"
        style={{ clipPath: 'inset(0% 0% 50% 0%)' }}
      >
        <img
          src={LOGOS.originalBW}
          alt="ANIQ Unisex Beauty Saloon & Tattoos"
          className="h-[150px] w-auto object-contain sm:h-[220px] lg:h-[280px]"
        />
      </div>

      {/* Black logo curtain — bottom half */}
      <div
        ref={botHalfRef}
        className="fixed inset-0 z-20 flex items-center justify-center bg-[#000000] will-change-transform"
        style={{ clipPath: 'inset(50% 0% 0% 0%)' }}
      >
        <img
          src={LOGOS.originalBW}
          alt=""
          aria-hidden="true"
          className="h-[150px] w-auto object-contain sm:h-[220px] lg:h-[280px]"
        />
      </div>

      {/* Flexbox vertical centering prevents Tailwind translate/transform collision with GSAP */}
      <div className="pointer-events-none fixed inset-0 z-30 flex items-center">
        <div
          ref={seamLineRef}
          className="h-[2px] w-full bg-gradient-to-r from-[#DFC07D] via-[#FFF4D2] to-[#B88B3B] shadow-[0_0_14px_rgba(223,192,125,0.85)] will-change-transform"
          style={{ transform: 'scaleX(0)', transformOrigin: 'left center' }}
        />
      </div>

      <div className="pointer-events-none fixed inset-0 z-40 flex items-center">
        <div
          ref={scissorRef}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DFC07D] bg-[#0A3530] text-[#DFC07D] shadow-[0_0_20px_rgba(223,192,125,0.45)] will-change-transform sm:h-12 sm:w-12"
          style={{ opacity: 0, transform: 'translate3d(-72px, 0, 0)' }}
        >
          <Scissors className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.7} />
        </div>
      </div>

      <button
        type="button"
        onClick={restoreScrollAndClose}
        className="fixed bottom-5 right-5 z-50 rounded-full border border-white/25 bg-black/55 px-3.5 py-1.5 text-[11px] font-medium text-white/90 backdrop-blur-sm transition-colors hover:border-[#DFC07D] hover:text-[#DFC07D]"
      >
        Skip intro
      </button>
    </div>
  );
}
