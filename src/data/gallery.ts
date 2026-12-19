import type { BranchId, GalleryItem } from '../types/models';

const BASE_STUDIO_ZONES: Omit<GalleryItem, 'id' | 'branchId'>[] = [
  {
    zone: 'exterior',
    zoneLabel: 'Exterior',
    title: 'Studio entrance & photo wall',
    caption: 'Branded entry flanked by greenery and our signature checkered backdrop.',
    imageKey: 'kothapetExterior',
    aspect: 'portrait',
  },
  {
    zone: 'main-floor',
    zoneLabel: 'Main floor',
    title: 'Emerald 6-chair styling floor',
    caption: 'Three front chairs and three mirror-back stations beneath brushed brass arches and warm halo rings.',
    imageKey: 'kothapetMainFront',
    aspect: 'landscape',
  },
  {
    zone: 'main-floor',
    zoneLabel: 'Main floor',
    title: 'Mirror-back styling corridor',
    caption: 'Backside three-chair line with full natural street light and Proton grooming trolleys.',
    imageKey: 'kothapetMainBack',
    aspect: 'portrait',
  },
  {
    zone: 'waiting',
    zoneLabel: 'Waiting hall',
    title: 'AC waiting lounge',
    caption: 'Soft mint-sage fluted sofa overlooking the main floor through full-height glass.',
    imageKey: 'kothapetWaiting',
    aspect: 'landscape',
  },
  {
    zone: 'ladies',
    zoneLabel: 'Private ladies',
    title: 'Enclosed private ladies parlour',
    caption: 'Gold-inlaid white wall panels, dedicated styling chair, facial/waxing bed, basin & AC.',
    imageKey: 'kothapetLadies',
    aspect: 'landscape',
  },
  {
    zone: 'spa',
    zoneLabel: 'Spa zone',
    title: 'Backwash & pedicure recliner',
    caption: 'Integrated wash basin and foot-spa tub for calm scalp therapy and pedicures.',
    imageKey: 'kothapetSpa',
    aspect: 'portrait',
  },
  {
    zone: 'tattoo',
    zoneLabel: 'Tattoo studio',
    title: 'Dedicated tattoo & steam corner',
    caption: 'Single-use sterile ink cart, padded armrest, table and steamer station.',
    imageKey: 'kothapetTattoo',
    aspect: 'portrait',
  },
  {
    zone: 'products',
    zoneLabel: 'Products',
    title: 'Verified salon backbar shelf',
    caption: 'Backlit brass cabinet stocked with genuine Lotus, L’Oréal, Matrix, Raaga & care essentials.',
    imageKey: 'kothapetProducts',
    aspect: 'portrait',
  },
];

/** For demo consistency, every branch displays the full 8-zone studio photography set. */
export function getBranchStudioGallery(branchId: BranchId): GalleryItem[] {
  return BASE_STUDIO_ZONES.map((z, idx) => ({
    ...z,
    id: `${branchId}-z-${idx}`,
    branchId,
    isRepresentative: branchId !== 'kothapet',
  }));
}

export const GALLERY_ITEMS: GalleryItem[] = getBranchStudioGallery('kothapet');
