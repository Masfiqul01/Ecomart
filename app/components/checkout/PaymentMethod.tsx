"use client";

import { Clock3 } from "lucide-react";

export function PaymentMethod() {
  return (
    <div className="space-y-4 rounded-xl border border-outline-variant bg-white p-4 shadow-[0px_2px_12px_rgba(0,0,0,0.04)] sm:p-6">
      <div className="flex items-start gap-3">
        <Clock3 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div>
          <p className="font-semibold text-foreground">Manual payment — pending verification</p>
          <p className="mt-1 text-sm text-on-surface-variant">
            No payment details are collected here. Your order remains unpaid until an authorized administrator
            verifies payment.
          </p>
        </div>
      </div>
    </div>
  );
}
