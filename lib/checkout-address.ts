/**
 * Saved-address helpers for checkout.
 *
 * The address book (account/addresses) and the checkout shipping form
 * share most fields; the form additionally needs an email, which the
 * address book does not store, so applying a saved address keeps the
 * email already typed instead of blanking it.
 */

export type SavedAddressLike = {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  isDefault: boolean;
};

export type ShippingLike = {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
};

/** Default address first, the rest in their saved order. */
export function sortSavedAddresses<T extends SavedAddressLike>(addresses: T[]): T[] {
  return [...addresses].sort(
    (a, b) => Number(b.isDefault) - Number(a.isDefault)
  );
}

/** Fills the shipping form from a saved address, keeping the email. */
export function applySavedAddress(
  address: SavedAddressLike,
  current: ShippingLike
): ShippingLike {
  return {
    fullName: address.fullName,
    email: current.email,
    phone: address.phone,
    street: address.street,
    city: address.city,
    state: address.state,
    zipCode: address.zipCode,
  };
}

/** True when the form currently matches this saved address. */
export function isSavedAddressApplied(
  address: SavedAddressLike,
  current: ShippingLike
): boolean {
  return (
    current.fullName === address.fullName &&
    current.phone === address.phone &&
    current.street === address.street &&
    current.city === address.city &&
    current.state === address.state &&
    current.zipCode === address.zipCode
  );
}

/** One-line summary shown on the picker card. */
export function savedAddressSummary(address: SavedAddressLike): string {
  return [address.street, address.city, address.zipCode]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
}

/**
 * True when the shopper has not typed anything into the address fields
 * yet. Email and city are ignored: the email is kept across applies,
 * and the city may be prefilled from the remembered delivery district
 * without the shopper having touched the form. Only then may checkout
 * auto-apply the default saved address — typed input is never
 * overwritten.
 */
export function isShippingFormUntouched(current: ShippingLike): boolean {
  return (
    !current.fullName.trim() &&
    !current.phone.trim() &&
    !current.street.trim() &&
    !current.state.trim() &&
    !current.zipCode.trim()
  );
}

/** The address checkout may auto-apply: the default one, if any. */
export function pickDefaultSavedAddress<T extends SavedAddressLike>(
  addresses: T[]
): T | null {
  return addresses.find((address) => address.isDefault) ?? null;
}
