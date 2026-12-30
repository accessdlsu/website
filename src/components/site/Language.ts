"use client";

import { languageOf } from "@/lib/locale";
import { useSyncExternalStore } from "react";

function subscribe(listener: () => void) {
  window.addEventListener("access-preferences", listener);
  return () => window.removeEventListener("access-preferences", listener);
}

export function useLanguage() {
  return useSyncExternalStore(
    subscribe,
    () => languageOf(document.documentElement.dataset.language || document.documentElement.dataset.browserLanguage),
    () => languageOf(),
  );
}
