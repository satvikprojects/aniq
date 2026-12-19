export type BranchId = 'kothapet' | 'vanasthalipuram' | 'nalgonda';

export type AudienceWorld = 'men' | 'women' | 'spa' | 'tattoo';

export type ServicePillar = 'hair' | 'spa' | 'tattoo';

export type GenderScope = 'all' | 'men' | 'women';

export type UseCaseId =
  | 'quick-reset'
  | 'interview'
  | 'date-night'
  | 'detan-recovery'
  | 'hair-repair'
  | 'bridal-glow'
  | 'first-ink';

export type GalleryZone =
  | 'exterior'
  | 'waiting'
  | 'main-floor'
  | 'ladies'
  | 'spa'
  | 'tattoo'
  | 'products';

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  specialty: string;
  experience: string;
  zone: AudienceWorld;
  initials: string;
  isPlaceholder?: boolean;
}

export interface BranchFacility {
  label: string;
  count: string;
  detail: string;
}

export interface BranchModel {
  id: BranchId;
  slug: BranchId;
  name: string;
  areaTag: string;
  isFlagship?: boolean;
  address: string;
  landmark: string;
  transitTip: string;
  phone: string;
  phoneDisplay: string;
  whatsapp: string;
  instagram: string;
  openHour: number;
  closeHour: number;
  closeMinute: number;
  hoursLabel: string;
  rating: number;
  reviewCountLabel: string;
  mapEmbedUrl: string;
  mapDirectionsUrl: string;
  googleReviewUrl: string;
  heroImageKey: string;
  isRepresentativePhoto?: boolean;
  facilities: BranchFacility[];
  staff: StaffMember[];
}

export interface ServiceItem {
  id: string;
  world: AudienceWorld;
  pillar?: ServicePillar;
  category: string;
  name: string;
  price: number;
  priceMax?: number;
  priceNote?: string;
  durationMin: number;
  brand?: string;
  description: string;
  useCases: UseCaseId[];
  popular?: boolean;
  isQuoteOnly?: boolean;
}

export interface ComboPackage {
  id: string;
  world: 'men' | 'women' | 'bridal';
  code: string;
  title: string;
  subtitle: string;
  includes: string[];
  offerPrice: number;
  originalPrice?: number;
  priceMax?: number;
  durationMin: number;
  useCases: UseCaseId[];
  featured?: boolean;
}

export interface MembershipPass {
  id: string;
  audience: 'men' | 'women';
  durationLabel: string;
  name: string;
  price: number;
  valueLabel: string;
  tag: string;
  perks: string[];
  ruleNote: string;
  featured?: boolean;
}

export interface CampaignOffer {
  id: string;
  title: string;
  shortLine: string;
  discountPercent: number;
  validFrom: string;
  validUntil: string;
  branches: BranchId[] | 'all';
  badge: string;
  terms: string;
}

export interface UseCaseModel {
  id: UseCaseId;
  title: string;
  shortLine: string;
  worldHint: AudienceWorld;
  startingPrice: number;
  durationHint: string;
  imageKey: string;
}

export interface GalleryItem {
  id: string;
  branchId: BranchId;
  zone: GalleryZone;
  zoneLabel: string;
  title: string;
  caption: string;
  imageKey: string;
  aspect: 'portrait' | 'landscape';
  isRepresentative?: boolean;
}

export interface BagItem {
  uid: string;
  kind: 'service' | 'combo' | 'pass' | 'virtual-style';
  refId: string;
  name: string;
  unitPrice: number;
  eligibleForDiscount: boolean;
  durationMin: number;
  meta?: string;
}

export interface BookingPerson {
  id: string;
  label: string;
  items: BagItem[];
}

export interface DiscountBreakdown {
  grossSubtotal: number;
  eligibleSubtotal: number;
  comboOrFixedSubtotal: number;
  onlineDiscount: number;
  groupDiscount: number;
  groupPercent: number;
  campaignDiscount: number;
  campaignTitle: string | null;
  peakShiftDiscount: number;
  reviewPerkDiscount: number;
  rawTotalDiscount: number;
  totalDiscount: number;
  cappedByFloor: boolean;
  taxableAmount: number;
  taxRatePercent: number;
  taxAmount: number;
  netPayable: number;
  estimatedPoints: number;
  totalDurationMin: number;
}

export interface SavedReservation {
  passId: string;
  status: 'Confirmed' | 'Cancelled';
  branchId: BranchId;
  branchName: string;
  branchAddress: string;
  branchLandmark: string;
  branchPhone: string;
  branchWhatsapp: string;
  branchMapUrl: string;
  branchReviewUrl: string;
  dateISO: string;
  slotLabel: string;
  isOffPeakShift: boolean;
  customerName: string;
  customerPhone: string;
  notes: string;
  people: BookingPerson[];
  pricing: DiscountBreakdown;
  createdAt: string;
}
