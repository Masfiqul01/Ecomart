"use client";

import { SegmentError } from "@/app/components/common/SegmentError";

export default function AccountError(props: {
  error: Error & { digest?: string };
  retry?: () => void;
  reset?: () => void;
}) {
  return (
    <SegmentError
      {...props}
      title="We couldn't load your account page"
      description="Your orders, wishlist and addresses are safe. Please try again in a moment."
      homeHref="/account"
      homeLabel="Go to my account"
    />
  );
}
