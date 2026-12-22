"use client";

import { Truck } from "lucide-react";
import { useId, useState, useSyncExternalStore } from "react";
import { getDeliveryEstimate } from "@/lib/delivery-estimate";
import {
  DISTRICT_OPTIONS,
  estimateDeliveryFee,
  FREE_DELIVERY_THRESHOLD,
} from "@/lib/delivery-estimator";
import {
  DEFAULT_DELIVERY_DISTRICT,
  readStoredDistrict,
  saveStoredDistrict,
} from "@/lib/delivery-district";

function subscribeToStoredDistrict(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

function getServerDistrict(): string {
  return DEFAULT_DELIVERY_DISTRICT;
}

type DeliveryEstimatorProps = {
  /** Product price in BDT, used for the free-delivery threshold check. */
  subtotal: number;
};

export function DeliveryEstimator({ subtotal }: DeliveryEstimatorProps) {
  const selectId = useId();
  // Restore the district chosen on an earlier product page. The server
  // snapshot is the default district, so hydration stays consistent.
  const storedDistrict = useSyncExternalStore(
    subscribeToStoredDistrict,
    readStoredDistrict,
    getServerDistrict
  );
  const [chosenDistrict, setChosenDistrict] = useState<string | null>(null);
  const district = chosenDistrict ?? storedDistrict;

  const handleDistrictChange = (next: string) => {
    setChosenDistrict(next);
    saveStoredDistrict(next);
  };

  const estimate = estimateDeliveryFee(district, subtotal);
  const dateRange = getDeliveryEstimate(new Date(), {
    minTransitBusinessDays: estimate.zone.minTransitBusinessDays,
    maxTransitBusinessDays: estimate.zone.maxTransitBusinessDays,
  });

  return (
    <div className="rounded-2xl border border-outline-variant bg-white p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Truck aria-hidden="true" className="h-4 w-4 text-primary" />
        Delivery estimate
      </p>

      <label htmlFor={selectId} className="mt-3 block text-xs font-semibold text-on-surface-variant">
        Your district
      </label>
      <select
        id={selectId}
        value={district}
        onChange={(event) => handleDistrictChange(event.target.value)}
        className="mt-1 w-full rounded-lg border border-outline-variant bg-white px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
      >
        {DISTRICT_OPTIONS.map((option) => (
          <option key={option.name} value={option.name}>
            {option.name}
          </option>
        ))}
      </select>

      <p className="mt-3 text-sm text-on-surface-variant" aria-live="polite">
        {estimate.isFree ? (
          <>
            <span className="font-semibold text-primary">Free delivery</span> to {district} (
            {estimate.zone.label}) — arrives {dateRange.label}.
          </>
        ) : (
          <>
            Delivery to {district} ({estimate.zone.label}):{" "}
            <span className="font-semibold text-foreground">
              ৳{estimate.fee.toLocaleString("en-BD")}
            </span>{" "}
            — arrives {dateRange.label}. Free on orders over ৳
            {FREE_DELIVERY_THRESHOLD.toLocaleString("en-BD")}.
          </>
        )}
      </p>
    </div>
  );
}
