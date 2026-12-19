"use client";

import { Check } from "lucide-react";
import { getOrderTimeline } from "@/lib/order-timeline";
import type { OrderStatus } from "@/services/order.service";

export function OrderTimeline({ status }: { status: OrderStatus }) {
  const { steps, exception } = getOrderTimeline(status);

  if (exception) {
    return (
      <div role="status" className="rounded-xl bg-error-container/60 px-4 py-3">
        <p className="text-sm font-semibold text-on-error-container">{exception.label}</p>
        <p className="mt-0.5 text-xs text-on-error-container">{exception.description}</p>
      </div>
    );
  }

  return (
    <ol aria-label="Order progress" className="flex items-start">
      {steps.map((step, index) => (
        <li
          key={step.status}
          aria-current={step.state === "current" ? "step" : undefined}
          className="flex flex-1 flex-col items-center last:flex-none"
        >
          <div className="flex w-full items-center">
            <span
              aria-hidden="true"
              className={`h-0.5 flex-1 ${index === 0 ? "bg-transparent" : step.state === "upcoming" ? "bg-outline-variant" : "bg-primary"}`}
            />
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                step.state === "complete"
                  ? "bg-primary text-white"
                  : step.state === "current"
                    ? "border-2 border-primary bg-white text-primary"
                    : "border border-outline-variant bg-white text-on-surface-variant"
              }`}
            >
              {step.state === "complete" ? <Check aria-hidden="true" className="h-4 w-4" /> : index + 1}
            </span>
            <span
              aria-hidden="true"
              className={`h-0.5 flex-1 ${index === steps.length - 1 ? "bg-transparent" : step.state === "complete" ? "bg-primary" : "bg-outline-variant"}`}
            />
          </div>
          <span
            className={`mt-1.5 text-center text-[11px] leading-tight ${
              step.state === "upcoming" ? "text-on-surface-variant" : "font-semibold text-foreground"
            }`}
          >
            {step.label}
          </span>
        </li>
      ))}
    </ol>
  );
}
