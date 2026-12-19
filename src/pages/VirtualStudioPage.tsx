import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Ban,
  Camera,
  Check,
  Download,
  Eye,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
  ScanFace,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  SKIN_TONES,
  STUDIO_COLORS,
  STUDIO_CUTS,
  type StudioGender,
} from '../data/virtualStyles';
import {
  DEFAULT_HAIR_ADJUST,
  analyzeUploadedPhoto,
  loadAndNormalizePhoto,
  renderPhotoTryOn,
  type HairTransformAdjust,
  type PhotoAnalysisResult,
  type TryOnLayerMode,
} from '../controllers/visionTryOnController';
import { MEDIA } from '../lib/media';
import { useSalon } from '../store/SalonContext';
import { ActivePersonBar } from '../components/layout/ActivePersonBar';
import { AnimatedNumber } from '../components/motion/AnimatedNumber';
import { formatINR } from '../lib/utils';

type StudioTab = 'photo' | 'avatar';

interface ErrorBoundaryState {
  hasError: boolean;
}

class StudioErrorBoundary extends Component<{ children: ReactNode; onReset: () => void }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };
  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-10 max-w-md rounded-2xl border border-[#B88B3B]/35 bg-white p-6 text-center">
          <h2 className="font-display text-xl font-medium text-[#151F1D]">Preview reset needed</h2>
          <p className="mt-2 text-xs text-[#485451]">
            Something unexpected happened while adjusting the photo. Tap below to reload the Studio cleanly.
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              this.props.onReset();
            }}
            className="mt-4 inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#0F4C45] px-5 text-xs font-medium text-white"
          >
            Reset Studio
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function VirtualStudioPage() {
  const navigate = useNavigate();
  const { activePerson, addItemToPerson, showToast } = useSalon();

  const [tab, setTab] = useState<StudioTab>('photo');
  const [gender, setGender] = useState<StudioGender>('Men');
  // Both default to null ("None") so NOTHING is applied until the visitor chooses!
  const [selectedCutIdx, setSelectedCutIdx] = useState<number | null>(null);
  const [selectedColorIdx, setSelectedColorIdx] = useState<number | null>(null);
  const [skinTone, setSkinTone] = useState(SKIN_TONES[1].hex);

  // Zero-API photo try-on state
  const [sourceCanvas, setSourceCanvas] = useState<HTMLCanvasElement | null>(null);
  const [analysis, setAnalysis] = useState<PhotoAnalysisResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);
  const [showGuides, setShowGuides] = useState(false);
  const [showAdjust, setShowAdjust] = useState(false);
  const [colorIntensity, setColorIntensity] = useState(0.84);
  const [adjust, setAdjust] = useState<HairTransformAdjust>(DEFAULT_HAIR_ADJUST);
  const [hdModalOpen, setHdModalOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const outputCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCacheRef = useRef<Record<string, HTMLImageElement>>({});
  const [overlayReadyTick, setOverlayReadyTick] = useState(0);

  // Multi-pointer safe state (supports 1-finger drag + 2-finger pinch resize, zero null-ref crashes!)
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const gestureRef = useRef<{
    mode: 'drag' | 'pinch';
    startX: number;
    startY: number;
    baseOX: number;
    baseOY: number;
    startDist: number;
    baseScale: number;
  } | null>(null);

  const availableColors = useMemo(
    () => STUDIO_COLORS[gender].filter((c) => c.price > 0),
    [gender]
  );

  const cut = selectedCutIdx !== null ? STUDIO_CUTS[gender][selectedCutIdx] ?? null : null;
  const color = selectedColorIdx !== null ? availableColors[selectedColorIdx] ?? null : null;

  const totalPrice = (cut?.price ?? 0) + (color?.price ?? 0);
  const totalMin = (cut?.durationMin ?? 0) + (color && color.price > 0 ? 35 : 0);

  // Automatically infer layerMode from whether style and/or color are selected
  const effectiveLayerMode: TryOnLayerMode = useMemo(() => {
    if (cut && color) return 'both';
    if (cut && !color) return 'style-only';
    return 'color-only';
  }, [cut, color]);

  const recommendedIds = useMemo(
    () => new Set(analysis?.faceShape?.recommendedCutIds[gender] ?? []),
    [analysis, gender]
  );

  // Preload active gender transparent hairpiece WebPs in background
  useEffect(() => {
    STUDIO_CUTS[gender].forEach((c) => {
      if (overlayCacheRef.current[c.id]) return;
      const img = new Image();
      img.onload = () => {
        overlayCacheRef.current[c.id] = img;
        setOverlayReadyTick((t) => t + 1);
      };
      img.src = c.overlayUrl;
    });
  }, [gender]);

  // Show uploaded photo immediately while MediaPipe models are still initializing
  useEffect(() => {
    if (tab !== 'photo' || !sourceCanvas || !outputCanvasRef.current || analysis) return;
    const c = outputCanvasRef.current;
    if (c.width !== sourceCanvas.width || c.height !== sourceCanvas.height) {
      c.width = sourceCanvas.width;
      c.height = sourceCanvas.height;
    }
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(sourceCanvas, 0, 0);
    }
  }, [tab, sourceCanvas, analysis]);

  // Re-render photo canvas cleanly on any change
  useEffect(() => {
    if (tab !== 'photo' || !sourceCanvas || !analysis || !outputCanvasRef.current) return;
    const overlayImg = cut ? overlayCacheRef.current[cut.id] ?? null : null;
    const fallbackCut = STUDIO_CUTS[gender][0];

    try {
      renderPhotoTryOn({
        outputCanvas: outputCanvasRef.current,
        sourceCanvas,
        analysis,
        gender,
        layerMode: effectiveLayerMode,
        selectedCut: cut ?? fallbackCut,
        overlayImg: cut ? overlayImg : null,
        colorHex: color?.hex ?? '#1F1B18',
        highlightHex: color?.highlight ?? '#47403B',
        hasColorSelected: color !== null,
        colorIntensity,
        adjust,
        showOriginal: showOriginal || (!cut && !color),
        showGuides,
      });
    } catch {
      const ctx = outputCanvasRef.current.getContext('2d');
      ctx?.drawImage(sourceCanvas, 0, 0);
    }
  }, [
    tab,
    sourceCanvas,
    analysis,
    gender,
    effectiveLayerMode,
    cut,
    color,
    colorIntensity,
    adjust,
    showOriginal,
    showGuides,
    overlayReadyTick,
  ]);

  const clearPhoto = useCallback(() => {
    pointersRef.current.clear();
    gestureRef.current = null;
    setSourceCanvas(null);
    setAnalysis(null);
    setPhotoError(null);
    setShowOriginal(false);
    setShowGuides(false);
    setShowAdjust(false);
    setAdjust(DEFAULT_HAIR_ADJUST);
    setStatusMsg('');
  }, []);

  const processPhoto = useCallback(
    async (source: File | string, hintGender?: StudioGender) => {
      if (hintGender) {
        setGender(hintGender);
        setSelectedCutIdx(null);
        setSelectedColorIdx(null);
      }
      pointersRef.current.clear();
      gestureRef.current = null;
      setTab('photo');
      setAnalyzing(true);
      setPhotoError(null);
      setAnalysis(null);
      setShowOriginal(false);
      setAdjust(DEFAULT_HAIR_ADJUST);
      setStatusMsg('Preparing photo locally on your device…');

      try {
        const maxSide = window.innerWidth < 640 ? 680 : 860;
        const normalized = await loadAndNormalizePhoto(source, maxSide);
        setSourceCanvas(normalized);
        const res = await analyzeUploadedPhoto(normalized, setStatusMsg);
        setAnalysis(res);
        setStatusMsg('');
        if (res.faceShape) {
          showToast(`Detected ${res.faceShape.shape} face shape`);
        } else if (res.warning) {
          showToast('Photo ready — pick a style or colour below');
        }
      } catch (err) {
        setPhotoError(err instanceof Error ? err.message : 'Could not load this image.');
        setStatusMsg('');
      } finally {
        setAnalyzing(false);
      }
    },
    [showToast]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processPhoto(file);
    e.target.value = '';
  };

  const switchGender = (g: StudioGender) => {
    setGender(g);
    setSelectedCutIdx(null);
    setSelectedColorIdx(null);
    setAdjust(DEFAULT_HAIR_ADJUST);
  };

  const handleToggleCut = (idx: number) => {
    setSelectedCutIdx((prev) => (prev === idx ? null : idx));
    setShowOriginal(false);
  };

  const handleToggleColor = (idx: number) => {
    setSelectedColorIdx((prev) => (prev === idx ? null : idx));
    setShowOriginal(false);
  };

  const handleLock = (goBook: boolean) => {
    if (!cut && !color) {
      showToast('Select a hairstyle or colour first');
      return;
    }
    const labelParts = [
      cut ? cut.name : null,
      color ? color.name : null,
    ].filter(Boolean);
    addItemToPerson({
      kind: 'virtual-style',
      refId: `studio-${gender}-${cut?.id ?? 'none'}-${color?.id ?? 'none'}`,
      name: `${gender}: ${labelParts.join(' + ')}`,
      unitPrice: totalPrice,
      eligibleForDiscount: true,
      durationMin: totalMin || 20,
      meta: tab === 'photo' && sourceCanvas ? 'On-device Photo Studio' : 'Style Studio look',
    });
    if (goBook) navigate('/reservations');
  };

  const handleDownload = () => {
    const canvas = outputCanvasRef.current;
    if (!canvas) return;
    try {
      const link = document.createElement('a');
      link.download = `aniq-${cut?.id ?? 'natural'}-${color?.id ?? 'nocolor'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('Preview downloaded');
    } catch {
      showToast('Could not export this photo');
    }
  };

  // Safe multi-pointer drag & pinch-to-resize (reads local snapshot values, never touches nullable refs inside setState updater!)
  const canDragOverlay = tab === 'photo' && sourceCanvas !== null && cut !== null && !showOriginal;

  const getPointerDist = () => {
    const pts = Array.from(pointersRef.current.values());
    if (pts.length < 2) return 0;
    return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  };

  const onCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canDragOverlay) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // safe noop on browsers without capture support
    }
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      gestureRef.current = {
        mode: 'drag',
        startX: e.clientX,
        startY: e.clientY,
        baseOX: adjust.offsetX,
        baseOY: adjust.offsetY,
        startDist: 0,
        baseScale: adjust.scale,
      };
    } else if (pointersRef.current.size === 2) {
      gestureRef.current = {
        mode: 'pinch',
        startX: 0,
        startY: 0,
        baseOX: adjust.offsetX,
        baseOY: adjust.offsetY,
        startDist: Math.max(20, getPointerDist()),
        baseScale: adjust.scale,
      };
    }
  };

  const onCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const g = gestureRef.current;
    const canvas = outputCanvasRef.current;
    if (!g || !canvas || !pointersRef.current.has(e.pointerId)) return;

    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (g.mode === 'drag' && pointersRef.current.size === 1) {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nextOX = clamp(g.baseOX + (e.clientX - g.startX) / rect.width, -0.35, 0.35);
      const nextOY = clamp(g.baseOY + (e.clientY - g.startY) / rect.height, -0.35, 0.35);
      setAdjust((prev) => ({ ...prev, offsetX: nextOX, offsetY: nextOY }));
    } else if (g.mode === 'pinch' && pointersRef.current.size >= 2) {
      const dist = getPointerDist();
      if (dist <= 0 || g.startDist <= 0) return;
      const nextScale = clamp(g.baseScale * (dist / g.startDist), 0.6, 1.6);
      setAdjust((prev) => ({ ...prev, scale: nextScale }));
    }
  };

  const endPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointersRef.current.delete(e.pointerId);
    try {
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // safe noop
    }
    if (pointersRef.current.size === 0) {
      gestureRef.current = null;
    } else if (pointersRef.current.size === 1) {
      const remaining = Array.from(pointersRef.current.values())[0];
      gestureRef.current = {
        mode: 'drag',
        startX: remaining.x,
        startY: remaining.y,
        baseOX: adjust.offsetX,
        baseOY: adjust.offsetY,
        startDist: 0,
        baseScale: adjust.scale,
      };
    }
  };

  const renderQuickAvatar = (sizePx: number) => (
    <div
      className="relative mx-auto flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#B88B3B]/40 bg-[#FAF8F4] shadow-inner"
      style={{ width: sizePx, height: sizePx }}
    >
      <svg width={sizePx * 0.88} height={sizePx * 0.88} viewBox="0 0 200 200" aria-hidden="true">
        <rect x="86" y="148" width="28" height="24" rx="10" fill={skinTone} />
        <ellipse cx="100" cy="110" rx="42" ry="50" fill={skinTone} />
        <path d="M74 96 Q82 91 90 96" stroke="#231F1D" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M110 96 Q118 91 126 96" stroke="#231F1D" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <circle cx="82" cy="106" r="3.8" fill="#231F1D" />
        <circle cx="118" cy="106" r="3.8" fill="#231F1D" />
        <path d="M88 134 Q100 141 112 134" stroke="#8C4E42" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <rect x="60" y="162" width="80" height="44" rx="22" fill="#0F4C45" />
      </svg>
      {cut && (
        <img
          src={cut.overlayUrl}
          alt={cut.name}
          className="pointer-events-none absolute object-contain transition-transform duration-200"
          style={
            gender === 'Men'
              ? {
                  width: `${sizePx * 0.56}px`,
                  top: `${cut.id === 'm-perm' ? sizePx * 0.04 : sizePx * 0.09}px`,
                }
              : {
                  width: `${sizePx * 0.84}px`,
                  top: `${sizePx * 0.06}px`,
                }
          }
        />
      )}
      {color && (
        <span
          className="absolute bottom-3 right-3 h-5 w-5 rounded-full border-2 border-white shadow-sm"
          style={{ background: `linear-gradient(135deg, ${color.highlight}, ${color.hex})` }}
          title={color.name}
        />
      )}
    </div>
  );

  return (
    <StudioErrorBoundary
      onReset={() => {
        clearPhoto();
        setSelectedCutIdx(null);
        setSelectedColorIdx(null);
      }}
    >
      <div className="min-h-screen w-full overflow-x-clip bg-[#FAF8F4] pb-24">
        {/* On mobile Studio ONLY, person bar scrolls cleanly under the header for maximum preview/options space */}
        <ActivePersonBar className="static lg:sticky" />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Compact Header */}
        <section className="mx-auto max-w-7xl px-3.5 pb-4 pt-5 sm:px-6 lg:px-8 lg:pb-6 lg:pt-9">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-medium text-[#825E1E] lg:text-sm">
                On-device hair try-on · Photo never leaves your phone
              </p>
              <h1 className="mt-1 font-display text-[1.85rem] font-medium leading-[1.1] text-[#151F1D] sm:text-4xl lg:text-[3.3rem]">
                Aniq Style Studio
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl border border-[#151F1D]/10 bg-white p-1">
                {[
                  { id: 'photo' as const, label: 'Try on My Photo' },
                  { id: 'avatar' as const, label: 'Quick Avatar' },
                ].map((t) => {
                  const active = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTab(t.id)}
                      className={`relative whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                        active ? 'text-white' : 'text-[#485451] hover:text-[#151F1D]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="studio-mode-pill"
                          className="absolute inset-0 rounded-lg bg-[#0F4C45]"
                          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        />
                      )}
                      <span className="relative">{t.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setHdModalOpen(true)}
                className="btn-press inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#B88B3B]/45 bg-white px-3 text-xs font-medium text-[#825E1E] hover:bg-[#F2EFE9]"
              >
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.6} />
                AI HD Info
              </button>
            </div>
          </div>
        </section>

        {/* Mobile-only Gender Switcher sits OUTSIDE the sticky card so it scrolls away natively at 120fps (zero lag!) */}
        <div className="mx-auto mb-3 flex max-w-7xl items-center justify-between gap-2 px-3.5 sm:px-6 lg:hidden">
          <div className="inline-flex rounded-full bg-[#F2EFE9] p-1">
            {(['Men', 'Women'] as StudioGender[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => switchGender(g)}
                className={`rounded-full px-5 py-1.5 text-xs font-medium transition-colors ${
                  gender === g ? 'bg-[#0F4C45] text-white' : 'text-[#485451] hover:text-[#151F1D]'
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
            className="font-mono text-xl font-medium text-[#0F4C45]"
          />
        </div>

        {/* Main Studio Workspace — Constant-size sticky preview on mobile (zero layout bounce/jank!) */}
        <section className="mx-auto grid max-w-7xl items-start gap-5 px-3.5 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
          {/* LEFT / TOP: PINNED PREVIEW — zero height animation on scroll = silky native sticky */}
          <div className="sticky top-[62px] z-20 min-w-0 rounded-2xl border border-[#B88B3B]/30 bg-white/98 p-2.5 shadow-[0_18px_38px_-26px_rgba(10,53,48,0.34)] backdrop-blur-md sm:p-3.5 lg:top-[146px] lg:col-span-5 lg:rounded-3xl lg:border-[#151F1D]/8 lg:bg-white lg:p-6 lg:shadow-[0_20px_50px_-32px_rgba(10,53,48,0.22)]">
            {/* Desktop-only Gender Switcher inside sticky card */}
            <div className="mb-4 hidden items-center justify-between gap-2 lg:flex">
              <div className="inline-flex rounded-full bg-[#F2EFE9] p-1">
                {(['Men', 'Women'] as StudioGender[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => switchGender(g)}
                    className={`rounded-full px-5 py-1.5 text-xs font-medium transition-colors ${
                      gender === g ? 'bg-[#0F4C45] text-white' : 'text-[#485451] hover:text-[#151F1D]'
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
                className="font-mono text-xl font-medium text-[#0F4C45] lg:hidden"
              />
            </div>

            {tab === 'photo' ? (
              !sourceCanvas ? (
                <div className="flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-[#B88B3B]/60 bg-[#FAF8F4] px-4 py-4 text-center lg:aspect-square lg:px-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F4C45] text-[#DFC07D] lg:h-14 lg:w-14 lg:rounded-2xl">
                    <Camera className="h-5 w-5 lg:h-6 lg:w-6" strokeWidth={1.6} />
                  </div>
                  <h2 className="mt-2 font-display text-lg font-medium text-[#151F1D] lg:mt-4 lg:text-2xl">
                    Upload your photo
                  </h2>
                  <p className="mt-0.5 hidden max-w-xs text-xs leading-relaxed text-[#66706D] lg:mt-1.5 lg:block">
                    Auto-detects face shape, angle &amp; natural hair inside your browser (₹0 API cost).
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn-press mt-2.5 inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg bg-[#0F4C45] px-5 text-xs font-medium text-white hover:bg-[#0A3530] lg:mt-5 lg:min-h-[46px] lg:px-6 lg:text-sm"
                  >
                    <Upload className="h-3.5 w-3.5 text-[#DFC07D] lg:h-4 lg:w-4" strokeWidth={1.7} />
                    Choose photo
                  </button>

                  <div className="mt-2.5 flex flex-wrap justify-center gap-2 lg:mt-5">
                    <button
                      type="button"
                      onClick={() => processPhoto(MEDIA.spaceMen, 'Men')}
                      className="rounded-full border border-[#151F1D]/12 bg-white px-3.5 py-1.5 text-xs font-medium text-[#0F4C45] hover:border-[#B88B3B]"
                    >
                      Try Men’s demo
                    </button>
                    <button
                      type="button"
                      onClick={() => processPhoto(MEDIA.spaceWomen, 'Women')}
                      className="rounded-full border border-[#151F1D]/12 bg-white px-3.5 py-1.5 text-xs font-medium text-[#0F4C45] hover:border-[#B88B3B]"
                    >
                      Try Women’s demo
                    </button>
                  </div>
                  {photoError && (
                    <p className="mt-3 text-xs font-medium text-[#B42318]">{photoError}</p>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5 lg:space-y-3">
                  {/* Constant-height Square Photo Stage — silky smooth native sticky scrolling on mobile */}
                  <div className="relative mx-auto flex aspect-square w-full max-w-[208px] items-center justify-center overflow-hidden rounded-2xl border border-[#B88B3B]/45 bg-[#151A19] sm:max-w-[240px] lg:max-w-[440px]">
                    <canvas
                      ref={outputCanvasRef}
                      onPointerDown={onCanvasPointerDown}
                      onPointerMove={onCanvasPointerMove}
                      onPointerUp={endPointer}
                      onPointerCancel={endPointer}
                      className={`block max-h-full max-w-full select-none ${
                        canDragOverlay ? 'cursor-grab touch-none active:cursor-grabbing' : ''
                      }`}
                    />
                    {analyzing && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#082724]/78 px-4 text-center text-white backdrop-blur-xs">
                        <Loader2 className="h-6 w-6 animate-spin text-[#DFC07D]" />
                        <p className="mt-2.5 text-xs">{statusMsg || 'Analyzing…'}</p>
                      </div>
                    )}
                    {showOriginal && !analyzing && (
                      <span className="absolute left-3 top-3 rounded-full bg-black/75 px-2.5 py-0.5 font-mono text-[11px] text-white">
                        Original
                      </span>
                    )}
                    {!analyzing && !cut && !color && (
                      <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/65 px-3 py-1 text-[11px] text-white backdrop-blur-xs">
                        Select a hairstyle or colour below
                      </span>
                    )}
                    {!analyzing && canDragOverlay && (
                      <span className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] text-[#DFC07D] backdrop-blur-xs">
                        Drag / pinch to fit
                      </span>
                    )}
                  </div>

                  {/* Clean 1-row scrollable toolbar on mobile (no height jump); wraps neatly on desktop */}
                  <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 lg:flex-wrap lg:overflow-visible lg:pb-0">
                    <button
                      type="button"
                      onClick={() => setShowOriginal((v) => !v)}
                      className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors lg:h-9 ${
                        showOriginal
                          ? 'border-[#0F4C45] bg-[#0F4C45] text-white'
                          : 'border-[#151F1D]/12 bg-[#FAF8F4] text-[#151F1D]'
                      }`}
                    >
                      <Eye className="h-3.5 w-3.5" strokeWidth={1.6} />
                      {showOriginal ? 'Styled' : 'Original'}
                    </button>

                    {cut && (
                      <div className="inline-flex h-8 shrink-0 items-center overflow-hidden rounded-lg border border-[#151F1D]/12 bg-[#FAF8F4] lg:h-9">
                        <button
                          type="button"
                          onClick={() => setAdjust((p) => ({ ...p, scale: clamp(p.scale - 0.06, 0.6, 1.6) }))}
                          aria-label="Shrink hairstyle"
                          className="flex h-full w-8 items-center justify-center text-[#151F1D] hover:bg-[#DCEAE5]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-1.5 font-mono text-[11px] text-[#485451] tabular-nums">
                          {Math.round(adjust.scale * 100)}%
                        </span>
                        <button
                          type="button"
                          onClick={() => setAdjust((p) => ({ ...p, scale: clamp(p.scale + 0.06, 0.6, 1.6) }))}
                          aria-label="Enlarge hairstyle"
                          className="flex h-full w-8 items-center justify-center text-[#151F1D] hover:bg-[#DCEAE5]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowAdjust((v) => !v)}
                      className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium lg:h-9 ${
                        showAdjust
                          ? 'border-[#0F4C45] bg-[#DCEAE5] text-[#0F4C45]'
                          : 'border-[#151F1D]/12 bg-[#FAF8F4] text-[#151F1D]'
                      }`}
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.6} />
                      Adjust
                    </button>

                    {analysis?.faceAnchor && (
                      <button
                        type="button"
                        onClick={() => setShowGuides((v) => !v)}
                        className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium lg:h-9 ${
                          showGuides
                            ? 'border-[#B88B3B] bg-[#DCEAE5] text-[#0F4C45]'
                            : 'border-[#151F1D]/12 bg-[#FAF8F4] text-[#151F1D]'
                        }`}
                      >
                        <ScanFace className="h-3.5 w-3.5" strokeWidth={1.6} />
                        Guide
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleDownload}
                      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[#151F1D]/12 bg-[#FAF8F4] px-3 text-xs font-medium text-[#151F1D] lg:h-9"
                    >
                      <Download className="h-3.5 w-3.5" strokeWidth={1.6} />
                      Save
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[#151F1D]/12 bg-white px-3 text-xs font-medium text-[#0F4C45] lg:h-9"
                    >
                      <Upload className="h-3.5 w-3.5" strokeWidth={1.6} />
                      New
                    </button>

                    <button
                      type="button"
                      onClick={clearPhoto}
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-[#B42318]/25 bg-white px-2.5 text-xs font-medium text-[#B42318] hover:bg-[#FDECEC] lg:h-9"
                      aria-label="Remove photo"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                      Remove
                    </button>
                  </div>

                  {/* Fine-Tune Sliders Drawer */}
                  <AnimatePresence initial={false}>
                    {showAdjust && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden rounded-xl border border-[#151F1D]/10 bg-[#FAF8F4] p-3.5 text-xs"
                      >
                        <div className="mb-2.5 flex items-center justify-between">
                          <span className="font-medium text-[#151F1D]">Fine-tune fit &amp; colour</span>
                          <button
                            type="button"
                            onClick={() => {
                              setAdjust(DEFAULT_HAIR_ADJUST);
                              setColorIntensity(0.84);
                            }}
                            className="inline-flex items-center gap-1 text-[#0F4C45] hover:underline"
                          >
                            <RotateCcw className="h-3.5 w-3.5" /> Reset
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                          <label className="block">
                            <span className="text-[11px] text-[#66706D]">Size ({Math.round(adjust.scale * 100)}%)</span>
                            <input
                              type="range"
                              min="0.6"
                              max="1.6"
                              step="0.02"
                              value={adjust.scale}
                              onChange={(e) => setAdjust((p) => ({ ...p, scale: parseFloat(e.target.value) }))}
                              className="mt-1 w-full accent-[#0F4C45]"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] text-[#66706D]">Tilt ({adjust.rotationDeg}°)</span>
                            <input
                              type="range"
                              min="-25"
                              max="25"
                              step="1"
                              value={adjust.rotationDeg}
                              onChange={(e) => setAdjust((p) => ({ ...p, rotationDeg: parseInt(e.target.value, 10) }))}
                              className="mt-1 w-full accent-[#0F4C45]"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] text-[#66706D]">Hair opacity ({Math.round(adjust.opacity * 100)}%)</span>
                            <input
                              type="range"
                              min="0.4"
                              max="1"
                              step="0.02"
                              value={adjust.opacity}
                              onChange={(e) => setAdjust((p) => ({ ...p, opacity: parseFloat(e.target.value) }))}
                              className="mt-1 w-full accent-[#0F4C45]"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] text-[#66706D]">Colour ({Math.round(colorIntensity * 100)}%)</span>
                            <input
                              type="range"
                              min="0.2"
                              max="1"
                              step="0.02"
                              value={colorIntensity}
                              onChange={(e) => setColorIntensity(parseFloat(e.target.value))}
                              className="mt-1 w-full accent-[#0F4C45]"
                            />
                          </label>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Face Shape Badge — desktop inside sticky card; mobile scrolls smoothly above Hairstyle */}
                  {analysis?.faceShape && (
                    <div className="hidden rounded-xl border border-[#B88B3B]/30 bg-[#DCEAE5]/45 px-3.5 py-2.5 text-xs text-[#0A3530] lg:block">
                      <p className="font-medium">
                        Face shape: <span className="text-[#825E1E]">{analysis.faceShape.shape}</span>
                        {analysis.hairCoveragePct > 0 && (
                          <span className="ml-2 font-mono text-[10px] opacity-75">
                            Hair mask {analysis.hairCoveragePct}%
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-[#485451]">
                        {analysis.faceShape.tip}
                      </p>
                    </div>
                  )}
                  {analysis?.warning && !analysis.faceShape && (
                    <p className="hidden rounded-lg bg-[#FAF4E8] px-3 py-2 text-[11px] text-[#825E1E] lg:block">
                      {analysis.warning}
                    </p>
                  )}
                </div>
              )
            ) : (
              /* QUICK AVATAR TAB — constant smooth height inside mobile sticky card */
              <div className="py-2 text-center lg:py-4">
                <div className="sm:hidden">{renderQuickAvatar(168)}</div>
                <div className="hidden sm:block">{renderQuickAvatar(260)}</div>
                <div className="mt-3 flex items-center justify-center gap-2.5 lg:mt-5">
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
              </div>
            )}

            {/* Desktop Price Summary & Lock Actions */}
            <div className="mt-5 hidden space-y-2 border-t border-[#151F1D]/8 pt-4 text-xs lg:block">
              <div className="flex justify-between text-[#485451]">
                <span>Hairstyle</span>
                <span className="font-medium text-[#151F1D]">{cut ? cut.name : 'None'}</span>
              </div>
              <div className="flex justify-between text-[#485451]">
                <span>Hair colour</span>
                <span className="font-medium text-[#151F1D]">{color ? color.name : 'None'}</span>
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
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={!cut && !color}
                  onClick={() => handleLock(false)}
                  className="btn-press flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-[#0F4C45]/30 bg-[#FAF8F4] px-3 text-xs font-medium text-[#0F4C45] hover:bg-[#DCEAE5] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Save for {activePerson.label}
                </button>
                <button
                  type="button"
                  disabled={!cut && !color}
                  onClick={() => handleLock(true)}
                  className="btn-press flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#0F4C45] px-3 text-xs font-medium text-white hover:bg-[#0A3530] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Lock &amp; book →
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT / BELOW: ONLY 2 CLEAN SECTIONS — 1. HAIRSTYLE & 2. HAIR COLOUR (with None!) */}
          <div className="min-w-0 space-y-4 lg:col-span-7 lg:space-y-6">
            {/* Mobile-only Face Shape Badge scrolls naturally right beneath the pinned preview (zero sticky reflow!) */}
            {tab === 'photo' && sourceCanvas && analysis?.faceShape && (
              <div className="rounded-xl border border-[#B88B3B]/30 bg-[#DCEAE5]/45 px-3.5 py-2.5 text-xs text-[#0A3530] lg:hidden">
                <p className="font-medium">
                  Face shape: <span className="text-[#825E1E]">{analysis.faceShape.shape}</span>
                  {analysis.hairCoveragePct > 0 && (
                    <span className="ml-2 font-mono text-[10px] opacity-75">
                      Hair mask {analysis.hairCoveragePct}%
                    </span>
                  )}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#485451]">
                  {analysis.faceShape.tip}
                </p>
              </div>
            )}
            {tab === 'photo' && sourceCanvas && analysis?.warning && !analysis.faceShape && (
              <p className="rounded-lg bg-[#FAF4E8] px-3 py-2 text-[11px] text-[#825E1E] lg:hidden">
                {analysis.warning}
              </p>
            )}
            {/* 1. HAIRSTYLE */}
            <div className="rounded-2xl border border-[#151F1D]/8 bg-white p-4 sm:p-6 lg:rounded-3xl lg:p-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-lg font-medium text-[#151F1D] lg:text-2xl">
                  1. Hairstyle
                </h2>
                <span className="text-[11px] text-[#66706D]">
                  Tap again or choose None to keep your hair
                </span>
              </div>

              <div className="mt-3.5 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:mt-5 lg:gap-3">
                {/* Explicit NONE option */}
                <button
                  type="button"
                  onClick={() => setSelectedCutIdx(null)}
                  className={`card-lift flex flex-col items-center rounded-xl border p-2 text-center transition-colors lg:rounded-2xl lg:p-3 ${
                    selectedCutIdx === null
                      ? 'border-[#B88B3B] bg-[#DCEAE5]/45'
                      : 'border-[#151F1D]/10 bg-[#FAF8F4] hover:border-[#B88B3B]/60'
                  }`}
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-lg border border-dashed border-[#151F1D]/20 bg-white text-[#66706D] lg:h-[72px] lg:w-[72px] lg:rounded-xl">
                    <Ban className="h-5 w-5" strokeWidth={1.6} />
                  </span>
                  <span className="mt-1.5 text-[11px] font-medium leading-tight text-[#151F1D] lg:mt-2 lg:text-xs">
                    None
                  </span>
                  <span className="mt-0.5 font-mono text-[10px] text-[#66706D] tabular-nums lg:text-[11px]">
                    ₹0
                  </span>
                </button>

                {STUDIO_CUTS[gender].map((c, i) => {
                  const active = i === selectedCutIdx;
                  const recommended = recommendedIds.has(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleToggleCut(i)}
                      className={`card-lift relative flex flex-col items-center rounded-xl border p-2 text-center transition-colors lg:rounded-2xl lg:p-3 ${
                        active
                          ? 'border-[#B88B3B] bg-[#DCEAE5]/45'
                          : 'border-[#151F1D]/10 bg-[#FAF8F4] hover:border-[#B88B3B]/60'
                      }`}
                    >
                      {recommended && (
                        <span
                          className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#B88B3B]"
                          title={`Recommended for ${analysis?.faceShape?.shape} face`}
                        />
                      )}
                      <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-lg border border-[#151F1D]/8 bg-white p-1 lg:h-[72px] lg:w-[72px] lg:rounded-xl">
                        <img
                          src={c.overlayUrl}
                          alt={c.name}
                          className="h-full w-full object-contain"
                        />
                      </span>
                      <span className="mt-1.5 text-[11px] font-medium leading-tight text-[#151F1D] lg:mt-2 lg:text-xs">
                        {c.shortName}
                      </span>
                      <span className="mt-0.5 font-mono text-[10px] text-[#825E1E] tabular-nums lg:text-[11px]">
                        {formatINR(c.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
              {analysis?.faceShape && (
                <p className="mt-3 text-[11px] text-[#66706D]">
                  Gold dot marks styles tailored to your <strong className="text-[#151F1D]">{analysis.faceShape.shape}</strong> face shape.
                </p>
              )}
            </div>

            {/* 2. HAIR COLOUR */}
            <div className="rounded-2xl border border-[#151F1D]/8 bg-white p-4 sm:p-6 lg:rounded-3xl lg:p-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-lg font-medium text-[#151F1D] lg:text-2xl">
                  2. Hair colour
                </h2>
                <span className="text-[11px] text-[#66706D]">
                  Tap again or choose None for natural shade
                </span>
              </div>

              <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:mt-5 lg:gap-3">
                {/* Explicit NONE option */}
                <button
                  type="button"
                  onClick={() => setSelectedColorIdx(null)}
                  className={`card-lift flex flex-col items-center rounded-xl border p-2.5 text-center transition-colors lg:rounded-2xl lg:p-4 ${
                    selectedColorIdx === null
                      ? 'border-[#B88B3B] bg-[#DCEAE5]/45'
                      : 'border-[#151F1D]/10 bg-[#FAF8F4] hover:border-[#B88B3B]/60'
                  }`}
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-dashed border-[#151F1D]/25 bg-white text-[#66706D] lg:h-11 lg:w-11">
                    <Ban className="h-4 w-4" strokeWidth={1.7} />
                  </span>
                  <span className="mt-1.5 text-[11px] font-medium leading-tight text-[#151F1D] lg:mt-2.5 lg:text-xs">
                    None
                  </span>
                  <span className="mt-0.5 text-[10px] text-[#66706D]">No colour</span>
                  <span className="mt-0.5 font-mono text-[10px] text-[#66706D] tabular-nums lg:text-[11px]">
                    ₹0
                  </span>
                </button>

                {availableColors.map((col, i) => {
                  const active = i === selectedColorIdx;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => handleToggleColor(i)}
                      className={`card-lift flex flex-col items-center rounded-xl border p-2.5 text-center transition-colors lg:rounded-2xl lg:p-4 ${
                        active
                          ? 'border-[#B88B3B] bg-[#DCEAE5]/45'
                          : 'border-[#151F1D]/10 bg-[#FAF8F4] hover:border-[#B88B3B]/60'
                      }`}
                    >
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white shadow-sm lg:h-11 lg:w-11"
                        style={{ background: `linear-gradient(135deg, ${col.highlight}, ${col.hex})` }}
                      >
                        {active && <Check className="h-4 w-4 text-white" strokeWidth={2.2} />}
                      </span>
                      <span className="mt-1.5 text-[11px] font-medium leading-tight text-[#151F1D] lg:mt-2.5 lg:text-xs">
                        {col.name}
                      </span>
                      <span className="mt-0.5 text-[10px] text-[#66706D]">{col.brand}</span>
                      <span className="mt-0.5 font-mono text-[10px] text-[#825E1E] tabular-nums lg:text-[11px]">
                        {col.price === 0 ? 'Free' : `+${formatINR(col.price)}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile Booking Bar */}
            <div className="rounded-2xl border border-[#B88B3B]/30 bg-white p-4 lg:hidden">
              <div className="mb-3 flex items-baseline justify-between text-sm">
                <span className="text-xs text-[#485451]">
                  {cut ? cut.shortName : 'No cut'} · {color ? color.name : 'No colour'}
                </span>
                <span className="font-mono text-lg font-medium text-[#0F4C45] tabular-nums">
                  {formatINR(totalPrice)}
                </span>
              </div>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  disabled={!cut && !color}
                  onClick={() => handleLock(false)}
                  className="btn-press flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-[#0F4C45]/30 bg-[#FAF8F4] px-3 text-xs font-medium text-[#0F4C45] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Save for {activePerson.label}
                </button>
                <button
                  type="button"
                  disabled={!cut && !color}
                  onClick={() => handleLock(true)}
                  className="btn-press flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-[#0F4C45] px-3 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Lock &amp; book →
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* AI HD Upgrade Info Modal */}
        <AnimatePresence>
          {hdModalOpen && (
            <div className="fixed inset-0 z-[65] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setHdModalOpen(false)}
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
                  onClick={() => setHdModalOpen(false)}
                  aria-label="Close modal"
                  className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F2EFE9] text-[#151F1D]"
                >
                  <X className="h-4 w-4" strokeWidth={1.6} />
                </button>
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F4C45] text-[#DFC07D]">
                  <Sparkles className="h-5 w-5" strokeWidth={1.6} />
                </div>
                <h3 className="mt-4 font-display text-2xl font-medium">How Photo Try-On works</h3>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#485451]">
                  <li>
                    <strong className="text-[#151F1D]">Active now (₹0 API cost):</strong> MediaPipe detects your face shape, contour, and natural hair mask directly in your phone browser—then recolours your hair and aligns realistic studio hairpieces locally.
                  </li>
                  <li>
                    <strong className="text-[#151F1D]">Optional AI HD Upgrade:</strong> In the full launch, one final click can invoke a cloud model (~₹0.20–₹3.60/render, capped per phone) for full photorealistic hair replacement.
                  </li>
                </ul>
                <button
                  type="button"
                  onClick={() => setHdModalOpen(false)}
                  className="mt-5 flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#0F4C45] text-sm font-medium text-white"
                >
                  Got it
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </StudioErrorBoundary>
  );
}
