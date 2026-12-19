export type StudioGender = 'Men' | 'Women';

export interface StudioCutOption {
  id: string;
  name: string;
  shortName: string;
  price: number;
  durationMin: number;
  path: string;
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
      path: 'M55 82 Q100 30 145 82 Q142 62 125 56 Q100 45 75 56 Q58 62 55 82 Z',
    },
    {
      id: 'm-fade',
      name: 'Short Hair / Fade',
      shortName: 'Fade',
      price: 169,
      durationMin: 30,
      path: 'M61 80 Q100 40 139 80 Q132 62 100 57 Q68 62 61 80 Z',
    },
    {
      id: 'm-perm',
      name: 'Hair Perming / Curly',
      shortName: 'Curly Perm',
      price: 3999,
      durationMin: 150,
      path: 'M52 84 C48 54 70 34 100 34 C130 34 152 54 148 84 Q138 64 120 62 Q100 48 80 62 Q62 64 52 84 Z',
    },
    {
      id: 'm-straight',
      name: 'Hair Straightening',
      shortName: 'Straight',
      price: 3000,
      durationMin: 120,
      path: 'M56 80 Q65 42 100 42 Q135 42 144 80 L138 64 Q100 52 62 64 Z',
    },
    {
      id: 'm-keratin',
      name: 'Hair Keratin',
      shortName: 'Keratin',
      price: 3000,
      durationMin: 120,
      path: 'M54 82 Q70 38 100 40 Q130 38 146 82 Q130 58 100 56 Q70 58 54 82 Z',
    },
  ],
  Women: [
    {
      id: 'w-straight',
      name: 'Straight Cut',
      shortName: 'Straight',
      price: 349,
      durationMin: 25,
      path: 'M46 156 L48 84 Q55 34 100 34 Q145 34 152 84 L154 156 L138 156 L138 92 Q130 62 100 62 Q70 62 62 92 L62 156 Z',
    },
    {
      id: 'w-ucut',
      name: 'U Cut',
      shortName: 'U Cut',
      price: 399,
      durationMin: 30,
      path: 'M48 148 Q50 84 52 78 Q60 34 100 34 Q140 34 148 78 Q150 84 152 148 Q138 164 134 146 L134 88 Q128 60 100 60 Q72 60 66 88 L66 146 Q62 164 48 148 Z',
    },
    {
      id: 'w-ponytail',
      name: 'Ponytail Styling',
      shortName: 'Ponytail',
      price: 450,
      durationMin: 30,
      path: 'M58 84 Q60 36 100 36 Q140 36 142 84 Q128 58 100 58 Q72 58 58 84 Z M142 66 Q168 62 174 102 Q178 130 162 146 Q156 122 152 104 Q148 82 138 78 Z',
    },
    {
      id: 'w-layer',
      name: 'Long Layer Cut',
      shortName: 'Long Layer',
      price: 649,
      durationMin: 45,
      path: 'M44 162 Q42 96 52 74 Q64 32 100 32 Q136 32 148 74 Q158 96 156 162 L136 150 L132 90 Q124 62 100 62 Q76 62 68 90 L64 150 Z',
    },
    {
      id: 'w-step',
      name: 'Step Cut (w/ Wash)',
      shortName: 'Step Cut',
      price: 999,
      durationMin: 55,
      path: 'M44 152 L48 122 L52 80 Q62 32 100 32 Q138 32 148 80 L152 122 L156 152 L136 142 L132 88 Q124 60 100 60 Q76 60 68 88 L64 142 Z',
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
    { id: 'm-gel', name: 'Natural Black (Gel)', brand: 'Quick Gel', price: 249, hex: '#111111', highlight: '#343638' },
    { id: 'm-burg', name: 'Streax Burgundy', brand: 'Streax', price: 349, hex: '#5D1F2D', highlight: '#8F3C4F' },
    { id: 'm-loreal', name: 'L’Oréal Natural Black', brand: 'L’Oréal', price: 549, hex: '#1A1817', highlight: '#49423E' },
  ],
  Women: [
    { id: 'w-nat', name: 'Natural (No Colour)', brand: 'Cut only', price: 0, hex: '#231D1A', highlight: '#504540' },
    { id: 'w-glob', name: 'Global Colour (S)', brand: 'L’Oréal', price: 1500, hex: '#4A2C20', highlight: '#7B4E3C' },
    { id: 'w-fash', name: 'Fashion Global (S)', brand: 'Custom', price: 2999, hex: '#7A3E36', highlight: '#B3665B' },
    { id: 'w-hi', name: 'Full Highlights (S)', brand: 'Foil Work', price: 3500, hex: '#9A7442', highlight: '#D6AE72' },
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
