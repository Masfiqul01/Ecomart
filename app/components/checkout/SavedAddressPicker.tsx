"use client";

import { Check, MapPin, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { CustomerAddress } from "@/data/customers";
import {
  applySavedAddress,
  isSavedAddressApplied,
  isShippingFormUntouched,
  pickDefaultSavedAddress,
  savedAddressSummary,
  sortSavedAddresses,
} from "@/lib/checkout-address";
import { fetchAddresses } from "@/services/address.service";
import {
  readAutoApplyNoticeDismissed,
  rememberAutoApplyNoticeDismissed,
} from "@/lib/checkout-notice";
import type { ShippingInfo } from "@/services/order.service";

type SavedAddressPickerProps = {
  customerId: string;
  value: ShippingInfo;
  onChange: (value: ShippingInfo) => void;
};

/**
 * One-tap fill from the customer's address book. Renders nothing when
 * the book is empty or cannot be loaded, so checkout is never blocked
 * by it; the manual form below always stays available.
 */
export function SavedAddressPicker({ customerId, value, onChange }: SavedAddressPickerProps) {
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [loading, setLoading] = useState(true);
  // Auto-apply runs at most once, and only into an untouched form, so
  // anything the shopper typed (or cleared after applying) is kept.
  const autoApplyAttempted = useRef(false);
  const [autoAppliedLabel, setAutoAppliedLabel] = useState<string | null>(null);
  // A dismissal earlier this session stays dismissed; the prefill
  // still happens, only the explanation is skipped.
  const [noticeDismissed, setNoticeDismissed] = useState(() =>
    typeof window === "undefined"
      ? false
      : readAutoApplyNoticeDismissed(window.sessionStorage)
  );
  const latest = useRef({ value, onChange });
  useEffect(() => {
    latest.current = { value, onChange };
  });

  useEffect(() => {
    let cancelled = false;
    fetchAddresses(customerId)
      .then((saved) => {
        if (!cancelled) {
          setAddresses(sortSavedAddresses(saved));
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAddresses([]);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [customerId]);

  useEffect(() => {
    if (autoApplyAttempted.current || addresses.length === 0) return;
    autoApplyAttempted.current = true;
    const fallback = pickDefaultSavedAddress(addresses);
    if (fallback && isShippingFormUntouched(latest.current.value)) {
      latest.current.onChange(applySavedAddress(fallback, latest.current.value));
      setAutoAppliedLabel(fallback.label);
    }
  }, [addresses]);

  if (loading) {
    // Reserve the picker's space while the address book loads so the
    // form below does not jump when saved addresses pop in.
    return (
      <div className="space-y-2" aria-busy="true">
        <p
          className="text-sm font-medium text-on-surface-variant"
          role="status"
          aria-live="polite"
        >
          Loading saved addresses…
        </p>
        <div aria-hidden="true" className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="h-[76px] animate-pulse rounded-xl border border-outline-variant bg-surface" />
          <div className="hidden h-[76px] animate-pulse rounded-xl border border-outline-variant bg-surface sm:block" />
        </div>
      </div>
    );
  }

  if (addresses.length === 0) return null;

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-on-surface-variant" role="status" aria-live="polite">
        Use a saved address ({addresses.length} saved)
      </p>
      {autoAppliedLabel && !noticeDismissed ? (
        <p className="flex items-start gap-2 text-sm text-on-surface-variant" role="status">
          <span className="flex-1">
            Your default address ({autoAppliedLabel}) was filled in for you — pick another
            saved address or edit the form below to change it.
          </span>
          <button
            type="button"
            aria-label="Dismiss default address notice"
            onClick={() => { rememberAutoApplyNoticeDismissed(window.sessionStorage); setNoticeDismissed(true); setAutoAppliedLabel(null); }}
            className="shrink-0 text-on-surface-variant transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </p>
      ) : null}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label="Saved addresses">
        {addresses.map((address) => {
          const applied = isSavedAddressApplied(address, value);
          return (
            <button
              key={address.id}
              type="button"
              aria-pressed={applied}
              onClick={() => { setAutoAppliedLabel(null); onChange(applySavedAddress(address, value)); }}
              className={`rounded-xl border bg-white p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                applied
                  ? "border-primary ring-1 ring-primary"
                  : "border-outline-variant hover:border-primary"
              }`}
            >
              <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <MapPin aria-hidden="true" className="h-4 w-4 text-primary" />
                {address.label}
                {address.isDefault ? (
                  <span className="rounded-full bg-secondary-container px-2 py-0.5 text-xs font-bold text-primary">
                    Default
                  </span>
                ) : null}
                {applied ? <Check aria-hidden="true" className="ml-auto h-4 w-4 text-primary" /> : null}
              </span>
              <span className="mt-1 block text-sm text-on-surface-variant">
                {address.fullName} · {savedAddressSummary(address)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
