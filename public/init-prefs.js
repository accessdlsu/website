(() => {
  const root = document.documentElement;
  const light = window.matchMedia("(prefers-color-scheme: light)");
  const sync = () => {
    root.dataset.systemTheme = light.matches ? "light" : "dark";
  };
  sync();
  light.addEventListener("change", sync);
  try {
    const saved = localStorage.getItem("access-ui-theme");
    if (saved === "light" || saved === "dark") root.dataset.theme = saved;
  } catch {}
  try {
    if (
      window.matchMedia("(min-width: 768px)").matches &&
      localStorage.getItem("access:sidebar-mode") === "1"
    ) {
      root.dataset.sidebarPref = "true";
    }
  } catch {}
})();
