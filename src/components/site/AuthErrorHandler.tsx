"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

export function AuthErrorHandler({
  onAuthError,
}: {
  onAuthError: (error: string | null) => void;
}) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const error = searchParams?.get("error");
    if (error === "AccessDenied") {
      onAuthError(
        "Only DLSU email addresses (@dlsu.edu.ph) are allowed to sign in.",
      );

      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.delete("error");
        window.history.replaceState({}, "", url.toString());
      }

      const timer = setTimeout(() => onAuthError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [searchParams, onAuthError]);

  return null;
}
