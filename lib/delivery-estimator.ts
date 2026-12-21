/**
 * District-based delivery charge and timing rules for the storefront.
 *
 * Display-only estimates: the charged shipping cost still comes from the
 * checkout delivery method, so these helpers never change money math.
 * Fees are in BDT (৳), matching product-page pricing.
 */

export type DeliveryZoneId = "inside-dhaka" | "dhaka-division" | "nationwide";

export type DeliveryZone = {
  id: DeliveryZoneId;
  label: string;
  /** Flat delivery fee in BDT for orders below the free-delivery threshold. */
  fee: number;
  /** Transit window in business days, after processing. */
  minTransitBusinessDays: number;
  maxTransitBusinessDays: number;
};

export const DELIVERY_ZONES: DeliveryZone[] = [
  {
    id: "inside-dhaka",
    label: "Inside Dhaka",
    fee: 60,
    minTransitBusinessDays: 1,
    maxTransitBusinessDays: 2,
  },
  {
    id: "dhaka-division",
    label: "Dhaka Division",
    fee: 90,
    minTransitBusinessDays: 2,
    maxTransitBusinessDays: 3,
  },
  {
    id: "nationwide",
    label: "Outside Dhaka",
    fee: 120,
    minTransitBusinessDays: 3,
    maxTransitBusinessDays: 5,
  },
];

/** Orders at or above this subtotal (BDT) ship free in every zone. */
export const FREE_DELIVERY_THRESHOLD = 2000;

export type DistrictOption = {
  name: string;
  zone: DeliveryZoneId;
};

/** Districts offered in the estimator, grouped by delivery zone. */
export const DISTRICT_OPTIONS: DistrictOption[] = [
  { name: "Dhaka", zone: "inside-dhaka" },
  { name: "Gazipur", zone: "dhaka-division" },
  { name: "Narayanganj", zone: "dhaka-division" },
  { name: "Tangail", zone: "dhaka-division" },
  { name: "Chattogram", zone: "nationwide" },
  { name: "Khulna", zone: "nationwide" },
  { name: "Rajshahi", zone: "nationwide" },
  { name: "Sylhet", zone: "nationwide" },
  { name: "Barishal", zone: "nationwide" },
  { name: "Rangpur", zone: "nationwide" },
  { name: "Mymensingh", zone: "nationwide" },
  { name: "Cumilla", zone: "nationwide" },
  { name: "Other district", zone: "nationwide" },
];

export function getDeliveryZone(zoneId: DeliveryZoneId): DeliveryZone {
  return DELIVERY_ZONES.find((zone) => zone.id === zoneId) ?? DELIVERY_ZONES[2];
}

/** Finds the zone for a district name, defaulting to nationwide. */
export function getZoneForDistrict(district: string): DeliveryZone {
  const normalized = district.trim().toLowerCase();
  const match = DISTRICT_OPTIONS.find(
    (option) => option.name.toLowerCase() === normalized
  );
  return getDeliveryZone(match?.zone ?? "nationwide");
}

export type DeliveryEstimateResult = {
  zone: DeliveryZone;
  /** Fee to display; 0 when the subtotal reaches the free threshold. */
  fee: number;
  isFree: boolean;
  /** Amount still needed for free delivery; 0 when already free. */
  amountToFreeDelivery: number;
};

export function estimateDeliveryFee(
  district: string,
  subtotal: number
): DeliveryEstimateResult {
  const zone = getZoneForDistrict(district);
  const safeSubtotal = Number.isFinite(subtotal) && subtotal > 0 ? subtotal : 0;
  const isFree = safeSubtotal >= FREE_DELIVERY_THRESHOLD;

  return {
    zone,
    fee: isFree ? 0 : zone.fee,
    isFree,
    amountToFreeDelivery: isFree ? 0 : FREE_DELIVERY_THRESHOLD - safeSubtotal,
  };
}
