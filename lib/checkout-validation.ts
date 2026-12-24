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
