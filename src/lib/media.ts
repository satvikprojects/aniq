import logoBwOriginal from '../assets/logos/aniq-logo-bw-original.jpeg';
import logoGoldLight from '../assets/logos/aniq-logo-gold-light.png';
import logoGoldDark from '../assets/logos/aniq-logo-gold-dark.png';
import wordmarkGoldLight from '../assets/logos/aniq-wordmark-gold-light.png';
import wordmarkGoldDark from '../assets/logos/aniq-wordmark-gold-dark.png';
import faviconGold from '../assets/logos/aniq-favicon-gold.png';

import kothapetExterior from '../assets/images/kothapet/exterior-banner.webp';
import kothapetWaiting from '../assets/images/kothapet/waiting-hall.webp';
import kothapetMainFront from '../assets/images/kothapet/main-floor-front.webp';
import kothapetMainBack from '../assets/images/kothapet/main-floor-back.webp';
import kothapetSpa from '../assets/images/kothapet/spa-area.webp';
import kothapetLadies from '../assets/images/kothapet/ladies-parlour.webp';
import kothapetTattoo from '../assets/images/kothapet/tattoo-section.webp';
import kothapetProducts from '../assets/images/kothapet/products-shelf.webp';

import vanasthalipuramBranch from '../assets/images/branches/vanasthalipuram-branch.webp';
import nalgondaBranch from '../assets/images/branches/nalgonda-branch.webp';
import bridalPrepRoom from '../assets/images/branches/bridal-prep-room.webp';

import editorialGrooming from '../assets/images/editorial/usecase-mens-grooming.webp';
import editorialBridal from '../assets/images/editorial/usecase-bridal-glow.webp';
import editorialSpa from '../assets/images/editorial/usecase-spa-ritual.webp';
import editorialTattoo from '../assets/images/editorial/usecase-tattoo-art.webp';
import spaceMen from '../assets/images/editorial/space-men-editorial.webp';
import spaceWomen from '../assets/images/editorial/space-women-editorial.webp';

export const LOGOS = {
  originalBW: logoBwOriginal,
  fullLight: logoGoldLight,
  fullDark: logoGoldDark,
  wordmarkLight: wordmarkGoldLight,
  wordmarkDark: wordmarkGoldDark,
  favicon: faviconGold,
};

export const MEDIA: Record<string, string> = {
  kothapetExterior,
  kothapetWaiting,
  kothapetMainFront,
  kothapetMainBack,
  kothapetSpa,
  kothapetLadies,
  kothapetTattoo,
  kothapetProducts,
  vanasthalipuramBranch,
  nalgondaBranch,
  bridalPrepRoom,
  editorialGrooming,
  editorialBridal,
  editorialSpa,
  editorialTattoo,
  spaceMen,
  spaceWomen,
};

export const REAL_KOTHAPET_KEYS = new Set([
  'kothapetExterior',
  'kothapetWaiting',
  'kothapetMainFront',
  'kothapetMainBack',
  'kothapetSpa',
  'kothapetLadies',
  'kothapetTattoo',
  'kothapetProducts',
]);
