/**
 * Session-scoped dismissal for the checkout default-address notice.
 *
 * The notice explains why the shipping form arrived prefilled, which
 * matters once — a shopper who dismissed it and comes back to
 * checkout in the same browser session should not be told again.
 * sessionStorage (not localStorage) keeps the explanation returning
 * on a later visit, when the prefill may surprise them afresh.
 */

export const AUTO_APPLY_NOTICE_DISMISSED_KEY =
  "ecomart:checkout-auto-apply-notice-dismissed";

/** True only for the exact stored marker; anything else means show. */
export function isAutoApplyNoticeDismissed(raw: string | null): boolean {
  return raw === "1";
}

export function readAutoApplyNoticeDismissed(
  storage: Pick<Storage, "getItem"> | null | undefined
): boolean {
  try {
    return isAutoApplyNoticeDismissed(
      storage?.getItem(AUTO_APPLY_NOTICE_DISMISSED_KEY) ?? null
    );
  } catch {
    // Storage can throw in private modes; showing the notice is safe.
    return false;
  }
}

export function rememberAutoApplyNoticeDismissed(
  storage: Pick<Storage, "setItem"> | null | undefined
): void {
  try {
    storage?.setItem(AUTO_APPLY_NOTICE_DISMISSED_KEY, "1");
  } catch {
    // Best effort only; the in-page dismissal still applies.
  }
}
