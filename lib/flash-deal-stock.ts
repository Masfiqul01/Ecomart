/**
 * Stock scarcity cue for flash deal cards.
 *
 * There is no real "units sold" figure in the catalogue, so the bar
 * must never claim a sold percentage. Instead it shows how much of a
 * typical deal allocation is still left, derived only from remaining
 * stock, with copy that says exactly that.
 */

/** Stock level treated as a full deal allocation for the bar. */
export const FLASH_DEAL_FULL_STOCK = 100;

export type FlashDealStock = {
  /** 0–100 share of the allocation still in stock. */
  percentLeft: number;
  urgent: boolean;
  soldOut: boolean;
  label: string;
};

export function getFlashDealStock(stock: number): FlashDealStock {
  const safeStock = Math.max(0, Math.floor(stock) || 0);
  const percentLeft = Math.min(
    100,
    Math.round((safeStock / FLASH_DEAL_FULL_STOCK) * 100)
  );
  const soldOut = safeStock === 0;
  const urgent = !soldOut && safeStock <= 10;
  const label = soldOut
    ? "Sold out"
    : urgent
      ? `Only ${safeStock} left!`
      : `${safeStock} items left`;
  return { percentLeft, urgent, soldOut, label };
}
