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
    language: ["fil"],
    motion: ["reduce"],
  };
  function restore() {
    try {
      for (const [name, values] of Object.entries(choices)) {
        const saved = localStorage.getItem("access-ui-" + name);
        if (saved && values.includes(saved)) root.dataset[name] = saved;
        else delete root.dataset[name];
      }
      window.dispatchEvent(new Event("access-preferences"));
    } catch {}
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
