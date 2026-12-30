"use client";

import { useSyncExternalStore } from "react";

function subscribe(listener: () => void) {
  window.addEventListener("access-preferences", listener);
  return () => window.removeEventListener("access-preferences", listener);
}

export function useLanguage(): "en" | "fil" {
  const filipino = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.language === "fil",
    () => false,
  );
  return filipino ? "fil" : "en";
}
