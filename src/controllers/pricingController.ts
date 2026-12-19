import type { BagItem, BookingPerson, CampaignOffer, DiscountBreakdown } from '../types/models';

export const PRICING_RULES = {
  onlinePercent: 5,
  extraPersonPercent: 5,
  groupCapPercent: 15, // +5% per extra person, capped safely at 15% (4+ people)
  totalInvoiceCapPercent: 25, // protects margin against deep stacking
  peakShiftBonusPercent: 10, // shifting from peak weekend evening to off-peak slot
  reviewPerkFlatINR: 10, // neutral feedback thank-you loyalty perk
  gstPercent: 18, // indicative GST shown clearly at checkout
  pointsPer100INR: 5, // 5 pts per ₹100 spent (1 pt = ₹1 redeemable)
};

export function getActiveCampaign(
  campaigns: CampaignOffer[],
  branchId: string,
  refDate = new Date()
): CampaignOffer | null {
  const iso = `${refDate.getFullYear()}-${String(refDate.getMonth() + 1).padStart(2, '0')}-${String(
    refDate.getDate()
  ).padStart(2, '0')}`;
  return (
    campaigns.find((c) => {
      const inRange = iso >= c.validFrom && iso <= c.validUntil;
      const inBranch = c.branches === 'all' || c.branches.includes(branchId as never);
      return inRange && inBranch;
    }) ?? null
  );
}

export function getPersonSubtotal(items: BagItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPrice, 0);
}

export function calculateBillBreakdown(params: {
  people: BookingPerson[];
  campaign: CampaignOffer | null;
  isOffPeakShift: boolean;
  includeFeedbackPerk: boolean;
}): DiscountBreakdown {
  const { people, campaign, isOffPeakShift, includeFeedbackPerk } = params;

  const activePeople = people.filter((p) => p.items.length > 0);
  const allItems = activePeople.flatMap((p) => p.items);

  const grossSubtotal = allItems.reduce((s, it) => s + it.unitPrice, 0);
  const eligibleSubtotal = allItems
    .filter((it) => it.eligibleForDiscount)
    .reduce((s, it) => s + it.unitPrice, 0);
  const comboOrFixedSubtotal = grossSubtotal - eligibleSubtotal;
  const totalDurationMin = allItems.reduce((s, it) => s + it.durationMin, 0);

  if (grossSubtotal === 0) {
    return {
      grossSubtotal: 0,
      eligibleSubtotal: 0,
      comboOrFixedSubtotal: 0,
      onlineDiscount: 0,
      groupDiscount: 0,
      groupPercent: 0,
      campaignDiscount: 0,
      campaignTitle: campaign?.title ?? null,
      peakShiftDiscount: 0,
      reviewPerkDiscount: 0,
      rawTotalDiscount: 0,
      totalDiscount: 0,
      cappedByFloor: false,
      taxableAmount: 0,
      taxRatePercent: PRICING_RULES.gstPercent,
      taxAmount: 0,
      netPayable: 0,
      estimatedPoints: 0,
      totalDurationMin: 0,
    };
  }

  // Online 5% applies to eligible a-la-carte subtotal (combos already carry 15–28% off)
  const onlineBase = eligibleSubtotal > 0 ? eligibleSubtotal : 0;
  const onlineDiscount = Math.round((onlineBase * PRICING_RULES.onlinePercent) / 100);

  // Extra person +5% per added person with items, capped at 15% on eligible subtotal
  const extraCount = Math.max(0, activePeople.length - 1);
  const groupPercent = Math.min(extraCount * PRICING_RULES.extraPersonPercent, PRICING_RULES.groupCapPercent);
  const groupDiscount = Math.round((onlineBase * groupPercent) / 100);

  // Active campaign applies cleanly to eligible subtotal (capped)
  const campaignDiscount =
    campaign && onlineBase > 0 ? Math.round((onlineBase * campaign.discountPercent) / 100) : 0;

  // Off-peak / next-day shift reward encourages weekday morning load balancing
  const peakShiftDiscount =
    isOffPeakShift && onlineBase > 0
      ? Math.round((onlineBase * PRICING_RULES.peakShiftBonusPercent) / 100)
      : 0;

  // Neutral feedback thank-you perk (never gated on 5-star review)
  const reviewPerkDiscount = includeFeedbackPerk ? PRICING_RULES.reviewPerkFlatINR : 0;

  const rawTotalDiscount =
    onlineDiscount + groupDiscount + campaignDiscount + peakShiftDiscount + reviewPerkDiscount;

  const maxAllowed = Math.round((grossSubtotal * PRICING_RULES.totalInvoiceCapPercent) / 100);
  const cappedByFloor = rawTotalDiscount > maxAllowed;
  const totalDiscount = cappedByFloor ? maxAllowed : rawTotalDiscount;
  const taxableAmount = Math.max(0, grossSubtotal - totalDiscount);
  const taxAmount = Math.round((taxableAmount * PRICING_RULES.gstPercent) / 100);
  const netPayable = taxableAmount + taxAmount;
  const estimatedPoints = Math.floor(netPayable / 100) * PRICING_RULES.pointsPer100INR;

  return {
    grossSubtotal,
    eligibleSubtotal,
    comboOrFixedSubtotal,
    onlineDiscount,
    groupDiscount,
    groupPercent,
    campaignDiscount,
    campaignTitle: campaign?.title ?? null,
    peakShiftDiscount,
    reviewPerkDiscount,
    rawTotalDiscount,
    totalDiscount,
    cappedByFloor,
    taxableAmount,
    taxRatePercent: PRICING_RULES.gstPercent,
    taxAmount,
    netPayable,
    estimatedPoints,
    totalDurationMin,
  };
}
