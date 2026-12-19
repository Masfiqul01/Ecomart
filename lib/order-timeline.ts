import type { OrderStatus } from "@/services/order.service";

/**
 * Pure model for the customer-facing order tracking timeline:
 * Pending -> Processing -> In Transit -> Delivered.
 *
 * Terminal or exceptional statuses (cancelled, refunded, returns) are
 * reported separately so the UI can show an explanatory state instead
 * of a misleading progress bar.
 */

export type OrderTimelineStep = {
  status: Extract<OrderStatus, "pending" | "processing" | "shipped" | "delivered">;
  label: string;
  state: "complete" | "current" | "upcoming";
};

export type OrderTimeline = {
  steps: OrderTimelineStep[];
  /** Set for statuses that do not follow the normal delivery path. */
  exception: { label: string; description: string } | null;
};

const STEP_ORDER: OrderTimelineStep["status"][] = ["pending", "processing", "shipped", "delivered"];

const STEP_LABELS: Record<OrderTimelineStep["status"], string> = {
  pending: "Order placed",
  processing: "Processing",
  shipped: "In transit",
  delivered: "Delivered",
};

const EXCEPTIONS: Partial<Record<OrderStatus, { label: string; description: string }>> = {
  cancelled: {
    label: "Order cancelled",
    description: "This order was cancelled and will not be delivered.",
  },
  refunded: {
    label: "Order refunded",
    description: "This order was refunded. The amount returns to your original payment method.",
  },
  return_requested: {
    label: "Return requested",
    description: "A return has been requested for this order. We will confirm the next steps shortly.",
  },
  returned: {
    label: "Order returned",
    description: "This order has been returned and closed.",
  },
};

export function getOrderTimeline(status: OrderStatus): OrderTimeline {
  const exception = EXCEPTIONS[status] ?? null;
  if (exception) {
    return {
      steps: STEP_ORDER.map((step) => ({
        status: step,
        label: STEP_LABELS[step],
        state: "upcoming" as const,
      })),
      exception,
    };
  }

  const currentIndex = STEP_ORDER.indexOf(status as OrderTimelineStep["status"]);
  return {
    steps: STEP_ORDER.map((step, index) => ({
      status: step,
      label: STEP_LABELS[step],
      state:
        status === "delivered" || index < currentIndex
          ? ("complete" as const)
          : index === currentIndex
            ? ("current" as const)
            : ("upcoming" as const),
    })),
    exception: null,
  };
}
