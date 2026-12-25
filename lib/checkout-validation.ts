/**
 * Inline format checks for the checkout shipping form.
 *
 * These only flag malformed values the shopper has already typed; empty
 * fields stay quiet here because the form's native `required` handling
 * covers them at submit time. Nothing here blocks or alters an order.
 */

import { isValidEmail } from "@/services/validation.service";

export function getCheckoutEmailError(email: string): string | null {
  const value = email.trim();
  if (!value) return null;
  return isValidEmail(value) ? null : "Enter a valid email address, e.g. name@example.com.";
}

export function getCheckoutPhoneError(phone: string): string | null {
  const value = phone.trim();
  if (!value) return null;
  if (!/^[+()\-\s\d]+$/.test(value)) {
    return "Phone number can only contain digits, spaces and + ( ) - characters.";
  }
  const digits = value.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) {
    return "Enter a valid phone number with 7 to 15 digits.";
  }
  return null;
}

export function getCheckoutNameError(name: string): string | null {
  const value = name.trim();
  if (!value) return null;
  if (value.length < 2) return "Enter your full name.";
  if (!/[\p{L}]/u.test(value)) return "Name should contain letters.";
  return null;
}

export function getCheckoutStreetError(street: string): string | null {
  const value = street.trim();
  if (!value) return null;
  if (value.length < 5) return "Enter your street address (house/road and area).";
  return null;
}

export function getCheckoutZipError(zipCode: string): string | null {
  const value = zipCode.trim();
  if (!value) return null;
  if (!/^[A-Za-z0-9][A-Za-z0-9\- ]{2,9}$/.test(value)) {
    return "Enter a valid postal code (3 to 10 letters, digits, spaces or hyphens).";
  }
  return null;
}
