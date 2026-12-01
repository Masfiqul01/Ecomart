"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { getSafeInternalPath } from "@/lib/auth-redirect";
import { supabase } from "@/lib/supabase";
import { GoogleIcon } from "./SocialIcons";

type GoogleAuthButtonProps = {
  label?: string;
  className?: string;
};

export function GoogleAuthButton({
  label = "Continue with Google",
  className,
}: GoogleAuthButtonProps) {
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    setError(null);
    setIsRedirecting(true);

    const callbackUrl = new URL("/auth/callback", window.location.origin);
    callbackUrl.searchParams.set(
      "next",
      getSafeInternalPath(new URLSearchParams(window.location.search).get("next"))
    );

    const { error: signInError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: callbackUrl.toString(),
        queryParams: { prompt: "select_account" },
      },
    });

    if (signInError) {
      setError(signInError.message);
      setIsRedirecting(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleSignIn}
        disabled={isRedirecting}
        className={
          className ??
          "flex w-full items-center justify-center gap-2 rounded-lg border border-outline-variant bg-surface px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-white disabled:cursor-wait disabled:opacity-60"
        }
      >
        {isRedirecting ? <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" /> : <GoogleIcon className="h-5 w-5" />}
        {isRedirecting ? "Redirecting…" : label}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-red-600">
          Google sign-in failed: {error}
        </p>
      )}
    </div>
  );
}
