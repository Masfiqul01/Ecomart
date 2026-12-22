/**
 * Maps Supabase Auth errors to messages a shopper can act on.
 *
 * Raw GoTrue messages ("Invalid login credentials") hide the real cause:
 * an unconfirmed email, a disabled phone provider, or the project being
 * unable to send confirmation mail all looked identical in the UI, so
 * sign-in simply "did not work" with no explanation.
 */
export type AuthErrorLike = {
  code?: string;
  message?: string;
  status?: number;
};

export function describeAuthError(error: AuthErrorLike | null | undefined): string {
  const code = (error?.code ?? "").toLowerCase();
  const message = (error?.message ?? "").toLowerCase();

  if (code === "email_not_confirmed" || message.includes("email not confirmed")) {
    return "Your email is not confirmed yet. Please check your inbox for the confirmation code, or sign up again to get a new one.";
  }
  if (code === "phone_provider_disabled" || message.includes("phone logins are disabled")) {
    return "Phone sign-in is not available yet. Please sign in with your email address.";
  }
  if (
    message.includes("error sending confirmation email") ||
    message.includes("error sending recovery email") ||
    message.includes("error sending magic link")
  ) {
    return "We could not send the confirmation email right now. Please try Continue with Google, or try again in a few minutes.";
  }
  if (code === "over_email_send_rate_limit" || message.includes("rate limit")) {
    return "Too many emails were requested. Please wait a few minutes and try again.";
  }
  if (code === "user_already_exists" || message.includes("already registered")) {
    return "An account with this email already exists. Please sign in instead.";
  }
  if (code === "weak_password" || message.includes("password should be")) {
    return "Please choose a stronger password (at least 8 characters).";
  }
  if (code === "invalid_credentials" || message.includes("invalid login credentials")) {
    return "Invalid email or password. If you signed up recently, make sure you confirmed your email first.";
  }
  if (code === "otp_expired" || message.includes("token has expired") || message.includes("invalid otp")) {
    return "That code is invalid or expired. Please request a new code and try again.";
  }
  return error?.message?.trim() || "Something went wrong. Please try again.";
}
