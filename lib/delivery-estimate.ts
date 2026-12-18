export type DeliveryEstimate = {
  earliest: Date;
  latest: Date;
  label: string;
};

export type DeliveryEstimateOptions = {
  /** Business days to prepare the order before it ships. */
  processingBusinessDays?: number;
  /** Fastest transit time in business days. */
  minTransitBusinessDays?: number;
  /** Slowest transit time in business days. */
  maxTransitBusinessDays?: number;
};

const DEFAULTS: Required<DeliveryEstimateOptions> = {
  processingBusinessDays: 1,
  minTransitBusinessDays: 2,
  maxTransitBusinessDays: 4,
};

/** Business days are Monday–Friday; Saturday and Sunday are skipped. */
export function isBusinessDay(date: Date): boolean {
  const day = date.getDay();
  return day >= 1 && day <= 5;
}

export function addBusinessDays(from: Date, businessDays: number): Date {
  const result = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  let remaining = businessDays;

  while (remaining > 0) {
    result.setDate(result.getDate() + 1);
    if (isBusinessDay(result)) remaining -= 1;
  }

  return result;
}

function formatDay(date: Date): string {
  return date.toLocaleDateString("en-BD", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export function getDeliveryEstimate(
  from: Date = new Date(),
  options: DeliveryEstimateOptions = {}
): DeliveryEstimate {
  const { processingBusinessDays, minTransitBusinessDays, maxTransitBusinessDays } = {
    ...DEFAULTS,
    ...options,
  };

  const earliest = addBusinessDays(from, processingBusinessDays + minTransitBusinessDays);
  const latest = addBusinessDays(from, processingBusinessDays + maxTransitBusinessDays);

  return {
    earliest,
    latest,
    label: `${formatDay(earliest)} – ${formatDay(latest)}`,
  };
}
