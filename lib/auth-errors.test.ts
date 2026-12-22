import { describe, expect, it } from "vitest";
import { describeAuthError } from "@/lib/auth-errors";

describe("describeAuthError", () => {
  it("explains an unconfirmed email instead of blaming the password", () => {
    expect(describeAuthError({ code: "email_not_confirmed", message: "Email not confirmed" })).toMatch(
      /not confirmed yet/
    );
  });

  it("explains that phone sign-in is unavailable", () => {
    expect(
      describeAuthError({ code: "phone_provider_disabled", message: "Phone logins are disabled" })
    ).toMatch(/sign in with your email/);
  });

  it("explains a confirmation-email delivery failure with a Google fallback", () => {
    expect(
      describeAuthError({ code: "unexpected_failure", message: "Error sending confirmation email" })
    ).toMatch(/Continue with Google/);
  });

  it("keeps invalid credentials generic but hints at confirmation", () => {
    expect(describeAuthError({ code: "invalid_credentials", message: "Invalid login credentials" })).toMatch(
      /Invalid email or password/
    );
  });

  it("falls back to the raw message, then a generic one", () => {
    expect(describeAuthError({ message: "Boom" })).toBe("Boom");
    expect(describeAuthError(null)).toMatch(/Something went wrong/);
  });
});
