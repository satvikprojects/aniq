import type { StudioCutOption, StudioGender } from '../data/virtualStyles';

// Pinned to installed @mediapipe/tasks-vision version in package.json
export const MEDIAPIPE_WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';

const FACE_LANDMARKER_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task';

const HAIR_SEGMENTER_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/image_segmenter/hair_segmenter/float32/latest/hair_segmenter.tflite';

/** Exact MediaPipe 36-point face oval contour */
const FACE_OVAL_INDICES = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
  397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
  172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109,
];

export type TryOnLayerMode = 'color-only' | 'style-only' | 'both';
export type FaceShapeId = 'Oval' | 'Round' | 'Square' | 'Heart' | 'Oblong';

export interface Point2D {
  x: number;
  y: number;
}

export interface FaceAnchor {
  centerX: number;
  centerY: number;
  foreheadY: number;
  chinY: number;
  faceWidth: number;
  faceHeight: number;
  tiltRad: number;
  yawRatio: number; // -0.35 (left) .. 0.35 (right)
  cheekWidth: number;
  foreheadWidth: number;
  jawWidth: number;
  leftTemple: Point2D;
  rightTemple: Point2D;
  foreheadPt: Point2D;
  ovalPoints: Point2D[];
}

export interface HairBox {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  width: number;
  height: number;
}

export interface AmbientLightSample {
  /** Normalized photo brightness around face (0.25..1.15) */
  exposure: number;
  /** Subtle RGB warmth multipliers matched to real room lighting */
  rGain: number;
  gGain: number;
  bGain: number;
}

export interface FaceShapeResult {
  shape: FaceShapeId;
  summary: string;
  tip: string;
  recommendedCutIds: Record<StudioGender, string[]>;
}

export interface HairMaskData {
  width: number;
  height: number;
  /** Soft 0..1 probability per pixel */
  confidence: Float32Array;
}

export interface PhotoAnalysisResult {
  width: number;
  height: number;
  faceAnchor: FaceAnchor | null;
  faceShape: FaceShapeResult | null;
  hairMask: HairMaskData | null;
  hairBox: HairBox | null;
  ambientLight: AmbientLightSample;
  hairCoveragePct: number;
  usedFallback: boolean;
  warning?: string;
}

export interface HairTransformAdjust {
  scale: number;
  offsetX: number;
  offsetY: number;
  rotationDeg: number;
  opacity: number;
}

export const DEFAULT_HAIR_ADJUST: HairTransformAdjust = {
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  rotationDeg: 0,
  opacity: 0.96,
};

interface VisionModels {
  faceLandmarker: import('@mediapipe/tasks-vision').FaceLandmarker | null;
  hairSegmenter: import('@mediapipe/tasks-vision').ImageSegmenter | null;
}

interface CachedPhotoBuffers {
  srcData: Uint8ClampedArray;
  cleanMaskAlpha: Uint8ClampedArray | null;
  faceExcludeCanvas: HTMLCanvasElement | null;
  scratchLayer: HTMLCanvasElement;
}

let visionPromise: Promise<VisionModels> | null = null;
const photoBufferCache = new WeakMap<HTMLCanvasElement, CachedPhotoBuffers>();
const tintedOverlayCache = new Map<string, HTMLCanvasElement>();
const MAX_OVERLAY_CACHE = 16;

function setLruOverlay(key: string, canvas: HTMLCanvasElement) {
  if (tintedOverlayCache.has(key)) {
    tintedOverlayCache.delete(key);
  } else if (tintedOverlayCache.size >= MAX_OVERLAY_CACHE) {
    const oldest = tintedOverlayCache.keys().next().value;
    if (oldest) tintedOverlayCache.delete(oldest);
  }
  tintedOverlayCache.set(key, canvas);
}

export function isLocalVisionSupported(): boolean {
  return typeof window !== 'undefined' && typeof WebAssembly !== 'undefined';
}

async function loadVisionModels(onProgress?: (msg: string) => void): Promise<VisionModels> {
  if (visionPromise) return visionPromise;

  visionPromise = (async () => {
    onProgress?.('Loading on-device vision engine (~3 MB, one-time)…');
    const vision = await import('@mediapipe/tasks-vision');
    const { FilesetResolver, FaceLandmarker, ImageSegmenter } = vision;
    const fileset = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);

    let faceLandmarker: import('@mediapipe/tasks-vision').FaceLandmarker | null = null;
    let hairSegmenter: import('@mediapipe/tasks-vision').ImageSegmenter | null = null;

    onProgress?.('Loading 478-point face shape & hairline detector…');
    try {
      faceLandmarker = await FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: FACE_LANDMARKER_MODEL_URL, delegate: 'GPU' },
        runningMode: 'IMAGE',
        numFaces: 1,
      });
    } catch {
      try {
        faceLandmarker = await FaceLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: FACE_LANDMARKER_MODEL_URL, delegate: 'CPU' },
          runningMode: 'IMAGE',
          numFaces: 1,
        });
      } catch {
        faceLandmarker = null;
      }
    }

    onProgress?.('Loading precision hair segmentation mask…');
    try {
      hairSegmenter = await ImageSegmenter.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: HAIR_SEGMENTER_MODEL_URL, delegate: 'GPU' },
        runningMode: 'IMAGE',
        outputCategoryMask: false,
        outputConfidenceMasks: true,
      });
    } catch {
      try {
        hairSegmenter = await ImageSegmenter.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: HAIR_SEGMENTER_MODEL_URL, delegate: 'CPU' },
          runningMode: 'IMAGE',
          outputCategoryMask: false,
          outputConfidenceMasks: true,
        });
      } catch {
        hairSegmenter = null;
      }
    }

    return { faceLandmarker, hairSegmenter };
  })().catch(() => {
    visionPromise = null;
    return { faceLandmarker: null, hairSegmenter: null };
  });

  return visionPromise;
}

export async function loadAndNormalizePhoto(
  source: File | string,
  maxSide = 840
): Promise<HTMLCanvasElement> {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  let objectUrl: string | null = null;

  const src =
    typeof source === 'string'
      ? source
      : ((objectUrl = URL.createObjectURL(source)), objectUrl);

  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Could not read this image. Please try another JPG/PNG photo.'));
      img.src = src;
    });
    if ('decode' in img) {
      await img.decode().catch(() => {});
    }

    const natW = img.naturalWidth || img.width;
    const natH = img.naturalHeight || img.height;
    const scale = Math.min(1, maxSide / Math.max(natW, natH));
    const w = Math.max(1, Math.round(natW * scale));
    const h = Math.max(1, Math.round(natH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('Canvas 2D unavailable on this browser.');
    ctx.drawImage(img, 0, 0, w, h);
    return canvas;
  } finally {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  }
}

function classifyFaceShape(anchor: FaceAnchor): FaceShapeResult {
  const lengthRatio = anchor.faceHeight / Math.max(anchor.cheekWidth, 1);
  const foreheadToCheek = anchor.foreheadWidth / Math.max(anchor.cheekWidth, 1);
  const jawToCheek = anchor.jawWidth / Math.max(anchor.cheekWidth, 1);

  if (lengthRatio >= 1.56) {
    return {
      shape: 'Oblong',
      summary: 'Longer vertical balance with even temples and jaw.',
      tip: 'Add side width and soft layering instead of extra height on top.',
      recommendedCutIds: {
        Men: ['m-classic', 'm-perm', 'm-keratin'],
        Women: ['w-layer', 'w-step', 'w-ucut'],
      },
    };
  }
  if (lengthRatio <= 1.24 && jawToCheek < 0.88) {
    return {
      shape: 'Round',
      summary: 'Soft curved cheeks with nearly equal width and height.',
      tip: 'Top height or long face-framing layers visually lengthen the silhouette.',
      recommendedCutIds: {
        Men: ['m-fade', 'm-classic', 'm-straight'],
        Women: ['w-layer', 'w-straight', 'w-step'],
      },
    };
  }
  if (jawToCheek >= 0.88 && foreheadToCheek >= 0.84 && lengthRatio <= 1.4) {
    return {
      shape: 'Square',
      summary: 'Defined, balanced forehead, cheekbones, and strong jawline.',
      tip: 'Textured movement and feathered ends soften crisp jaw corners.',
      recommendedCutIds: {
        Men: ['m-fade', 'm-perm', 'm-classic'],
        Women: ['w-ucut', 'w-layer', 'w-step'],
      },
    };
  }
  if (foreheadToCheek - jawToCheek >= 0.14) {
    return {
      shape: 'Heart',
      summary: 'Broader forehead and temples tapering toward a narrower chin.',
      tip: 'Balance volume around mid-face and lower lengths for effortless harmony.',
      recommendedCutIds: {
        Men: ['m-keratin', 'm-classic', 'm-perm'],
        Women: ['w-step', 'w-ucut', 'w-layer'],
      },
    };
  }
  return {
    shape: 'Oval',
    summary: 'Classic balanced proportions across forehead, cheeks, and jaw.',
    tip: 'Most cuts and lengths suit your structure — pick by daily styling effort.',
    recommendedCutIds: {
      Men: ['m-classic', 'm-fade', 'm-keratin'],
      Women: ['w-ucut', 'w-straight', 'w-layer'],
    },
  };
}

/** Builds a soft feathered inner-face exclusion mask so overlays & hair dye NEVER hit eyes/eyebrows/skin */
function buildFaceExcludeCanvas(
  w: number,
  h: number,
  anchor: FaceAnchor,
  inset = 0.94,
  dropYFrac = 0.045
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx || anchor.ovalPoints.length < 3) return c;

  const blurPx = Math.max(4, Math.round(anchor.faceWidth * 0.045));
  if ('filter' in ctx) ctx.filter = `blur(${blurPx}px)`;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();

  anchor.ovalPoints.forEach((p, idx) => {
    // Inset slightly and drop top edge slightly so natural hairline sits flush while protecting brows/eyes/cheeks
    const dx = p.x - anchor.centerX;
    const dy = p.y - anchor.centerY;
    const topFactor = dy < 0 ? 0.88 : 1.0;
    const sx = anchor.centerX + dx * inset;
    const sy = anchor.centerY + dy * inset * topFactor + anchor.faceHeight * dropYFrac;
    if (idx === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  });
  ctx.closePath();
  ctx.fill();
  ctx.filter = 'none';
  return c;
}

/** Samples average brightness & warm/cool lighting cast from face/forehead pixels */
function sampleAmbientLight(
  srcData: Uint8ClampedArray,
  w: number,
  h: number,
  anchor: FaceAnchor | null
): AmbientLightSample {
  const fallback: AmbientLightSample = { exposure: 1, rGain: 1, gGain: 1, bGain: 1 };
  const samplePoints: Point2D[] = anchor
    ? [
        { x: anchor.centerX, y: anchor.foreheadY + anchor.faceHeight * 0.16 },
        { x: anchor.centerX - anchor.faceWidth * 0.22, y: anchor.centerY + anchor.faceHeight * 0.02 },
        { x: anchor.centerX + anchor.faceWidth * 0.22, y: anchor.centerY + anchor.faceHeight * 0.02 },
      ]
    : [{ x: w * 0.5, y: h * 0.38 }];

  let rs = 0;
  let gs = 0;
  let bs = 0;
  let count = 0;
  const radius = Math.max(4, Math.round(Math.min(w, h) * 0.02));

  for (const pt of samplePoints) {
    const x0 = Math.max(0, Math.round(pt.x - radius));
    const x1 = Math.min(w - 1, Math.round(pt.x + radius));
    const y0 = Math.max(0, Math.round(pt.y - radius));
    const y1 = Math.min(h - 1, Math.round(pt.y + radius));
    for (let y = y0; y <= y1; y += 2) {
      for (let x = x0; x <= x1; x += 2) {
        const i = (y * w + x) * 4;
        rs += srcData[i];
        gs += srcData[i + 1];
        bs += srcData[i + 2];
        count++;
      }
    }
  }
  if (count === 0) return fallback;

  const avgR = rs / count;
  const avgG = gs / count;
  const avgB = bs / count;
  const lum = (0.299 * avgR + 0.587 * avgG + 0.114 * avgB) / 255;
  const meanC = Math.max(1, (avgR + avgG + avgB) / 3);

  // Subtle clamped multipliers so hairpiece gently inherits room exposure & warmth without distorting shade
  return {
    exposure: Math.max(0.76, Math.min(1.18, 0.56 + lum * 0.85)),
    rGain: Math.max(0.92, Math.min(1.09, 0.65 + (avgR / meanC) * 0.35)),
    gGain: Math.max(0.94, Math.min(1.06, 0.65 + (avgG / meanC) * 0.35)),
    bGain: Math.max(0.9, Math.min(1.08, 0.65 + (avgB / meanC) * 0.35)),
  };
}

/** Precomputes full-res feathered hair alpha mask with inner face-oval strictly excluded */
function buildProtectedHairMask(
  w: number,
  h: number,
  hairMask: HairMaskData,
  faceExcludeCanvas: HTMLCanvasElement | null
): Uint8ClampedArray {
  // Build raw mask at segmenter resolution first (fast!)
  const rawCanvas = document.createElement('canvas');
  rawCanvas.width = hairMask.width;
  rawCanvas.height = hairMask.height;
  const rctx = rawCanvas.getContext('2d');
  if (rctx) {
    const id = rctx.createImageData(hairMask.width, hairMask.height);
    for (let i = 0; i < hairMask.confidence.length; i++) {
      const o = i * 4;
      id.data[o] = 255;
      id.data[o + 1] = 255;
      id.data[o + 2] = 255;
      id.data[o + 3] = Math.round(hairMask.confidence[i] * 255);
    }
    rctx.putImageData(id, 0, 0);
  }

  // Softly upscale to target size + slight feather (faster than full-res per-pixel blur)
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const octx = out.getContext('2d', { willReadFrequently: true });
  if (!octx) return new Uint8ClampedArray(w * h);

  if ('filter' in octx) octx.filter = 'blur(1.5px)';
  octx.drawImage(rawCanvas, 0, 0, w, h);
  octx.filter = 'none';

  // Subtract protected face oval so hair dye NEVER tints eyebrows, eyes, forehead skin, or beard
  if (faceExcludeCanvas) {
    octx.globalCompositeOperation = 'destination-out';
    octx.drawImage(faceExcludeCanvas, 0, 0, w, h);
    octx.globalCompositeOperation = 'source-over';
  }

  const rgba = octx.getImageData(0, 0, w, h).data;
  const alphaOnly = new Uint8ClampedArray(w * h);
  for (let i = 0; i < alphaOnly.length; i++) {
    alphaOnly[i] = rgba[i * 4 + 3];
  }
  return alphaOnly;
}

export async function analyzeUploadedPhoto(
  sourceCanvas: HTMLCanvasElement,
  onProgress?: (msg: string) => void
): Promise<PhotoAnalysisResult> {
  const width = sourceCanvas.width;
  const height = sourceCanvas.height;
  const srcCtx = sourceCanvas.getContext('2d', { willReadFrequently: true });
  const srcData = srcCtx
    ? new Uint8ClampedArray(srcCtx.getImageData(0, 0, width, height).data)
    : new Uint8ClampedArray(width * height * 4);

  if (!isLocalVisionSupported()) {
    const scratchLayer = document.createElement('canvas');
    scratchLayer.width = width;
    scratchLayer.height = height;
    photoBufferCache.set(sourceCanvas, {
      srcData,
      cleanMaskAlpha: null,
      faceExcludeCanvas: null,
      scratchLayer,
    });
    return {
      width,
      height,
      faceAnchor: null,
      faceShape: null,
      hairMask: null,
      hairBox: null,
      ambientLight: sampleAmbientLight(srcData, width, height, null),
      hairCoveragePct: 0,
      usedFallback: true,
      warning: 'WebAssembly unavailable. Manual hairstyle drag & resize is still ready.',
    };
  }

  const { faceLandmarker, hairSegmenter } = await loadVisionModels(onProgress);
  let faceAnchor: FaceAnchor | null = null;
  let faceShape: FaceShapeResult | null = null;
  let hairMask: HairMaskData | null = null;
  let hairBox: HairBox | null = null;
  let hairCoveragePct = 0;

  if (faceLandmarker) {
    onProgress?.('Mapping facial contour, yaw & tilt…');
    try {
      const res = faceLandmarker.detect(sourceCanvas);
      const lm = res.faceLandmarks?.[0];
      if (lm && lm.length >= 455) {
        const pt = (i: number): Point2D => ({ x: lm[i].x * width, y: lm[i].y * height });
        const foreheadPt = pt(10);
        const chin = pt(152);
        const leftCheek = pt(234);
        const rightCheek = pt(454);
        const leftForehead = pt(54);
        const rightForehead = pt(284);
        const leftJaw = pt(172);
        const rightJaw = pt(397);
        const leftEye = pt(33);
        const rightEye = pt(263);
        const noseTip = pt(1);

        const dist = (a: Point2D, b: Point2D) => Math.hypot(b.x - a.x, b.y - a.y);

        const cheekWidth = dist(leftCheek, rightCheek);
        const foreheadWidth = dist(leftForehead, rightForehead);
        const jawWidth = dist(leftJaw, rightJaw);
        const faceHeight = dist(foreheadPt, chin);
        const rawTilt = Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x);
        const tiltRad = Math.max(-0.48, Math.min(0.48, rawTilt));
        const cheekMidX = (leftCheek.x + rightCheek.x) * 0.5;
        const yawRatio = Math.max(
          -0.35,
          Math.min(0.35, (noseTip.x - cheekMidX) / Math.max(cheekWidth * 0.5, 1))
        );

        faceAnchor = {
          centerX: cheekMidX,
          centerY: (foreheadPt.y + chin.y) * 0.5,
          foreheadY: foreheadPt.y,
          chinY: chin.y,
          faceWidth: cheekWidth,
          faceHeight,
          tiltRad,
          yawRatio,
          cheekWidth,
          foreheadWidth,
          jawWidth,
          leftTemple: leftForehead,
          rightTemple: rightForehead,
          foreheadPt,
          ovalPoints: FACE_OVAL_INDICES.map((idx) => pt(idx)),
        };
        faceShape = classifyFaceShape(faceAnchor);
      }
    } catch {
      // keep null fallback cleanly
    }
  }

  if (hairSegmenter) {
    onProgress?.('Detecting natural hair boundary…');
    try {
      const seg = hairSegmenter.segment(sourceCanvas);
      const masks = seg.confidenceMasks;
      const hairConf = masks && masks.length > 1 ? masks[1] : masks?.[0];
      if (hairConf) {
        const mw = hairConf.width;
        const mh = hairConf.height;
        const raw = hairConf.getAsFloat32Array();
        const confidence = new Float32Array(raw.length);
        let covered = 0;
        let minX = mw;
        let maxX = 0;
        let minY = mh;
        let maxY = 0;

        for (let i = 0; i < raw.length; i++) {
          const v = raw[i];
          const c = v < 0.26 ? 0 : Math.min(1, (v - 0.26) / 0.5);
          confidence[i] = c;
          if (c > 0.42) {
            covered++;
            const x = i % mw;
            const y = (i - x) / mw;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
        hairMask = { width: mw, height: mh, confidence };
        hairCoveragePct = Math.round((covered / raw.length) * 100);
        if (covered > raw.length * 0.015) {
          const sx = width / mw;
          const sy = height / mh;
          hairBox = {
            minX: minX * sx,
            maxX: maxX * sx,
            minY: minY * sy,
            maxY: maxY * sy,
            width: (maxX - minX) * sx,
            height: (maxY - minY) * sy,
          };
        }
      }
      if (typeof seg.close === 'function') {
        seg.close();
      }
    } catch {
      hairMask = null;
    }
  }

  const faceExcludeCanvas = faceAnchor
    ? buildFaceExcludeCanvas(width, height, faceAnchor, 0.94, 0.048)
    : null;
  const cleanMaskAlpha = hairMask
    ? buildProtectedHairMask(width, height, hairMask, faceExcludeCanvas)
    : null;

  const scratchLayer = document.createElement('canvas');
  scratchLayer.width = width;
  scratchLayer.height = height;
  photoBufferCache.set(sourceCanvas, {
    srcData,
    cleanMaskAlpha,
    faceExcludeCanvas,
    scratchLayer,
  });

  const ambientLight = sampleAmbientLight(srcData, width, height, faceAnchor);
  const usedFallback = !faceLandmarker && !hairSegmenter;
  let warning: string | undefined;
  if (usedFallback) {
    warning = 'Offline or blocked model download — manual drag, resize & rotate hairpieces still work.';
  } else if (!faceAnchor) {
    warning = 'No clear front face detected. Try a straight-on well-lit selfie, or drag the hairstyle manually.';
  }

  return {
    width,
    height,
    faceAnchor,
    faceShape,
    hairMask,
    hairBox,
    ambientLight,
    hairCoveragePct,
    usedFallback,
    warning,
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Fast cached luminance-preserving salon hair color pass using face-protected hair alpha mask */
function applyHairColorPass(
  ctx: CanvasRenderingContext2D,
  sourceCanvas: HTMLCanvasElement,
  ambientLight: AmbientLightSample,
  colorHex: string,
  highlightHex: string,
  intensity: number
) {
  const cached = photoBufferCache.get(sourceCanvas);
  if (!cached || !cached.cleanMaskAlpha || intensity <= 0.01) return;

  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  const { srcData, cleanMaskAlpha } = cached;
  const out = new ImageData(new Uint8ClampedArray(srcData), w, h);
  const d = out.data;

  const [tr, tg, tb] = hexToRgb(colorHex);
  const [hr, hg, hb] = hexToRgb(highlightHex);
  const targetLum = (0.299 * tr + 0.587 * tg + 0.114 * tb) / 255;
  const isLightShade = targetLum > 0.22;
  const exp = ambientLight.exposure;

  for (let p = 0; p < cleanMaskAlpha.length; p++) {
    const m = cleanMaskAlpha[p] / 255;
    if (m <= 0.025) continue;

    const i = p * 4;
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

    // Gentle shadow lift so salon shades read clearly on dark Indian hair without losing real strand sheen
    const lift = isLightShade
      ? Math.min(1, Math.pow(Math.max(lum, 0.06), 0.72) * 1.15)
      : Math.min(1, Math.pow(Math.max(lum, 0.04), 0.85) * 1.04);

    const hiMix = Math.min(1, Math.max(0, (lift - 0.34) * 1.48));
    const mixR = (tr * (1 - hiMix) + hr * hiMix) * ambientLight.rGain;
    const mixG = (tg * (1 - hiMix) + hg * hiMix) * ambientLight.gGain;
    const mixB = (tb * (1 - hiMix) + hb * hiMix) * ambientLight.bGain;

    const dyedR = isLightShade
      ? Math.min(255, mixR * (0.52 + lift * 0.82) * exp)
      : Math.min(255, r * 0.26 + mixR * (0.7 + lum * 0.44) * exp);
    const dyedG = isLightShade
      ? Math.min(255, mixG * (0.52 + lift * 0.82) * exp)
      : Math.min(255, g * 0.26 + mixG * (0.7 + lum * 0.44) * exp);
    const dyedB = isLightShade
      ? Math.min(255, mixB * (0.52 + lift * 0.82) * exp)
      : Math.min(255, b * 0.26 + mixB * (0.7 + lum * 0.44) * exp);

    const alpha = Math.min(0.92, m * intensity);
    d[i] = Math.round(r * (1 - alpha) + dyedR * alpha);
    d[i + 1] = Math.round(g * (1 - alpha) + dyedG * alpha);
    d[i + 2] = Math.round(b * (1 - alpha) + dyedB * alpha);
  }

  ctx.putImageData(out, 0, 0);
}

/** Tints and lighting-matches an isolated RGBA hairpiece overlay (bounded LRU cache) */
function getMatchedOverlayCanvas(
  img: HTMLImageElement,
  cacheKey: string,
  ambientLight: AmbientLightSample,
  colorHex: string,
  highlightHex: string,
  applyTint: boolean
): HTMLCanvasElement {
  const expBucket = Math.round(ambientLight.exposure * 20);
  const fullKey = `${cacheKey}|${expBucket}|${applyTint ? `${colorHex}-${highlightHex}` : 'nat'}`;
  const cached = tintedOverlayCache.get(fullKey);
  if (cached) return cached;

  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);
  const d = imageData.data;
  const [tr, tg, tb] = hexToRgb(colorHex);
  const [hr, hg, hb] = hexToRgb(highlightHex);
  const exp = ambientLight.exposure;

  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 8) continue;

    if (applyTint) {
      const lum = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
      const t = Math.min(1, Math.max(0, (lum - 0.08) / 0.52));
      d[i] = Math.min(255, Math.round((tr * (0.45 + 0.55 * (1 - t)) + hr * t * 1.12) * ambientLight.rGain * exp));
      d[i + 1] = Math.min(255, Math.round((tg * (0.45 + 0.55 * (1 - t)) + hg * t * 1.12) * ambientLight.gGain * exp));
      d[i + 2] = Math.min(255, Math.round((tb * (0.45 + 0.55 * (1 - t)) + hb * t * 1.12) * ambientLight.bGain * exp));
    } else {
      // Even natural shade inherits real room lighting warmth & brightness so overlay looks native
      d[i] = Math.min(255, Math.round(d[i] * ambientLight.rGain * exp));
      d[i + 1] = Math.min(255, Math.round(d[i + 1] * ambientLight.gGain * exp));
      d[i + 2] = Math.min(255, Math.round(d[i + 2] * ambientLight.bGain * exp));
    }
  }
  ctx.putImageData(imageData, 0, 0);
  setLruOverlay(fullKey, canvas);
  return canvas;
}

export interface RenderTryOnParams {
  outputCanvas: HTMLCanvasElement;
  sourceCanvas: HTMLCanvasElement;
  analysis: PhotoAnalysisResult;
  gender: StudioGender;
  layerMode: TryOnLayerMode;
  selectedCut: StudioCutOption;
  overlayImg: HTMLImageElement | null;
  colorHex: string;
  highlightHex: string;
  hasColorSelected: boolean;
  colorIntensity: number;
  adjust: HairTransformAdjust;
  showOriginal?: boolean;
  showGuides?: boolean;
}

export function renderPhotoTryOn({
  outputCanvas,
  sourceCanvas,
  analysis,
  gender,
  layerMode,
  selectedCut,
  overlayImg,
  colorHex,
  highlightHex,
  hasColorSelected,
  colorIntensity,
  adjust,
  showOriginal = false,
  showGuides = false,
}: RenderTryOnParams) {
  const w = sourceCanvas.width;
  const h = sourceCanvas.height;
  if (outputCanvas.width !== w || outputCanvas.height !== h) {
    outputCanvas.width = w;
    outputCanvas.height = h;
  }
  const ctx = outputCanvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(sourceCanvas, 0, 0, w, h);
  if (showOriginal) return;

  // Step 1: Recolor natural detected hair (protected by face-oval exclusion mask)
  const shouldRecolor =
    (layerMode === 'color-only' || layerMode === 'both') &&
    hasColorSelected &&
    analysis.hairMask !== null &&
    colorIntensity > 0.01;

  if (shouldRecolor) {
    applyHairColorPass(ctx, sourceCanvas, analysis.ambientLight, colorHex, highlightHex, colorIntensity);
  }

  // Step 2: Automatically anchor, light-match, shadow-root, and face-mask the hairpiece overlay
  const shouldOverlay = (layerMode === 'style-only' || layerMode === 'both') && overlayImg !== null;
  if (shouldOverlay && overlayImg) {
    const matched = getMatchedOverlayCanvas(
      overlayImg,
      selectedCut.id,
      analysis.ambientLight,
      colorHex,
      highlightHex,
      hasColorSelected
    );

    const anchor = analysis.faceAnchor;
    const isMen = gender === 'Men';
    const cached = photoBufferCache.get(sourceCanvas);

    let drawW = w * (isMen ? 0.48 : 0.72);
    let drawH = drawW * (matched.height / Math.max(matched.width, 1));
    let pivotX = w * 0.5;
    let pivotY = isMen ? h * 0.26 : h * 0.24;
    let topLeftX = -selectedCut.openingCxNorm * drawW;
    let topLeftY = -selectedCut.hairlineYNorm * drawH;
    let rotRad = 0;

    if (anchor) {
      rotRad = anchor.tiltRad;
      const openW = Math.max(isMen ? 0.55 : 0.34, selectedCut.openingWNorm);
      const openCx = selectedCut.openingCxNorm;
      const hairlineY = selectedCut.hairlineYNorm;

      // Fuse MediaPipe faceWidth with actual detected hair silhouette width (covers thick existing hair naturally)
      let widthBoost = 1;
      if (analysis.hairBox && analysis.hairBox.width > anchor.faceWidth * 1.15) {
        const expectedW = (anchor.faceWidth / openW) * selectedCut.fitScale;
        const neededW = analysis.hairBox.width * (isMen ? 1.02 : 1.04);
        if (neededW > expectedW) {
          widthBoost = Math.min(isMen ? 1.12 : 1.16, neededW / expectedW);
        }
      }

      drawW = (anchor.faceWidth / openW) * selectedCut.fitScale * widthBoost * adjust.scale;
      drawH = drawW * (matched.height / Math.max(matched.width, 1));

      // Gentle 3D yaw correction shifts hair smoothly on slightly turned selfies
      const yawShift = anchor.yawRatio * anchor.faceWidth * 0.14;
      pivotX = anchor.centerX + yawShift;
      pivotY = anchor.foreheadY + anchor.faceHeight * selectedCut.yBias;
      topLeftX = -openCx * drawW;
      topLeftY = -hairlineY * drawH;

      // Draw subtle curved forehead contact shadow so the hairline feels rooted on skin
      ctx.save();
      ctx.strokeStyle = 'rgba(26, 16, 12, 0.24)';
      ctx.lineWidth = Math.max(4, anchor.faceHeight * 0.038);
      ctx.lineCap = 'round';
      if ('filter' in ctx) ctx.filter = `blur(${Math.max(3, Math.round(anchor.faceWidth * 0.03))}px)`;
      ctx.beginPath();
      ctx.moveTo(anchor.leftTemple.x, anchor.leftTemple.y + anchor.faceHeight * 0.02);
      ctx.quadraticCurveTo(
        anchor.foreheadPt.x,
        anchor.foreheadPt.y + anchor.faceHeight * 0.01,
        anchor.rightTemple.x,
        anchor.rightTemple.y + anchor.faceHeight * 0.02
      );
      ctx.stroke();
      ctx.filter = 'none';
      ctx.restore();
    } else {
      drawW *= adjust.scale;
      drawH = drawW * (matched.height / Math.max(matched.width, 1));
      topLeftX = -selectedCut.openingCxNorm * drawW;
      topLeftY = -selectedCut.hairlineYNorm * drawH;
    }

    const finalPivotX = pivotX + adjust.offsetX * w;
    const finalPivotY = pivotY + adjust.offsetY * h;
    const finalRot = rotRad + (adjust.rotationDeg * Math.PI) / 180;

    // Reuse cached scratch layer (zero per-frame canvas allocation) & carve out exact detected face contour
    const layer = cached?.scratchLayer ?? document.createElement('canvas');
    if (layer.width !== w || layer.height !== h) {
      layer.width = w;
      layer.height = h;
    }
    const lctx = layer.getContext('2d');
    if (lctx) {
      lctx.clearRect(0, 0, w, h);
      lctx.save();
      lctx.translate(finalPivotX, finalPivotY);
      lctx.rotate(finalRot);
      lctx.globalAlpha = adjust.opacity;
      lctx.shadowColor = 'rgba(18, 12, 10, 0.24)';
      lctx.shadowBlur = Math.max(5, Math.round(w * 0.01));
      lctx.shadowOffsetY = Math.max(2, Math.round(h * 0.004));
      lctx.drawImage(matched, topLeftX, topLeftY, drawW, drawH);
      lctx.restore();

      // Carve inner face oval ONLY when user hasn't dragged the cut dramatically off-center
      if (cached?.faceExcludeCanvas && Math.abs(adjust.offsetX) < 0.12 && Math.abs(adjust.offsetY) < 0.12) {
        lctx.globalCompositeOperation = 'destination-out';
        lctx.drawImage(cached.faceExcludeCanvas, 0, 0, w, h);
        lctx.globalCompositeOperation = 'source-over';
      }

      ctx.drawImage(layer, 0, 0);
    }
  }

  // Optional 36-point real MediaPipe face contour & detected hair boundary guide
  if (showGuides && analysis.faceAnchor) {
    const a = analysis.faceAnchor;
    ctx.save();
    if (a.ovalPoints.length > 2) {
      ctx.strokeStyle = 'rgba(223, 192, 125, 0.9)';
      ctx.lineWidth = Math.max(1.5, w * 0.0025);
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      a.ovalPoints.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.closePath();
      ctx.stroke();
    }
    if (analysis.hairBox) {
      ctx.strokeStyle = 'rgba(220, 234, 229, 0.65)';
      ctx.lineWidth = 1.25;
      ctx.setLineDash([3, 4]);
      ctx.strokeRect(
        analysis.hairBox.minX,
        analysis.hairBox.minY,
        analysis.hairBox.width,
        analysis.hairBox.height
      );
    }
    ctx.restore();
  }
}
