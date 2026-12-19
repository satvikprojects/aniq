import hairMClassic from '../assets/images/studio/hair-m-classic.webp';
import hairMFade from '../assets/images/studio/hair-m-fade.webp';
import hairMPerm from '../assets/images/studio/hair-m-perm.webp';
import hairMStraight from '../assets/images/studio/hair-m-straight.webp';
import hairMKeratin from '../assets/images/studio/hair-m-keratin.webp';

import hairWStraight from '../assets/images/studio/hair-w-straight.webp';
import hairWUcut from '../assets/images/studio/hair-w-ucut.webp';
import hairWPonytail from '../assets/images/studio/hair-w-ponytail.webp';
import hairWLayer from '../assets/images/studio/hair-w-layer.webp';
import hairWStep from '../assets/images/studio/hair-w-step.webp';

export type StudioGender = 'Men' | 'Women';

export interface StudioCutOption {
  id: string;
  name: string;
  shortName: string;
  price: number;
  durationMin: number;
  overlayUrl: string;
  /** Exact measured vertical position (0..1) of forehead hairline arch inside cropped WebP */
  hairlineYNorm: number;
  /** Exact measured horizontal opening width (0..1) between inner side hair walls */
  openingWNorm: number;
  /** Exact measured horizontal center (0..1) of inner face opening */
  openingCxNorm: number;
  /** Fine calibrated scale multiplier for photorealistic temple/jaw fit */
  fitScale: number;
  /** Vertical placement tweak relative to face height */
  yBias: number;
}

export interface StudioBeardOption {
  id: string;
  name: string;
  price: number;
  durationMin: number;
  opacity: number;
  kind: 'full' | 'trim' | 'shave';
}

export interface StudioColorOption {
  id: string;
  name: string;
  brand: string;
  price: number;
  hex: string;
  highlight: string;
}

export const SKIN_TONES = [
  { id: 'fair', label: 'Fair', hex: '#F3D2B6' },
  { id: 'wheatish', label: 'Wheatish', hex: '#E4B38A' },
  { id: 'medium', label: 'Medium', hex: '#C68E64' },
  { id: 'deep', label: 'Deep', hex: '#94623E' },
];

export const STUDIO_CUTS: Record<StudioGender, StudioCutOption[]> = {
  Men: [
    {
      id: 'm-classic',
      name: 'Classic Full Hair',
      shortName: 'Classic',
      price: 169,
      durationMin: 30,
      overlayUrl: hairMClassic,
      hairlineYNorm: 0.407,
      openingWNorm: 0.705,
      openingCxNorm: 0.498,
      fitScale: 1.04,
      yBias: 0.04,
    },
    {
      id: 'm-fade',
      name: 'Short Hair / Fade',
      shortName: 'Fade',
      price: 169,
      durationMin: 30,
      overlayUrl: hairMFade,
      hairlineYNorm: 0.496,
      openingWNorm: 0.812,
      openingCxNorm: 0.497,
      fitScale: 1.08,
      yBias: 0.03,
    },
    {
      id: 'm-perm',
      name: 'Hair Perming / Curly',
      shortName: 'Curly Perm',
      price: 3999,
      durationMin: 150,
      overlayUrl: hairMPerm,
      hairlineYNorm: 0.619,
      openingWNorm: 0.709,
      openingCxNorm: 0.498,
      fitScale: 1.06,
      yBias: 0.14,
    },
    {
      id: 'm-straight',
      name: 'Hair Straightening',
      shortName: 'Straight',
      price: 3000,
      durationMin: 120,
      overlayUrl: hairMStraight,
      hairlineYNorm: 0.312,
      openingWNorm: 0.673,
      openingCxNorm: 0.5,
      fitScale: 1.02,
      yBias: 0.02,
    },
    {
      id: 'm-keratin',
      name: 'Hair Keratin',
      shortName: 'Keratin',
      price: 3000,
      durationMin: 120,
      overlayUrl: hairMKeratin,
      hairlineYNorm: 0.309,
      openingWNorm: 0.669,
      openingCxNorm: 0.499,
      fitScale: 1.03,
      yBias: 0.03,
    },
  ],
  Women: [
    {
      id: 'w-straight',
      name: 'Straight Cut',
      shortName: 'Straight',
      price: 349,
      durationMin: 25,
      overlayUrl: hairWStraight,
      hairlineYNorm: 0.138,
      openingWNorm: 0.419,
      openingCxNorm: 0.499,
      fitScale: 1.02,
      yBias: -0.02,
    },
    {
      id: 'w-ucut',
      name: 'U Cut',
      shortName: 'U Cut',
      price: 399,
      durationMin: 30,
      overlayUrl: hairWUcut,
      hairlineYNorm: 0.152,
      openingWNorm: 0.38,
      openingCxNorm: 0.515,
      fitScale: 0.98,
      yBias: -0.01,
    },
    {
      id: 'w-ponytail',
      name: 'Ponytail Styling',
      shortName: 'Ponytail',
      price: 450,
      durationMin: 30,
      overlayUrl: hairWPonytail,
      hairlineYNorm: 0.245,
      openingWNorm: 0.569,
      openingCxNorm: 0.43,
      fitScale: 1.06,
      yBias: 0.02,
    },
    {
      id: 'w-layer',
      name: 'Long Layer Cut',
      shortName: 'Long Layer',
      price: 649,
      durationMin: 45,
      overlayUrl: hairWLayer,
      hairlineYNorm: 0.125,
      openingWNorm: 0.38,
      openingCxNorm: 0.492,
      fitScale: 1.0,
      yBias: -0.02,
    },
    {
      id: 'w-step',
      name: 'Step Cut (w/ Wash)',
      shortName: 'Step Cut',
      price: 999,
      durationMin: 55,
      overlayUrl: hairWStep,
      hairlineYNorm: 0.158,
      openingWNorm: 0.388,
      openingCxNorm: 0.497,
      fitScale: 1.0,
      yBias: -0.01,
    },
  ],
};

export const STUDIO_BEARDS: StudioBeardOption[] = [
  { id: 'full', name: 'Full Beard', price: 0, durationMin: 0, opacity: 0.85, kind: 'full' },
  { id: 'trim', name: 'Trim / Sculpt', price: 100, durationMin: 15, opacity: 0.45, kind: 'trim' },
  { id: 'shave', name: 'Clean Shave', price: 100, durationMin: 15, opacity: 0, kind: 'shave' },
];

export const STUDIO_COLORS: Record<StudioGender, StudioColorOption[]> = {
  Men: [
    { id: 'm-nat', name: 'Natural (No Colour)', brand: 'Cut only', price: 0, hex: '#1F1B18', highlight: '#47403B' },
    { id: 'm-gel', name: 'Natural Black (Gel)', brand: 'Quick Gel', price: 249, hex: '#101114', highlight: '#39404A' },
    { id: 'm-burg', name: 'Streax Burgundy', brand: 'Streax', price: 349, hex: '#6E1E32', highlight: '#B3435E' },
    { id: 'm-loreal', name: 'L’Oréal Dark Brown', brand: 'L’Oréal', price: 549, hex: '#4B2D1E', highlight: '#8B593E' },
  ],
  Women: [
    { id: 'w-nat', name: 'Natural (No Colour)', brand: 'Cut only', price: 0, hex: '#231D1A', highlight: '#504540' },
    { id: 'w-glob', name: 'Global Espresso', brand: 'L’Oréal', price: 1500, hex: '#543020', highlight: '#9B6346' },
    { id: 'w-fash', name: 'Fashion Mahogany', brand: 'Custom', price: 2999, hex: '#7F312F', highlight: '#C9635B' },
    { id: 'w-hi', name: 'Caramel Highlights', brand: 'Foil Work', price: 3500, hex: '#8F6432', highlight: '#E0B26E' },
  ],
};

export const BRAND_PARTNERS: { name: string; hoverColor: string }[] = [
  { name: 'L’Oréal Professionnel', hoverColor: '#9E7324' },
  { name: 'L’Oréal Inoa', hoverColor: '#7A5416' },
  { name: 'Matrix', hoverColor: '#0F4C45' },
  { name: 'Schwarzkopf', hoverColor: '#1F2421' },
  { name: 'O3+ Professional', hoverColor: '#1D4F7A' },
  { name: 'RICA Wax', hoverColor: '#B5631E' },
  { name: 'Lotus Herbals', hoverColor: '#9E3E50' },
  { name: 'Shahnaz Husain', hoverColor: '#8C2D2D' },
  { name: 'Raaga Professional', hoverColor: '#6D2C49' },
  { name: 'Revlon', hoverColor: '#A1232B' },
  { name: 'Streax', hoverColor: '#2E5E4E' },
  { name: 'Vedic Line', hoverColor: '#5B6B2E' },
];

