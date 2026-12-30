export function initPreferences() {
  const root = document.documentElement;
  const light = window.matchMedia("(prefers-color-scheme: light)");
  const sync = () => {
    root.dataset.systemTheme = light.matches ? "light" : "dark";
  };
  sync();
  light.addEventListener("change", sync);
  const choices = {
    theme: ["light", "dark"],
    contrast: ["high"],
    textSize: ["112", "125", "150", "200"],
    language: ["en", "fil", "zh-Hans", "zh-Hant"],
    motion: ["reduce"],
  };
  function browserLanguage() {
    for (const tag of navigator.languages?.length ? navigator.languages : [navigator.language]) {
      const locale = new Intl.Locale(tag);
      if (locale.language === "en") return "en";
      if (locale.language === "fil" || locale.language === "tl") return "fil";
      if (locale.language === "zh") return locale.maximize().script === "Hant" ? "zh-Hant" : "zh-Hans";
    }
    return "en";
  }
  function syncLanguage() {
    root.dataset.browserLanguage = browserLanguage();
    root.lang = root.dataset.language || root.dataset.browserLanguage;
    window.dispatchEvent(new Event("access-preferences"));
  }
  window.addEventListener("languagechange", syncLanguage);
  function restore() {
    try {
      for (const [name, values] of Object.entries(choices)) {
        const saved = localStorage.getItem("access-ui-" + name);
        if (saved && values.includes(saved)) root.dataset[name] = saved;
        else delete root.dataset[name];
      }
    } catch {}
    syncLanguage();
  }
  restore();
  window.addEventListener("storage", (event) => {
    if (!event.key || event.key.startsWith("access-ui-")) restore();
  });
  try {
    if (
      window.matchMedia("(min-width: 768px)").matches &&
      localStorage.getItem("access:sidebar-mode") === "1"
    ) {
      root.dataset.sidebarPref = "true";
    }
  } catch {}
}
