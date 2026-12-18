"use client";

import { SegmentError } from "@/app/components/common/SegmentError";

export default function VendorError(props: {
  error: Error & { digest?: string };
  retry?: () => void;
  reset?: () => void;
}) {
  return (
    <SegmentError
      {...props}
      title="We couldn't load your vendor workspace"
      description="Your products, orders and payouts are safe. Please try again in a moment."
      homeHref="/vendor/dashboard"
      homeLabel="Go to vendor dashboard"
    />
  );
}
